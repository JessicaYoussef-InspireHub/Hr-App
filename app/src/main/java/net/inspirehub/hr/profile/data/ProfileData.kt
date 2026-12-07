package net.inspirehub.hr.profile.data

import android.content.Context
import android.util.Base64
import io.ktor.client.request.post
import io.ktor.client.request.setBody
import io.ktor.client.statement.bodyAsText
import io.ktor.http.ContentType
import io.ktor.http.contentType
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.booleanOrNull
import kotlinx.serialization.json.doubleOrNull
import kotlinx.serialization.json.intOrNull
import net.inspirehub.hr.SharedPrefManager
import net.inspirehub.hr.lunch.data.ApiClient
import org.json.JSONObject


data class ProfileReference(
    val id: Int?,
    val name: String
)

/** Selection value returned by the API as `{ "code": .., "label": .. }`. */
data class ProfileSelection(
    val code: String?,
    val label: String
)

data class ProfileLocationAddress(
    val id: Int?,
    val street: String?,
    val city: String?,
    val zip: String?,
    val country: String?,
    val latitude: Double?,
    val longitude: Double?,
    val allowedDistance: Double?
)

data class ProfileWorkLocation(
    val name: String?,
    val address: ProfileLocationAddress?
)

/**
 * Employee profile parsed from `result.profile`.
 * Every Odoo field may come back as `false`; such values are stored as `null`.
 */
@Suppress("ArrayInDataClass")
data class EmployeeProfile(
    val id: Int?,
    val name: String?,
    /** Decoded bytes of the Base64 `image` field (PNG/JPEG or SVG). */
    val imageBytes: ByteArray?,
    val jobTitle: String?,

    // Personal information
    val workEmail: String?,
    val workPhone: String?,
    val mobilePhone: String?,
    val privateEmail: String?,
    val privatePhone: String?,
    val birthday: String?,
    val placeOfBirth: String?,
    val gender: ProfileSelection?,
    val marital: ProfileSelection?,
    val nationality: ProfileReference?,

    // Work information
    val jobPosition: ProfileReference?,
    val department: ProfileReference?,
    val manager: ProfileReference?,
    val coach: ProfileReference?,
    val company: ProfileReference?,
    val employeeType: ProfileSelection?,
    val badgeId: String?,
    val joiningDate: String?,

    // Work locations
    val allowedLocations: List<ProfileWorkLocation>
)

/** Raised when the API answers with an error; [message] is the server's `result.message`, if any. */
class EmployeeProfileException(message: String?) : Exception(message)


/**
 * Calls the employee profile endpoint.
 *
 * - `Result.success(profile)` → profile returned.
 * - `Result.success(null)`    → request succeeded but no profile was returned (empty state).
 * - `Result.failure(..)`      → network / server error.
 */
suspend fun fetchEmployeeProfile(
    context: Context,
    employeeToken: String
): Result<EmployeeProfile?> = withContext(Dispatchers.IO) {
    try {
        val baseUrl = SharedPrefManager(context).getCompanyUrl()
        if (baseUrl.isNullOrBlank()) {
            return@withContext Result.failure(EmployeeProfileException(null))
        }

        val body = JSONObject().apply {
            put("employee_token", employeeToken)
        }

        val response = ApiClient.httpClient.post("$baseUrl/api/employee_profile") {
            contentType(ContentType.Application.Json)
            setBody(body.toString())
        }

        val root = Json.parseToJsonElement(response.bodyAsText()) as? JsonObject
            ?: return@withContext Result.failure(EmployeeProfileException(null))

        val result = root["result"] as? JsonObject
        if (result == null) {
            // Odoo JSON-RPC errors come back as { "error": { "message", "data": { "message" } } }
            val error = root["error"] as? JsonObject
            val errorMessage = (error?.get("data") as? JsonObject)?.get("message").odooString()
                ?: error?.get("message").odooString()
            return@withContext Result.failure(EmployeeProfileException(errorMessage))
        }

        val message = result["message"].odooString()
        val profileJson = result["profile"] as? JsonObject

        when {
            !profileJson.isNullOrEmpty() ->
                Result.success(parseEmployeeProfile(profileJson))

            result["status"].isFailureStatus() ->
                Result.failure(EmployeeProfileException(message))

            else -> Result.success(null)
        }
    } catch (e: CancellationException) {
        throw e
    } catch (e: Exception) {
        println("Employee Profile API Error: ${e.message}")
        Result.failure(e)
    }
}


