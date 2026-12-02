# Reads the app's string resources (read-only) and writes a JS translation file for the prototype.
param([string]$ResDir, [string]$OutFile)

function Read-Strings([string]$path) {
  $xml = New-Object System.Xml.XmlDocument
  $xml.PreserveWhitespace = $false
  $xml.Load($path)
  $map = [ordered]@{}
  foreach ($n in $xml.resources.ChildNodes) {
    if ($n.LocalName -ne 'string') { continue }
    $t = $n.InnerText
    $t = ($t -replace '\s*\r?\n\s*', ' ').Trim()
    $t = $t -replace "\\'", "'" -replace '\\"', '"' -replace '\\n ?', "`n" -replace '\\t', ' '
    if ($t.StartsWith('"') -and $t.EndsWith('"') -and $t.Length -ge 2) { $t = $t.Substring(1, $t.Length - 2) }
    $map[$n.name] = $t
  }
  return $map
}

$langs = [ordered]@{ en = 'values'; ar = 'values-ar'; sa = 'values-ar-rSA' }
$sb = New-Object System.Text.StringBuilder
[void]$sb.Append("/* Generated from the app's strings.xml files (en / ar / ar-rSA). Do not edit by hand. */`nwindow.STR = {`n")
foreach ($k in $langs.Keys) {
  $m = Read-Strings (Join-Path $ResDir (Join-Path $langs[$k] 'strings.xml'))
  [void]$sb.Append("  ${k}: ")
  [void]$sb.Append(($m | ConvertTo-Json -Compress -Depth 2))
  [void]$sb.Append(",`n")
}
[void]$sb.Append("};`n")
$utf8 = New-Object System.Text.UTF8Encoding($false)
[System.IO.File]::WriteAllText($OutFile, $sb.ToString(), $utf8)
Write-Output "wrote $OutFile"
