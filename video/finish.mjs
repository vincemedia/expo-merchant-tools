// Bundle the picture with the narration and score and optional English subtitles.
// The second export has the same captions in the picture for silent feeds.
import { createCanvas, GlobalFonts } from '@napi-rs/canvas'
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const dir = 'qa/results/film',
  base = 'docs/images/merchant-tools'
const mix = process.argv[2] || base + '.mp4'
const picture = dir + '/picture.mp4'
const ffmpeg = (...args) =>
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: 'inherit' })
const metadata = [
  '-metadata',
  'title=Merchant Tools | Three drinks, one receipt',
  '-metadata',
  'artist=Merchant Tools',
  '-movflags',
  '+faststart'
]
mkdirSync(dir + '/subtitles', { recursive: true })
const time = s => s.split(':').reduce((n, v) => 60 * n + Number(v), 0)
const captions = readFileSync(base + '.vtt', 'utf8')
  .trim()
  .split(/\n\n/)
  .slice(1)
  .map(block => {
    const [stamp, ...lines] = block.split('\n')
    const [start, end] = stamp.split(' --> ').map(time)
    return { start, end, text: lines.join(' ') }
  })
const probe = f => JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', f])).streams
const video = probe(picture).find(s => s.codec_type === 'video')
if (video.nb_frames !== '1800' || video.width !== 1080 || video.height !== 1920 || video.avg_frame_rate !== '30/1')
  throw Error('Incomplete picture')
if (!existsSync(mix) || !probe(mix).some(s => s.codec_type === 'audio' && Math.abs(Number(s.duration) - 60) < 0.1))
  throw Error('Expected the 60 second mix')
ffmpeg(
  '-i',
  picture,
  '-i',
  mix,
  '-i',
  base + '.vtt',
  '-map',
  '0:v',
  '-map',
  '1:a',
  '-map',
  '2:s',
  '-c',
  'copy',
  '-c:s',
  'mov_text',
  '-metadata:s:s:0',
  'language=eng',
  '-metadata:s:a:0',
  'language=eng',
  ...metadata,
  dir + '/merchant-tools-master.mp4'
)
ffmpeg(
  '-i',
  dir + '/merchant-tools-master.mp4',
  '-map',
  '0',
  '-c',
  'copy',
  '-c:v',
  'libx264',
  '-threads',
  '6',
  '-crf',
  '20',
  '-preset',
  'medium',
  ...metadata,
  dir + '/merchant-tools.mp4'
)
if (!GlobalFonts.registerFromPath('node_modules/@expo-google-fonts/nunito/800ExtraBold/Nunito_800ExtraBold.ttf', 'Sub'))
  throw Error('Install the app fonts')
const canvas = createCanvas(1080, 1920),
  ctx = canvas.getContext('2d')
const list = []
let prev = 0
function frame(start, end, filename) {
  const count = Math.round(end * 30) - Math.round(start * 30)
  if (count > 0) list.push("file '" + filename + ".png'", 'option framerate 30', 'duration ' + count / 30)
}
const save = name => writeFileSync(dir + '/subtitles/' + name + '.png', canvas.toBuffer('image/png'))
save('blank')
for (const { start, end, text } of captions) {
  if (!(end > start && start >= prev && end <= 60)) throw Error('Invalid cue ' + text)
  frame(prev, start, 'blank')
  ctx.clearRect(0, 0, 1080, 1920)
  ctx.font = '44px Sub'
  const lines = ['']
  for (const w of text.split(' ')) {
    const next = (lines.at(-1) + ' ' + w).trim()
    if (ctx.measureText(next).width > 838) lines.push(w)
    else lines[lines.length - 1] = next
  }
  // The text follows the empty space around each detail in the close-ups.
  const y =
    start < 6 || (start >= 36 && start < 40)
      ? 1778
      : start >= 14 && start < 16
        ? 1265
        : start >= 24 && start < 28
          ? 560
          : start >= 52 && start < 56
            ? 1020
            : 1640
  const w = Math.ceil(Math.max(...lines.map(v => ctx.measureText(v).width))) + 64,
    h = lines.length * 56 + 29
  ctx.beginPath()
  ctx.roundRect(540 - w / 2, y - h / 2, w, h, 26)
  ctx.fillStyle = '#100e0ef0'
  ctx.fill()
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#fffcf4'
  lines.forEach((v, i) => ctx.fillText(v, 540, y + (i - (lines.length - 1) / 2) * 56))
  save(start)
  frame(start, end, start)
  prev = end
}
frame(prev, 60, 'blank')
list.push("file 'blank.png'", 'option framerate 30')
writeFileSync(dir + '/subtitles/cues.txt', list.join('\n') + '\n')
ffmpeg(
  '-i',
  dir + '/merchant-tools-master.mp4',
  '-f',
  'concat',
  '-safe',
  '0',
  '-i',
  dir + '/subtitles/cues.txt',
  '-filter_complex',
  '[0:v][1:v]overlay=0:0:format=yuv420[v]',
  '-map',
  '[v]',
  '-map',
  '0:a',
  '-c:a',
  'copy',
  '-c:v',
  'libx264',
  '-preset',
  'veryfast',
  '-threads',
  '6',
  '-crf',
  '19',
  '-t',
  '60',
  ...metadata,
  dir + '/merchant-tools-captioned.mp4'
)