internal fun parseEmployeeProfile(profile: JsonObject): EmployeeProfile = EmployeeProfile(
    id = profile["id"].odooInt(),
    name = profile["name"].odooString(),
    imageBytes = decodeProfileImage(profile["image"].odooString()),
    jobTitle = profile["job_title"].odooString(),

    workEmail = profile["work_email"].odooString(),
    workPhone = profile["work_phone"].odooString(),
    mobilePhone = profile["mobile_phone"].odooString(),
    privateEmail = profile["private_email"].odooString(),
    privatePhone = profile["private_phone"].odooString(),
    birthday = profile["birthday"].odooString(),
    placeOfBirth = profile["place_of_birth"].odooString(),
    gender = profile["gender"].toSelection(),
    marital = profile["marital"].toSelection(),
    nationality = profile["nationality"].toReference(),

    jobPosition = profile["job_position"].toReference(),
    department = profile["department"].toReference(),
    manager = profile["manager"].toReference(),
    coach = profile["coach"].toReference(),
    company = profile["company"].toReference(),
    employeeType = profile["employee_type"].toSelection(),
    badgeId = profile["badge_id"].odooString(),
    joiningDate = profile["joining_date"].odooString(),

    allowedLocations = profile["allowed_locations"].toWorkLocations()
)


/* ---------- Odoo-safe JSON helpers: `false`, `null`, "" and "false" all become null ---------- */

private fun JsonElement?.odooString(): String? {
    val primitive = this as? JsonPrimitive ?: return null
    // Boolean literals (Odoo's "no value" is `false`) and JsonNull
    if (!primitive.isString && (primitive.booleanOrNull != null || primitive.content == "null")) return null
    val value = primitive.content.trim()
    return value.takeIf {
        it.isNotEmpty() && !it.equals("false", ignoreCase = true) && !it.equals("null", ignoreCase = true)
    }
}

private fun JsonElement?.odooInt(): Int? {
    val primitive = this as? JsonPrimitive ?: return null
    return if (primitive.isString) primitive.content.trim().toIntOrNull() else primitive.intOrNull
}

private fun JsonElement?.odooDouble(): Double? {
    val primitive = this as? JsonPrimitive ?: return null
    return if (primitive.isString) primitive.content.trim().toDoubleOrNull() else primitive.doubleOrNull
}

/** `{id, name}` object, Odoo `[id, "name"]` pair, or a plain string. */
private fun JsonElement?.toReference(): ProfileReference? = when (this) {
    is JsonObject -> this["name"].odooString()?.let { ProfileReference(this["id"].odooInt(), it) }
    is JsonArray -> getOrNull(1).odooString()?.let { ProfileReference(getOrNull(0).odooInt(), it) }
    else -> odooString()?.let { ProfileReference(null, it) }
}

/** `{code, label}` object, or a plain string code. */
private fun JsonElement?.toSelection(): ProfileSelection? = when (this) {
    is JsonObject -> {
        val code = this["code"].odooString()
        val label = this["label"].odooString() ?: this["name"].odooString() ?: code
        label?.let { ProfileSelection(code, it) }
    }
    else -> odooString()?.let { ProfileSelection(it, it) }
}

private fun JsonElement?.toWorkLocations(): List<ProfileWorkLocation> =
    (this as? JsonArray).orEmpty().mapNotNull { element ->
        val location = element as? JsonObject ?: return@mapNotNull null
        val address = (location["address"] as? JsonObject)?.let { a ->
            ProfileLocationAddress(
                id = a["id"].odooInt(),
                street = a["street"].odooString(),
                city = a["city"].odooString(),
                zip = a["zip"].odooString(),
                country = a["country"].toReference()?.name,
                latitude = a["latitude"].odooDouble(),
                longitude = a["longitude"].odooDouble(),
                allowedDistance = a["allowed_distance"].odooDouble()
            )
        }
        val name = location["name"].odooString()
        if (name == null && address == null) null else ProfileWorkLocation(name, address)
    }

private fun JsonElement?.isFailureStatus(): Boolean {
    val primitive = this as? JsonPrimitive ?: return false
    if (!primitive.isString) {
        primitive.booleanOrNull?.let { return !it }
        primitive.intOrNull?.let { return it >= 400 }
        return false
    }
    return primitive.content.trim().lowercase() in setOf("error", "fail", "failed", "failure")
}

/** Accepts raw Base64 or a `data:image/...;base64,` URI. Returns null when absent or invalid. */
private fun decodeProfileImage(raw: String?): ByteArray? {
    val data = raw?.substringAfter("base64,", raw)?.trim()
    if (data.isNullOrEmpty()) return null
    return try {
        Base64.decode(data, Base64.DEFAULT).takeIf { it.isNotEmpty() }
    } catch (e: Exception) {
        println("${e.message}")
        null
    }
}