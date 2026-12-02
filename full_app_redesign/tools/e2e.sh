#!/bin/sh
# Runs tools/e2e.js inside headless Chrome and prints PASS / FAIL
cd "$(dirname "$0")/.."; D=$(cygpath -m "$(pwd -P)")
RUN="var s=document.createElement('script');s.src='tools/e2e.js';document.body.appendChild(s)"
Q="route=Splash&run=$(printf '%s' "$RUN" | sed "s/ /%20/g; s/=/%3D/g; s/'/%27/g; s/;/%3B/g")"
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --virtual-time-budget=90000 --dump-dom "file:///$D/index.html?$Q" 2>/dev/null | grep -o 'data-e2e="[^"]*"\|data-err="[^"]*"'
