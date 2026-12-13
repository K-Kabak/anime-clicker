#!/usr/bin/env bash
set -euo pipefail

app=pl.kabak.animeclicker
adb install -r app/build/outputs/apk/debug/app-debug.apk
adb install -r app/build/outputs/apk/androidTest/debug/app-debug-androidTest.apk
mkdir -p screenshots
for size in 780x1688 640x1136 824x1602; do
  adb shell wm size "$size"
  adb shell wm density 320
  adb shell pm clear "$app"
  adb shell am instrument -w "$app.test/androidx.test.runner.AndroidJUnitRunner" | tee result.txt
  adb exec-out run-as "$app" cat files/game.png > "screenshots/$size.png"
  grep -F 'OK (1 test)' result.txt
done
