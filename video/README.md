# Can I pay with both?

[Watch the launch film](../docs/images/merchant-tools.mp4) · [English captions](../docs/images/merchant-tools.vtt) · [Portrait poster](../docs/images/merchant-tools.jpg)

A customer orders two cappuccinos and a flat white. She has €2.80 in cash and wants to cover the remaining €8 with Bitcoin SV. Follow the same €10.80 through checkout, loyalty, stock, the drawer and the accountant’s export. Stay through the logo for the barista’s last question.

The film uses a practice sale. Its QR opens the [public checkout demo](https://merchant-tools-docs.vercel.app/checkout.html). Scanning it never requests money. The scan graphic, paper receipt, loyalty illustration and moving folder explain the flow. The phone and tablet screens are app captures. The financial summary comes from the accounting package with a single practice sale and no connected gateway.

## How the cut works

The [Starcanum trailer guide](https://github.com/vincemedia/cosmic-capital/blob/lanes/docs/gameplay-trailer.md) inspired the single story, musical pause before the outcome and closing joke. The characters, dialogue, art, sound and score were created for Merchant Tools.

| Seconds | Picture and sound |
| --- | --- |
| 0–10 | The customer and barista trade lines. Two cups introduce cash and BSV. The full band comes in on “We can do both.” |
| 10–18 | Three drinks land in time with the order. The basket leads into the phone and tablet views. |
| 18–30 | The cashier enters the cash portion. A scan leads to wallet approval, then a short pause. |
| 30–38 | The register rings on the downbeat. One receipt shows both tenders. Two points land on the loyalty card. |
| 38–46 | A second narrator takes over. The stock counts and drawer lead into the financial summary. |
| 46–56 | A quick sequence covers open source, self-hosting and key control. The demo invitation holds through the last chord. |
| 56–60 | The café returns for the punchline. |

The original 120 BPM instrumental, café sounds and four speaking parts were generated with Sound, edited and mixed in stereo. The published mix measures about −15.2 LUFS integrated with a −1.6 dBTP peak.

## Render a new cut

Install the app dependencies at the project root. Use Node.js 22, FFmpeg with libx264 and ffprobe. The renderer uses the app’s Nunito and Caveat fonts. Blender is optional because the three [cup renders](shots) are included.

```sh
npm ci --prefix video
node video/render.mjs proof 0 5.7 14 21.6 28 31.5 37 44.8 54.7 59.7
sh video/build.sh
node video/finish.mjs
node video/check.mjs
```

The build renders 3,600 frames in segments at 1080 × 1920 and 60 fps. Set `JOBS=1` on a smaller machine. Outputs go to `qa/results/launch/`.

- `picture.mp4` contains the silent edit.
- `merchant-tools.mp4` contains the mix and selectable English subtitles.
- `merchant-tools-captioned.mp4` has the same captions drawn into the picture for social feeds.

The finish step takes the soundtrack from the existing published MP4. Keep that file in place until the new exports pass review. To change the dialogue or music, supply your own 60-second stereo AAC mix with `node video/finish.mjs path/to/mix.m4a` and update the [timed text](../docs/images/merchant-tools.vtt). The repository includes the final mix in the film. Raw recording sessions stay local.

The check decodes both files, verifies stream formats, duration and frame count, compares embedded subtitle text to the source, and reads the demo QR from three frames in each export. Watch both versions before replacing the published film. Run `sh video/preview.sh` to update the poster and animated README cover.

## Update the footage

The [capture sequence](shoot.yaml) starts on a fresh, unpaired iPhone simulator with the standard grid. Use the [device isolation steps](../TESTING.md#device-matrix) and pass a dedicated device ID to Maestro. The extra states in [shots](shots) are lossless WebP copies of those screenshots. The film also uses the existing phone and tablet captures in [docs/images](../docs/images) and the [café photos](../assets/cafe).

After a layout change, check the tap and highlight positions in [render.mjs](render.mjs). Each uses fractions of the captured screen. When changing the order, match the basket, split amounts, points, stock, drawer and [practice statement](shots/accounts.png). To rebrand the cups, update the [app icon](../assets/merchant-tools.png) and run `blender -b -P video/props.py` from the project root. To use your own demo URL, update the QR and end card in the renderer and the expected destination in [check.mjs](check.mjs).
