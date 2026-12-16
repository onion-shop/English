import React, { useEffect, useRef, useState } from 'react'
import {
  Mic,
  PenLine,
  Check,
  Square,
  Play as Start,
  Send,
  Volume2,
  ClipboardList,
  Lightbulb,
  ArrowRight,
} from 'lucide-react'
import { s, change, level, log, toast, known, findCard } from './store'
import { scenarios, check, prompts } from './practice'
import { words, norm, lemma } from './lexicon'
import { say } from './speech'
import {
  Button,
  Header,
  Line,
  Interactive,
  AddButton,
  Play,
  Fav,
  Back,
  Filter,
  LevelChoice,
  Modal,
  SearchBox,
  Tiles,
  Empty,
} from './ui'
import { writeTask } from './Learn'
export function Notes({ input }: { input: string }) {
  const { issues, output, natural, formal } = check(input)
  return (
    <div className="stack">
      <div className="inset">
        <h3>Вариант с исправлениями</h3>
        <p className="pre">{output}</p>
        <Play text={output} />
      </div>
      {issues.length ? (
        <>
          <h3>Что проверить</h3>
          {issues.map((n, i) => (
            <div key={i} className="quote">
              {n}
            </div>
          ))}
        </>
      ) : (
        <p>По доступным правилам совпадений нет. Перечитайте текст, чтобы проверить смысл и выбор слов.</p>
      )}
      {natural !== output && (
        <>
          <h3>Разговорный вариант</h3>
          <p className="pre">{natural}</p>
        </>
      )}
      {formal !== output && (
        <>
          <h3>Более формально</h3>
          <p className="pre">{formal}</p>
        </>
      )}
      <small>
        Проверка по фиксированным правилам охватывает часть типичных ошибок. Предложения требуют вашей
        оценки.
      </small>
    </div>
  )
}
export function Writing() {
  const [checked, show] = useState(false),
    wc = words(s.draft),
    target = s.writingWord,
    used = target && norm(s.draft).includes(norm(target))
  function analyse() {
    const c = check(s.draft)
    change(() => {
      log('Письмо', s.prompt || s.draft.slice(0, 55), 'write', {
        detail: [s.draft, c.output, ...c.issues].join('\n\n'),
      })
      s.last = 'write'
    })
    show(true)
  }
  return (
    <>
      <Header
        title="Письмо"
        sub="Пишите на английском и сверяйтесь с правилами. Черновик сохраняется автоматически."
      />
      <div className="columns even">
        <div className="panel pad stack">
          <select
            aria-label="Задание"
            value={s.prompt}
            onChange={(e) => {
              writeTask(e.target.value)
              show(false)
            }}
          >
            <option value="">Свободная тема</option>
            {s.prompt && !prompts.some((t) => t.split('|')[1] === s.prompt) && (
              <option value={s.prompt}>Своё задание</option>
            )}
            {prompts.map((a) => {
              let [t, p] = a.split('|')
              return (
                <option value={p} key={t}>
                  {t}
                </option>
              )
            })}
          </select>
          {s.prompt && <b>{s.prompt}</b>}
          {target && (
            <div className="inset">
              {used ? 'Слово использовано' : 'Используйте слово'} · <b>{target}</b> {findCard(target)?.ru}
            </div>
          )}
          <textarea
            rows={12}
            value={s.draft}
            placeholder="Start writing here…"
            onChange={(e) => {
              change(() => {
                s.draft = e.target.value
                s.last = 'write'
              })
              show(false)
            }}
          />
          <div className="split">
            <small>
              {wc.length} слов · {new Set(wc.map(norm)).size} разных
            </small>
            <Button disabled={!wc.length} onClick={analyse}>
              Проверить текст
            </Button>
          </div>
          <Button
            kind="ghost"
            onClick={() => {
              if (!s.draft || confirm('Очистить черновик? Ранее проверенные тексты останутся в истории.')) {
                change(() => {
                  s.draft = s.prompt = s.writingWord = ''
                  s.last = ''
                })
                show(false)
              }
            }}
          >
            Новый текст
          </Button>
        </div>
        <div className="panel pad stack">
          {checked ? (
            <Notes input={s.draft} />
          ) : (
            <>
              <h2>Проверка текста</h2>
              <p>
                Проверяются частые ошибки в согласовании, артиклях, формах глагола и устойчивых выражениях.
              </p>
              <div className="inset">
                Попробуйте написать<p>He go to work every day. I am agree with him.</p>
              </div>
              {s.words.length > 0 && (
                <>
                  <h3>Слова для практики</h3>
                  <div className="row">
                    {s.words.slice(0, 8).map((c) => (
                      <button
                        key={c.word}
                        className="chip"
                        onClick={() => change(() => (s.writingWord = c.word))}
                      >
                        {c.word}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </>
  )
}
function Recorder() {
  const rec = useRef<MediaRecorder | null>(null),
    alive = useRef(true),
    [active, set] = useState(false),
    [url, save] = useState('')
  useEffect(
    () => () => {
      alive.current = false
      rec.current?.stream.getTracks().forEach((x) => x.stop())
    },
    [],
  )
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url)
    },
    [url],
  )
  async function record() {
    if (active) {
      rec.current?.stop()
      set(false)
      return
    }
    let stream: MediaStream | undefined
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (!alive.current) {
        stream.getTracks().forEach((t) => t.stop())
        return
      }
      const m = (rec.current = new MediaRecorder(stream)),
        parts: Blob[] = []
      m.ondataavailable = (e) => parts.push(e.data)
      m.onstop = () => {
        m.stream.getTracks().forEach((t) => t.stop())
        if (alive.current) {
          save(URL.createObjectURL(new Blob(parts, { type: m.mimeType })))
          set(false)
        }
      }
      m.start()
      set(true)
      setTimeout(() => {
        if (m.state === 'recording') m.stop()
      }, 120000)
    } catch {
      stream?.getTracks().forEach((t) => t.stop())
      toast('Микрофон недоступен. Разрешите запись или введите ответ текстом.')
    }
  }
  return (
    <div className="stack">
      {typeof navigator.mediaDevices?.getUserMedia === 'function' &&
      typeof MediaRecorder !== 'undefined' ? (
        <Button kind="outline" icon={active ? Square : Mic} onClick={record}>
          {active ? 'Завершить запись' : 'Записать свой голос'}
        </Button>
      ) : (
        <small>В этом браузере микрофон недоступен.</small>
      )}
      {url && <audio controls src={url} />}
      <small>
        До двух минут для самопроверки. Без распознавания. Запись удаляется при выходе из раздела.
      </small>
    </div>
  )
}
export function Speaking() {
  let chat = s.chat,
    lines = scenarios[chat.scenario],
    i = chat.answers.length
  const [reply, set] = useState('')
  const advanced = ['B2', 'C1', 'C2'].includes(chat.level)
  function reset(n: number, l: string) {
    if (i && !chat.finished && !confirm('Начать разговор заново?')) return
    change(() => {
      s.chat = { scenario: n, level: l, answers: [], finished: false }
      s.last = 'speak'
    })
    set('')
  }
  function submit() {
    if (!words(reply).length) return
    change(() => {
      chat.answers.push(reply.trim())
      s.last = 'speak'
      if (chat.answers.length === 3) {
        chat.finished = true
        const original = chat.answers.join('\n'),
          c = check(original)
        log('Разговор', lines[0], 'speak', {
          detail: original + '\n\n' + c.output + '\n' + c.issues.join('\n'),
        })
        s.last = ''
      }
    })
    set('')
  }
  return (
    <>
      <Header
        title="Разговор"
        sub="Сценарии из трёх реплик. Произнесите ответ, затем введите его для разбора."
      />
      <div className="columns">
        <div className="panel pad stack">
          <div className="split">
            <select
              aria-label="Сценарий"
              value={chat.scenario}
              onChange={(e) => reset(+e.target.value, chat.level)}
            >
              {scenarios.map(([n], j) => (
                <option key={n} value={j}>
                  {n}
                </option>
              ))}
            </select>
            <LevelChoice value={chat.level} set={(l) => reset(chat.scenario, l)} />
          </div>
          {lines.slice(1, Math.min(4, i + 2)).map((t, j) => (
            <React.Fragment key={j}>
              <div className="bubble">
                {t} <Play text={t} speed={['A1', 'A2'].includes(chat.level) ? 0.8 : 1} />
              </div>
              {chat.answers[j] && <div className="bubble own">{chat.answers[j]}</div>}
            </React.Fragment>
          ))}
          {!chat.finished ? (
            <>
              <textarea
                rows={3}
                value={reply}
                placeholder="Your answer…"
                onChange={(e) => set(e.target.value)}
              />
              <Button icon={Send} disabled={!words(reply).length} onClick={submit}>
                Ответить
              </Button>
            </>
          ) : (
            <>
              <h3>Разговор завершён</h3>
              <p>3 из 3 ответов · {words(chat.answers.join(' ')).length} слов</p>
              <Notes input={chat.answers.join('\n')} />
              <Button onClick={() => reset(chat.scenario, chat.level)}>Ещё раз</Button>
            </>
          )}
        </div>
        <div className="stack">
          <div className="panel pad stack">
            <h2>Задача · {chat.level}</h2>
            <p>
              {advanced
                ? 'Обоснуйте ответ, добавьте пример и обозначьте альтернативу. Старайтесь использовать связки.'
                : chat.level === 'B1'
                  ? 'Ответьте двумя полными предложениями. Объясните причину.'
                  : 'Достаточно одной короткой фразы. Можно опираться на подсказки.'}
            </p>
            <div className="inset">
              <b>Полезные фразы</b>
              <p>{lines[4]}</p>
              {advanced && <p>Having said that … • One alternative would be …</p>}
            </div>
          </div>
          <section className="panel pad">
            <Recorder />
          </section>
        </div>
      </div>
    </>
  )
}
