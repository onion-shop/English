import { z } from 'zod'
import { useSyncExternalStore } from 'react'
import { stories, levels } from './reading'
import { grammar, audio } from './lessons'
const str = z.string(),
  num = z.number(),
  texts = str.array()
const card = z.object({
  word: str,
  ru: str,
  example: str,
  tr: str,
  ipa: str,
  category: str,
  source: str,
  level: str,
  created: num,
  updated: num,
  due: num,
  days: num,
  ease: num,
  streak: num,
  miss: num,
})
export type Card = z.infer<typeof card>
const event = z.object({
  id: str,
  time: num,
  type: str,
  title: str,
  to: str,
  score: num.optional(),
  level: str.optional(),
  detail: str.optional(),
  skill: str.optional(),
})
const question = z.object({
  prompt: str,
  choices: texts,
  answer: str,
  note: str,
  kind: str,
  level: str,
  passage: str.optional(),
  sound: str.optional(),
  ref: str.optional(),
})
export type Q = z.infer<typeof question>
const quiz = z.object({
  title: str,
  ref: str,
  items: question.array().min(1),
  answers: texts,
  placement: z.boolean(),
  completed: z.boolean(),
  back: str,
})
export type Quiz = z.infer<typeof quiz>
const profile = z.object({
  version: z.literal(1),
  name: str,
  dark: z.boolean(),
  font: num.min(14).max(23),
  voice: z.enum(['us', 'rp']),
  speed: num.min(0.5).max(1.5),
  color: z.boolean(),
  level: z.enum(['', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2']),
  minutes: num,
  words: card.array(),
  history: event.array(),
  favs: texts,
  done: texts,
  reading: z.record(str, num),
  custom: z.array(
    z.object({
      id: str,
      title: str,
      level: str,
      category: str,
      img: num,
      body: str,
      summary: str,
      ru: str,
      keys: texts,
      quiz: texts.array(),
      discuss: str,
    }),
  ),
  draft: str,
  prompt: str,
  writingWord: str,
  chat: z.object({ scenario: num, answers: texts, finished: z.boolean(), level: str }),
  quiz: quiz.nullable(),
  last: str,
  translation: str,
  reverse: z.boolean(),
  book: str,
})
export type Profile = z.infer<typeof profile>
export const empty = (): Profile => ({
  version: 1,
  name: '',
  dark: false,
  font: 17,
  voice: 'us',
  speed: 1,
  color: true,
  level: '',
  minutes: 15,
  words: [],
  history: [],
  favs: [],
  done: [],
  reading: {},
  custom: [],
  draft: '',
  prompt: '',
  writingWord: '',
  chat: { scenario: 0, answers: [], finished: false, level: 'A2' },
  quiz: null,
  last: '',
  translation: '',
  reverse: false,
  book: '',
})
export let s = empty()
let db: IDBDatabase | undefined,
  rev = 0,
  subs = new Set<() => void>()
export let message = '',
  problem = ''
export const useStore = () =>
  useSyncExternalStore(
    (fn) => {
      subs.add(fn)
      return () => {
        subs.delete(fn)
      }
    },
    () => rev,
  )
function refresh() {
  rev++
  subs.forEach((f) => f())
}
let timer = 0
export function toast(text: string) {
  message = text
  refresh()
  clearTimeout(timer)
  timer = window.setTimeout(() => {
    message = ''
    refresh()
  }, 3200)
}
export const id = () =>
  crypto.randomUUID?.() ??
  Array.from(crypto.getRandomValues(new Uint32Array(4)), (x) => x.toString(16)).join('-')
export function log(
  type: string,
  title: string,
  to: string,
  extra: Partial<Profile['history'][number]> = {},
) {
  s.history.unshift({ id: id(), time: Date.now(), type, title, to, ...extra })
}
export function change(fn: () => void) {
  fn()
  refresh()
  if (!db || problem) return
  try {
    const tx = db.transaction('data', 'readwrite')
    tx.objectStore('data').put(s, 'profile')
    tx.onabort = tx.onerror = fail
  } catch {
    fail()
  }
}
function fail() {
  problem = 'Не удалось сохранить данные в браузере. Скачайте резервную копию в настройках.'
  refresh()
}
export async function init() {
  try {
    db = await new Promise<IDBDatabase>((ok, no) => {
      const a = indexedDB.open('EnglishMastery-local-v1', 1)
      a.onerror = no
      a.onblocked = no
      a.onupgradeneeded = () => a.result.createObjectStore('data')
      a.onsuccess = () => ok(a.result)
    })
    const old = await new Promise((ok, no) => {
      const a = db!.transaction('data').objectStore('data').get('profile')
      a.onsuccess = () => ok(a.result)
      a.onerror = no
    })
    if (old) s = profile.parse(old)
  } catch {
    fail()
  }
}
export const allStories = () => [...stories, ...s.custom]
export const level = () => s.level || 'A2'
export const favorite = (key: string) =>
  change(() => {
    s.favs = s.favs.includes(key) ? s.favs.filter((k) => k !== key) : [key, ...s.favs]
  })
export const complete = (key: string) => {
  if (!s.done.includes(key)) s.done.push(key)
}
export const due = () => s.words.filter((x) => x.due <= Date.now()).sort((a, b) => a.due - b.due)
export const known = (x: Card) => x.streak >= 3
export function newCard(word: string, ru: string, extra: Partial<Card> = {}): Card {
  const now = Date.now()
  return {
    word: word.trim(),
    ru: ru.trim(),
    example: '',
    tr: '',
    ipa: '',
    category: '',
    source: '',
    level: '',
    created: now,
    updated: now,
    due: now,
    days: 0,
    ease: 2.5,
    streak: 0,
    miss: 0,
    ...extra,
  }
}
export const findCard = (w: string) => s.words.find((x) => x.word.toLowerCase() === w.toLowerCase())
export function add(c: Card) {
  if (!c.word || !c.ru || findCard(c.word)) return false
  change(() => {
    s.words.unshift(c)
    log('Слово', c.word, 'words')
  })
  toast('Добавлено в «Мои слова»')
  return true
}
export function rate(c: Card, r: number) {
  const days =
    r === 0
      ? 0
      : r === 1
        ? Math.max(1, Math.round(c.days * 1.2))
        : c.streak === 0
          ? r === 3
            ? 4
            : 1
          : Math.max(c.streak === 1 ? 6 : 1, Math.round(c.days * c.ease * (r === 3 ? 1.35 : 1)))
  return {
    ...c,
    days,
    ease: Math.max(1.3, c.ease + [-0.2, -0.15, 0, 0.15][r]),
    updated: Date.now(),
    streak: r === 0 ? 0 : r === 1 ? Math.min(c.streak, 2) : c.streak + 1,
    miss: c.miss + Number(r === 0),
    due: Date.now() + (days ? days * 86400000 : 600000),
  }
}
export function download(name: string, data: string, type = 'application/json') {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([data], { type }))
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 3000)
}
export function backup() {
  download('English-Mastery-' + new Date().toISOString().slice(0, 10) + '.json', JSON.stringify(s, null, 2))
}
export function restore(text: string) {
  try {
    let p = profile.parse(JSON.parse(text))
    if (
      p.favs.some((x) => {
        try {
          decodeURIComponent(x)
          return false
        } catch {
          return true
        }
      }) ||
      ![5, 10, 15, 30, 60].includes(p.minutes) ||
      p.chat.scenario < 0 ||
      p.chat.scenario > 6 ||
      !Number.isInteger(p.chat.scenario) ||
      p.chat.answers.length > 4 ||
      (p.quiz && p.quiz.answers.length > p.quiz.items.length) ||
      p.custom.some((x) => !/^[\w-]+$/.test(x.id))
    )
      throw Error()
    if (
      confirm(
        'Заменить текущий прогресс данными из файла? В копии ' +
          p.words.length +
          ' слов и ' +
          p.history.length +
          ' записей.',
      )
    ) {
      change(() => {
        s = p
      })
      toast('Данные восстановлены')
    }
  } catch {
    toast('Файл не является резервной копией English Mastery')
  }
}
export const date = (time = Date.now()) =>
  new Date(time).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' })
export const pool = (arr: any[]) =>
  arr
    .filter((x) => x.level === level())
    .sort((a, b) => Number(s.done.includes(a.id)) - Number(s.done.includes(b.id)))[0] || arr[0]
export function lookup(ref: string) {
  let [page, key] = ref.split('/')
  if (page === 'read') return allStories().find((a) => a.id === key)
  if (page === 'grammar') return grammar.find((a) => a.id === key)
  if (page === 'listen') return audio.find((a) => a.id === key)
}
export const shuffle = <T>(a: T[]) => {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1))
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}
export const formatNumber = (n: number) => n.toLocaleString('ru-RU')
export const percent = (n: number, total: number) => (total ? Math.round((100 * n) / total) : 0)
export const toHash = (x: string) => {
  location.hash = x
}
