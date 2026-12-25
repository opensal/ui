set -eux
mkdir -p shots
adb install -r android/app/build/outputs/apk/release/app-release.apk
for mode in no yes; do
  adb shell cmd uimode night $mode
  adb shell am force-stop com.opensal.example
  adb shell am start -W -n com.opensal.example/.MainActivity
  sleep 12
  adb exec-out screencap -p > shots/night-$mode.png
done
adb shell uiautomator dump /sdcard/tree.xml && adb pull /sdcard/tree.xml shots/tree.xml
grep -oE '(text|content-desc)="[^"]+"' shots/tree.xml
bounds=$(grep -oE 'content-desc="Acknowledge result"[^>]*bounds="[^"]*"|text="Acknowledge result"[^>]*bounds="[^"]*"' shots/tree.xml | head -1 | grep -oE '[0-9]+' | tail -4 | tr '\n' ' ')
set -- $bounds
adb shell input tap $((($1 + $3) / 2)) $((($2 + $4) / 2))
sleep 2
adb exec-out screencap -p > shots/pressed.png
adb shell uiautomator dump /sdcard/after.xml && adb pull /sdcard/after.xml shots/after.xml
grep -q 'Acknowledged' shots/after.xml
