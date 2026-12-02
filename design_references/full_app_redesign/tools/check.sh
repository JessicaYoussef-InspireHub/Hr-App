#!/bin/sh
# usage: sh tools/check.sh "<query>"  → prints JS errors captured during render (empty = OK)
cd "$(dirname "$0")/.."; D=$(cygpath -m "$(pwd -P)")
Q=$(printf '%s' "$1" | sed 's/ /%20/g; s/"/%22/g; s/{/%7B/g; s/}/%7D/g')
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --virtual-time-budget=3000 --dump-dom "file:///$D/index.html?$Q" 2>/dev/null | grep -o 'data-err="[^"]*"\|Render error in [A-Za-z]*' | head -5
