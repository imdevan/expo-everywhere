# Manual QA checklist

Run before a release. ✅ each cell.

## Matrix

| | Light · narrow | Light · wide | Dark · narrow | Dark · wide |
| --- | --- | --- | --- | --- |
| iOS (phone / iPad) | | | | |
| Android (phone / tablet) | | | | |
| macOS | | | | |
| Windows | | | | |
| Linux | | | | |

"Narrow" = phone or a desktop window < 640 px (bottom tab bar). "Wide" = tablet or a desktop window ≥ 640 px (sidebar).

## In each cell

- [ ] Counter: +1 / −1 update instantly; haptics on iOS/Android only; negative values show in red
- [ ] Activity graph fills the width; today's cell darkens as you press
- [ ] Kill and relaunch → count and history are unchanged
- [ ] Settings → theme System / Light / Dark switches immediately, status/navigation bar and (desktop) titlebar follow, and the choice survives a relaunch
- [ ] Export → share sheet (mobile) / save dialog (desktop) produces a `.json` file
- [ ] Clear all data → confirmation dialog → counter back to 0, history empty, theme unchanged
- [ ] Import the exported file → count and history restored
- [ ] Import a non-JSON file and a JSON file from elsewhere → clear error toast, data untouched
- [ ] About shows the right version/build and platform; links open
- [ ] Screen reader (VoiceOver/TalkBack): buttons, tabs, count announced; large text doesn't clip

## Offline

- [ ] Mobile: airplane mode from a fresh install → everything above works
- [ ] Android production build: `aapt dump permissions app.aab` shows no `INTERNET`
- [ ] Desktop: disconnect network → everything works; devtools network tab shows no external requests
