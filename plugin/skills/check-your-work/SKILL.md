---
name: check-your-work
description: Use before saying a clinical screen is finished, or when reviewing one.
---

# Check your work

1. **Ask `safety_checklist`** with the names of the items you used, and go through every line.
2. **Look for these in your changes.** Each is a mistake even when the screen looks right.
   - `localStorage`, `sessionStorage`, `indexedDB` or a URL that holds something about a patient
   - `console.log` of a record, or a record in an error report
   - an API key in a file that reaches the browser or the phone
   - a hex color, or a status shown by color alone
   - `shape="rounded"` or your own corner classes on a control, when nobody asked for small corners
   - a default severity, side or consent answer
   - `window.confirm`, `alert` or `prompt`
   - a password, a code or a session in a log, a URL or the browser's storage
   - a rule that only the screen keeps: the server has to check it too
   - a chart that shows a missing reading as zero
   - a "Saved" message shown before the backend answered
3. **Use it.** Go through the whole task with the keyboard alone. Look at it 390, 820 and 1440 pixels wide, at 200% zoom, and in dark mode. Nothing may scroll sideways, be cut off, or leave a card as a narrow strip in the middle. On a touch screen, press everything with a finger: nothing may need a mouse.
4. **Break it.** Turn the network off halfway through a save: the words must stay. Press the button twice: there must be one record. Change patient while a list is loading: the old list must be gone.
5. **Read every sentence** as a tired nurse would. Say what happened and what to do next.

## What not to say

Don't write that a screen is safe, compliant or certified because it uses these components. Say what you checked and what you didn't.
