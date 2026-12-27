# Three drinks. One receipt.

[Watch the film](../docs/images/merchant-tools.mp4) · [English captions](../docs/images/merchant-tools.vtt) · [Portrait poster](../docs/images/merchant-tools.jpg)

A one-minute portrait tour of Merchant Tools. The customer asks for two cappuccinos and a flat white. The cashier splits the €10.80 bill between €2.80 in cash and €8 in BSV. That sale earns two stamps and updates the café’s stock and drawer. The payment shown is a simulation.

| Time | Picture |
| --- | --- |
| 0–10 s | The customer’s order, café product photography and the Merchant Tools icon |
| 10–17 s | The cashier taps the three drinks and checks the basket |
| 17–28 s | A close-up of the cash entry and BSV balance |
| 28–36 s | Practice payment, paid receipt and two loyalty stamps |
| 36–40 s | An illustration of the café’s ten-stamp reward |
| 40–48 s | The tablet layout, stock counts and the phone’s drawer report |
| 48–60 s | Opening the demo, switching to shop setup and the closing invitation |

The phone and tablet screens come from the app. The tablet is a separate example showing the basket beside the catalogue. The device frames, tap rings, titles, reward illustration and lighting are part of the film. The voice-over and original instrumental score were made with Sound. The checkout chime coincides with the paid receipt.

## Rebuild

Use Node 22, FFmpeg with libx264 and ffprobe. Run these commands from the project root after installing the app dependencies. The renderer has its own lockfile and uses the app’s Nunito and Caveat fonts.

```sh
npm ci --prefix video
node video/render.mjs proof 2.8 11.6 25.8 31.2 34.8 43 54.5
node video/render.mjs movie
node video/finish.mjs
sh video/preview.sh
```

The renderer draws 1,800 frames at 1080 × 1920 and 30 fps. It writes the picture, the high-bitrate master and both finished exports to `qa/results/film/`. The main MP4 carries selectable English subtitles. The `-captioned.mp4` version has captions drawn onto the picture for feeds that ignore subtitle tracks.

The default finish step reuses the soundtrack from the published MP4. Keep that file until the new export is ready. To replace the mix, pass a 60-second AAC file as the first argument to `video/finish.mjs`. Edit the WebVTT cues when changing the timing. The preview command updates the poster and animated README cover directly.

## Update the footage

The [capture sequence](shoot.yaml) starts on a fresh, unpaired iPhone simulator with the standard grid. Use the [device isolation steps](../TESTING.md#device-matrix) and pass a dedicated device ID to Maestro. The extra states in [shots](shots) are lossless WebP copies of those screenshots. The film also uses the existing phone and tablet captures in [docs/images](../docs/images) and the [café photos](../assets/cafe).

After a layout change, check the tap and highlight positions in [render.mjs](render.mjs). Each uses fractions of the captured screen. Review the cash total, demo label, two checked stamps, report, and caption positions before replacing the published MP4.
