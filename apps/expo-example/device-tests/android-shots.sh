set -eux
mkdir -p shots
adb install -r android/app/build/outputs/apk/release/app-release.apk
for mode in no yes; do
  adb shell cmd uimode night $mode
  adb shell am force-stop com.opensal.example
  adb shell am start -W -a android.intent.action.VIEW -d "opensal://screen/result" com.opensal.example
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
# A critical result asks what was done about it before anyone can acknowledge it.
grep -q 'What did you do about it' shots/after.xml
# Every clinical screen, in light and dark.
for mode in no yes; do
  adb shell cmd uimode night $mode
  for screen in summary list allergy problems meds book intake note vitals goals consent vaccines care; do
    adb shell am force-stop com.opensal.example
    adb shell am start -W -a android.intent.action.VIEW -d "opensal://screen/$screen" com.opensal.example
    sleep 5
    adb exec-out screencap -p > "shots/screen-$screen-night-$mode.png"
    adb shell pidof com.opensal.example
  done
done
# The gallery: every other phone component, in light and dark.
for mode in no yes; do
  adb shell cmd uimode night $mode
  for screen in controls overlays dates charts/0 charts/1100 charts/2200 charts/3300; do
    adb shell am force-stop com.opensal.example
    adb shell am start -W -a android.intent.action.VIEW -d "opensal://gallery/$screen" com.opensal.example
    sleep 6
    adb exec-out screencap -p > "shots/gallery-${screen//\//-}-night-$mode.png"
  done
done
# Open the sheet and the toast by touch.
tap() { adb shell uiautomator dump /sdcard/t.xml >/dev/null; set -- $(adb shell cat /sdcard/t.xml | grep -oE "(text|content-desc)=\"$1\"[^>]*bounds=\"[^\"]*\"" | head -1 | grep -oE '[0-9]+' | tail -4 | tr '\n' ' '); adb shell input tap $((($1 + $3) / 2)) $((($2 + $4) / 2)); sleep 2; }
adb shell am force-stop com.opensal.example && adb shell am start -W -a android.intent.action.VIEW -d "opensal://gallery/overlays" com.opensal.example && sleep 6
tap "Save draft" && adb exec-out screencap -p > shots/toast.png
tap "Open sheet" && adb exec-out screencap -p > shots/sheet.png
# The main screens and the health apps, moving. Each has to still be running after a few seconds of its motion.
adb shell cmd uimode night no
for screen in chartvisit chartstory chartbody callnote callpicture callboard homeday homefloor homenumbers fillpage fillscale fillbody signpaper signwords signtogether healthtoday healthsleep healthconnect stepstoday stepswalk stepsgoal cycletoday cyclelog cyclecalendar dosetoday doselog doseprogress foodtoday foodphoto foodweek gymtoday gymset gymweek classeshome classesplay classesplan trailsfind trailsinfo trailswalk companionhome companionbreathe companionmood meditationhome meditationsession meditationsleep yogahome yogaclass yogabuild pharmacyhome pharmacyrefill pharmacypickup clinichome cliniccheckin clinicvideo; do
  adb shell am force-stop com.opensal.example
  adb shell am start -W -a android.intent.action.VIEW -d "opensal://screen/$screen" com.opensal.example
  sleep 5
  adb exec-out screencap -p > "shots/app-$screen.png"
  adb shell pidof com.opensal.example
done
