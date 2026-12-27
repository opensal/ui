set -eux
mkdir -p shots
workspace=$(ls -d ios/*.xcworkspace); scheme=$(basename "$workspace" .xcworkspace)
xcrun simctl list devices available | grep iPhone
# The design's phone boards are 390 by 844 points, the size of an iPhone 16e.
line=$(xcrun simctl list devices available | grep -E "iPhone (16e|17e|15|14) \(" | head -1 || true)
[ -n "$line" ] || line=$(xcrun simctl list devices available | grep -E "iPhone" | head -1)
id=$(echo "$line" | grep -oE '[0-9A-F-]{36}')
echo "$line" > shots/device.txt
xcodebuild -workspace "$workspace" -scheme "$scheme" -configuration Release -sdk iphonesimulator -destination "id=$id" -derivedDataPath build -quiet CODE_SIGNING_ALLOWED=NO
xcrun simctl boot "$id" || true
xcrun simctl bootstatus "$id" -b
xcrun simctl install "$id" "$(ls -d build/Build/Products/Release-iphonesimulator/*.app)"
for mode in light dark; do
  xcrun simctl ui "$id" appearance $mode
  xcrun simctl terminate "$id" com.opensal.example || true
  xcrun simctl launch "$id" com.opensal.example
  sleep 15
  xcrun simctl openurl "$id" "opensal://screen/result" && sleep 4
  xcrun simctl io "$id" screenshot shots/$mode.png
done
# Every clinical screen, in light and dark.
for mode in light dark; do
  xcrun simctl ui "$id" appearance $mode
  for screen in summary list allergy problems meds book intake note vitals goals consent vaccines care; do
    xcrun simctl terminate "$id" com.opensal.example || true
    xcrun simctl launch "$id" com.opensal.example && sleep 3
    xcrun simctl openurl "$id" "opensal://screen/$screen" && sleep 4
    xcrun simctl io "$id" screenshot "shots/screen-$screen-$mode.png"
  done
done
# The gallery: every other phone component, in light and dark.
for mode in light dark; do
  xcrun simctl ui "$id" appearance $mode
  for screen in controls overlays dates charts/0 charts/1100 charts/2200 charts/3300; do
    xcrun simctl terminate "$id" com.opensal.example || true
    xcrun simctl launch "$id" com.opensal.example && sleep 4
    xcrun simctl openurl "$id" "opensal://gallery/$screen" && sleep 4
    xcrun simctl io "$id" screenshot "shots/gallery-${screen//\//-}-$mode.png"
  done
done
# The main screens and the health apps, moving. Each has to still be running after a few seconds of its motion.
xcrun simctl ui "$id" appearance light
for screen in chartvisit chartstory chartbody callnote callpicture callboard homeday homefloor homenumbers fillpage fillscale fillbody signpaper signwords signtogether healthtoday healthsleep healthconnect stepstoday stepswalk stepsgoal cycletoday cyclelog cyclecalendar dosetoday doselog doseprogress foodtoday foodphoto foodweek gymtoday gymset gymweek classeshome classesplay classesplan trailsfind trailsinfo trailswalk companionhome companionbreathe companionmood meditationhome meditationsession meditationsleep yogahome yogaclass yogabuild pharmacyhome pharmacyrefill pharmacypickup clinichome cliniccheckin clinicvideo; do
  xcrun simctl terminate "$id" com.opensal.example || true
  xcrun simctl launch "$id" com.opensal.example && sleep 2
  xcrun simctl openurl "$id" "opensal://screen/$screen" && sleep 4
  xcrun simctl io "$id" screenshot "shots/app-$screen.png"
  xcrun simctl spawn "$id" launchctl list | grep -q com.opensal.example
done
