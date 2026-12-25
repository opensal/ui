set -eux
bin="$ANDROID_HOME/cmdline-tools/latest/bin"
image="system-images/android-35/google_apis/x86_64"
for try in 1 2 3 4; do
  (yes || true) | "$bin/sdkmanager" --install "${image//\//;}" emulator platform-tools > /dev/null && [ -f "$ANDROID_HOME/$image/kernel-ranchu" ] && break
  rm -rf "$ANDROID_HOME/$image"; sleep 15
done
ls "$ANDROID_HOME/$image"
# Written by hand, so an older avdmanager can't refuse a newer image. The screen is 390 by 844 points, as in the design.
avd="$HOME/.android/avd"; mkdir -p "$avd/phone.avd"
printf 'avd.ini.encoding=UTF-8\npath=%s\ntarget=android-35\n' "$avd/phone.avd" > "$avd/phone.ini"
cat > "$avd/phone.avd/config.ini" <<X
AvdId=phone
abi.type=x86_64
hw.cpu.arch=x86_64
hw.cpu.ncore=4
hw.ramSize=3072
hw.lcd.width=1170
hw.lcd.height=2532
hw.lcd.density=480
hw.keyboard=yes
hw.gpu.enabled=yes
hw.gpu.mode=swiftshader_indirect
disk.dataPartition.size=4G
image.sysdir.1=$image/
tag.id=google_apis
X
export PATH="$ANDROID_HOME/platform-tools:$PATH"
nohup "$ANDROID_HOME/emulator/emulator" -avd phone -no-window -gpu swiftshader_indirect -no-snapshot -noaudio -no-boot-anim > /tmp/emulator.log 2>&1 &
timeout 420 adb wait-for-device shell 'while [ "$(getprop sys.boot_completed)" != 1 ]; do sleep 2; done' || { tail -40 /tmp/emulator.log; exit 1; }
for scale in window_animation_scale transition_animation_scale animator_duration_scale; do adb shell settings put global $scale 0; done
