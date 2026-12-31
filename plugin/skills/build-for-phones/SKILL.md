---
name: build-for-phones
description: Use when building a phone or tablet app with Expo or React Native, or when a web screen has to work on a phone, a tablet and a desktop.
---

# Build for phones

## A web screen on every size

1. **Let the blocks do it.** They look at the box they are in, not at the window, so one works in a narrow side panel too. Give them the whole width, and don't fix a width or a height.
2. **Look at 390, 820 and 1440 pixels**, and at 320 for the smallest. Nothing may scroll sideways, unless it is a wide table in its own box.
3. **Everything to press is 44 pixels high** on a touch screen. Nothing may need a mouse to hover.
4. **The main button stays in view**, at the bottom on a phone.

## An app for phones, in Expo

For a whole app for clinic staff, start with the `staff-app` template: see `start-a-whole-app`. For anything else:

1. **Add with `--target native`.** The project needs Expo with Uniwind and Tailwind CSS 4.
2. **Use a whole screen.** Clinical and sign-in items are whole screens on a phone. Each takes `top` and `bottom` for the safe area, so give it `useSafeAreaInsets()` and put nothing around it.
3. **Read the phone version first.** `view_item` shows it, with an example. Its props can differ from the web one, and some items have another name on a phone.
4. **A screen gets data and gives back what was pressed.** It fetches and saves nothing. Your app does that, and moves to the next screen.

## What to get right

- **Keep no records on the phone.** Not in AsyncStorage, a file, a picture in the photo library, a push message or a crash report. When there is no connection, say so, and say what can't be done now.
- **A session goes in the phone's secure store**, never in plain storage. Never put a service key in the app: anybody can take it out.
- **Lock after 5 minutes.** `lock-screen` opens again with a face, a finger or a password.
- **Hide the app in the switcher** when a record is open.
- **Try it at the largest text size**, with a screen reader, in dark mode, and turned on its side on a tablet.
- AI agents can't operate a React Native screen yet. Don't promise it.
