import m from 'mespeak'
import cfg from 'mespeak/src/mespeak_config.json'
import us from 'mespeak/voices/en/en-us.json'
import rp from 'mespeak/voices/en/en-rp.json'
import { s, toast } from './store'
let ready = false,
  current: HTMLAudioElement | undefined,
  url = '',
  seq = 0
export function wav(text: string, voice = s.voice, speed = s.speed) {
  if (!ready) {
    m.loadConfig(cfg)
    m.loadVoice(us)
    m.loadVoice(rp)
    ready = true
  }
  return m.speak(
    text
      .replace(/[^A-Za-z0-9 ,.!?'’:\-]/g, ' ')
      .replace(/’/g, "'")
      .slice(0, 600),
    { speed: Math.round(148 * speed), voice: 'en/en-' + voice, rawdata: 'arraybuffer' },
  ) as ArrayBuffer
}
export function stop() {
  seq++
  current?.pause()
  if (url) URL.revokeObjectURL(url)
  url = ''
  current = undefined
}
export function say(text: string | string[], voice = s.voice, speed = s.speed, onEnd = () => {}) {
  stop()
  const token = seq
  let list = Array.isArray(text) ? [...text] : [text]
  const fail = () => {
    if (token === seq) {
      toast('Не удалось воспроизвести звук. Проверьте разрешения браузера.')
      onEnd()
      stop()
    }
  }
  function play() {
    if (token !== seq) return
    if (!list.length) {
      stop()
      onEnd()
      return
    }
    try {
      const data = wav(list.shift()!, voice, speed)
      if (!data?.byteLength) throw Error()
      if (url) URL.revokeObjectURL(url)
      url = URL.createObjectURL(new Blob([data], { type: 'audio/wav' }))
      current = new Audio(url)
      current.onended = play
      current.onerror = fail
      current.play().catch(fail)
    } catch {
      fail()
    }
  }
  play()
}
