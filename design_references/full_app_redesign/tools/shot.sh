#!/bin/sh
# usage: sh tools/shot.sh "<query string without ?>" <out-name>   e.g. sh tools/shot.sh "route=Expenses&lang=ar" exp_ar
# Renders the prototype headlessly (phone + panel) to shots/<out-name>.png
cd "$(dirname "$0")/.."; D=$(cygpath -m "$(pwd -P)")
Q=$(printf '%s' "$1" | sed 's/ /%20/g; s/"/%22/g; s/{/%7B/g; s/}/%7D/g')
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 --window-size=820,930 --virtual-time-budget=3000 --screenshot="$D/shots/$2.png" "file:///$D/index.html?$Q" 2>&1 | grep -v -i "devtools\|^$" | tail -2
