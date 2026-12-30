// Run this on both deliverables, including the re-encoded social cut.
import { strict as assert } from 'node:assert'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import jsQR from 'jsqr'

process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const cues = readFileSync('docs/images/merchant-tools.vtt', 'utf8').trim().split(/\n\n/).slice(1)
const text = block => block.split('\n').at(-1)
const ffmpeg = (...args) => execFileSync('ffmpeg', ['-v', 'error', '-xerror', ...args], { maxBuffer: 3000000 })
for (const [i, name] of ['merchant-tools', 'merchant-tools-captioned'].entries()) {
  const file = 'qa/results/launch/' + name + '.mp4'
  const streams = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', file])).streams
  const [v, a, sub] = streams
  assert.deepEqual(
    [v.codec_name, v.width, v.height, v.avg_frame_rate, v.nb_frames],
    ['h264', 1080, 1920, '60/1', '3600']
  )
  assert.deepEqual([a.codec_name, a.sample_rate, a.channels], ['aac', '48000', 2])
  assert.ok(Math.abs(Number(a.duration) - 60) < 0.03)
  if (i === 0) {
    assert.equal(sub.codec_name, 'mov_text')
    const decoded = ffmpeg('-i', file, '-map', '0:s:0', '-f', 'webvtt', '-').toString().trim().split(/\n\n/).slice(1)
    assert.deepEqual(decoded.map(text), cues.map(text))
  } else assert.equal(sub, undefined)
  for (const time of ['25.68', '27.78', '29.30', '52.95', '54.42', '55.74']) {
    const frame = ffmpeg(
      '-ss',
      time,
      '-i',
      file,
      '-vf',
      'scale=540:960',
      '-frames:v',
      '1',
      '-pix_fmt',
      'rgba',
      '-f',
      'rawvideo',
      '-'
    )
    assert.equal(
      jsQR(new Uint8ClampedArray(frame), 540, 960)?.data,
      'https://merchant-tools-docs.vercel.app/' + (Number(time) < 30 ? 'checkout' : 'customise') + '.html'
    )
  }
  ffmpeg('-i', file, '-f', 'null', '-')
  console.log(name + ' passed')
}
