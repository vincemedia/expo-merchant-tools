# Can I pay with both?

[Watch the launch film](../docs/images/merchant-tools.mp4) · [English captions](../docs/images/merchant-tools.vtt) · [Portrait poster](../docs/images/merchant-tools.jpg)

A customer orders two cappuccinos and a flat white. She has €2.80 in cash and wants to cover the remaining €8 with Bitcoin SV. Follow the same €10.80 through checkout, loyalty, stock, the drawer and the accountant’s export. Stay through the logo for the barista’s last question.

The film uses a practice sale. Scan the first QR to [try checkout](https://merchant-tools-docs.vercel.app/checkout.html) or the closing QR to [build a practice till](https://merchant-tools-docs.vercel.app/customise.html). Both demos use simulated payments. The phone and tablet screens come from the app. A moving reflection and two pulses highlight the points on the captured Roast Rewards card. The scan graphic, paper receipt and moving folder illustrate the rest of the flow. The financial summary comes from the accounting package with a single practice sale and no connected gateway.

## How the cut works

The [Starcanum trailer guide](https://github.com/vincemedia/cosmic-capital/blob/lanes/docs/gameplay-trailer.md) inspired the single story, musical pause before the outcome and closing joke. The characters, dialogue, art, sound and score were created for Merchant Tools.

| Seconds | Picture and sound |
| --- | --- |
| 0–10 | The customer and barista trade lines. Two cups introduce cash and BSV. The full band comes in on “We can do both.” |
| 10–18 | Three drinks land in time with the order. The phone builds the basket. The tablet shows the same three drinks alongside the payment options. |
| 18–30 | The cashier chooses Split with cash and enters the cash portion. A scan leads to wallet approval, then a short pause. |
| 30–38 | The register rings on the downbeat. One receipt shows both tenders. Two points land on the loyalty card. |
| 38–46 | A second narrator takes over. The stock counts and drawer lead into the financial summary. |
| 46–56 | The owner selects an existing register, chooses a host and connects a wallet. The practice till QR stays on screen through the last chord. |
| 56–60 | The café returns for the punchline. |

The original 120 BPM instrumental, café sounds and four speaking parts were generated with Sound, edited and mixed in stereo. The published mix measures about −15.2 LUFS integrated with a −1.6 dBTP peak.

## Render a new cut

The three videos and the project README share [one rounded icon](../docs/images/merchant-tools-badge.png). After editing [the source artwork](../assets/merchant-tools.svg), run `npm run icons` with librsvg and ImageMagick 7 installed. Refresh the [café cups](#update-the-footage) before rendering the film and its cover. The mobile app uses separate, unmasked artwork so each launcher can apply its own shape.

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

The check decodes both files, verifies stream formats, duration and frame count, compares embedded subtitle text to the source, and reads both QR codes at three points apiece in each export. Watch both versions before replacing the published film. Run `sh video/preview.sh` to update the poster and animated README cover.

## Shop setup walkthrough

[Watch all seven setup steps](../docs/images/shop-setup.mp4) in 45 seconds. This silent, 1920 × 1080 guide follows a simulated shop through hosting, wallet connection, business settings, a test payment, register pairing, recovery and opening review. For the commands and prerequisites, see [shop setup](../docs/shop-setup.md).

With the dependencies above installed, render from the [included dashboard screenshots](shots/setup) at 30 fps.

```sh
node video/setup.mjs proof
node video/setup.mjs
```

The renderer verifies the dimensions, duration and frame count and decodes the full video. Review `qa/results/launch/setup/shop-setup.mp4` before copying it to `docs/images/`.

### Refresh the dashboard screenshots

Run these commands from the repository root when the dashboard changes. The capture script renders the actual setup components offline with simulated responses. It needs no store credentials or wallet.

```sh
npm run build:holder
npm run docs:build
video/node_modules/.bin/playwright-core install chromium --only-shell
node video/capture-setup.mjs
```

Review the PNGs in `qa/results/launch/setup/` and copy the matching files to `video/shots/setup/`. Check the tap positions in [setup.mjs](setup.mjs) and render both videos again. The portrait film uses the same register, hosting and wallet screenshots.

## Silent café walkthrough

Run `node video/walkthrough.mjs` to rebuild the [landscape guide](../docs/images/cafe-shift.mp4) and [looping GIF](../docs/images/cafe-shift.gif) in `qa/results/launch/walkthrough/`. The guide follows the same order, then adds a €5 cash sale and checks the €7.80 drawer balance. Each of the seven screens stays up for 3.75 seconds. Check the on-screen instructions and both exports before copying them to `docs/images/`.

## Update the footage

The [capture sequence](shoot.yaml) starts on a fresh, unpaired iPhone simulator and selects the standard grid. Use the [device isolation steps](../TESTING.md#device-matrix) and pass a dedicated device ID to Maestro. Check that the cash field shows €2.80 and that notifications are clear of the screen. The extra states in [shots](shots) are lossless WebP copies of those screenshots. The film also uses the existing phone and tablet captures in [docs/images](../docs/images) and the [café photos](../assets/cafe).

After a layout change, check the tap and highlight positions in [render.mjs](render.mjs). Each uses fractions of the captured screen. When changing the order, match the basket, split amounts, points, stock, drawer and [practice statement](shots/accounts.png). To rebrand the cups, update the [app icon](../assets/merchant-tools.png) and run `blender -b -P video/props.py` from the project root. To use your own demo URLs, update both QR codes and the end card in the renderer and the expected destinations in [check.mjs](check.mjs).
