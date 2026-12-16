import React, { useState, useMemo } from 'react'
import {
  ArrowRight,
  ArrowRightLeft,
  BookA,
  Check,
  Download,
  FileUp,
  Layers,
  PenLine,
  Plus,
  Trash2,
  Volume2,
  RotateCcw,
} from 'lucide-react'
import {
  s,
  change,
  level,
  due,
  known,
  findCard,
  Card,
  log,
  toast,
  add,
  allStories,
  lookup,
  rate,
  newCard,
  download,
  shuffle,
  date,
  toHash,
} from './store'
import {
  search,
  example,
  meaning,
  rec,
  forms,
  lemma,
  en,
  spotlight,
  translate,
  norm,
  words,
  names,
  pairs,
} from './lexicon'
import { say } from './speech'
import { check } from './practice'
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
  WordInfo,
  badge,
} from './ui'
import { writeTask } from './Learn'
export function Dictionary({ initial }) {
  const [q, set] = useState(initial || ''),
    [pick, select] = useState(initial || 'wander')
  const result = useMemo(() => search(q, 35), [q])
  const list = q ? result : spotlight.map((x) => x[0])
  const key = pick || list[0]
  return (
    <>
      <Header
        title="Словарь"
        sub={names.length.toLocaleString('ru-RU') + ' английских слов и выражений · поиск на двух языках'}
      />
      <div className="controls">
        <SearchBox
          value={q}
          set={(x) => {
            set(x)
            select('')
          }}
          placeholder="Слово, перевод или выражение"
        />
      </div>
      <div className="dictLayout">
        <div className="panel results">
          {!q && <h3>Подборка слов</h3>}
          {list.map((w) => (
            <button
              key={w}
              className={w === key ? 'current' : ''}
              onClick={() => {
                select(w)
                change(() => log('Поиск', w, 'dict/' + encodeURIComponent(w)))
              }}
            >
              <b>{w}</b>
              <small>{meaning(w).slice(0, 68)}</small>
            </button>
          ))}
          {!list.length && <Empty>Нет совпадений</Empty>}
        </div>
        <section className="panel pad">
          {key ? (
            <WordInfo word={key} key={key} />
          ) : (
            <>
              <h2>{q}</h2>
              <p>Перевод можно добавить вручную.</p>
              <AddButton word={q} />
            </>
          )}
        </section>
      </div>
    </>
  )
}
export function Translator() {
  const [res, set] = useState<ReturnType<typeof translate>>([]),
    input = s.translation,
    rev = s.reverse
  function translateNow() {
    if (!input.trim()) return
    set(translate(input, rev))
    change(() => log('Перевод', input.trim().slice(0, 60), 'translate'))
  }
  function swap() {
    change(() => {
      s.reverse = !rev
      s.translation = res.length && res.every((x) => x.full) ? res.map((x) => x.full).join(' ') : ''
    })
    set([])
  }
  const analysis = !rev && res.length ? check(input) : null
  return (
    <>
      <Header
        title="Переводчик"
        sub="Словари, грамматические шаблоны и пары предложений. Для незнакомых фраз — дословный разбор."
      />
      <div className="panel pad stack">
        <div className="split">
          <h3>{rev ? 'Русский' : 'Английский'}</h3>
          <Button kind="soft" icon={ArrowRightLeft} onClick={swap} aria-label="Сменить направление" />
          <h3>{rev ? 'Английский' : 'Русский'}</h3>
        </div>
        <div className="columns even">
          <textarea
            rows={7}
            maxLength={7000}
            value={input}
            placeholder="Введите слово или текст"
            onChange={(e) => {
              change(() => (s.translation = e.target.value))
              set([])
            }}
            onKeyDown={(e) => {
              if (e.ctrlKey && e.key === 'Enter') translateNow()
            }}
          />
          <div className="inset translation">
            {!res.length ? (
              <small>Здесь появится перевод</small>
            ) : (
              res.map((r, i) => (
                <div key={i}>
                  {r.full ? (
                    <>
                      <b>{r.full}</b>
                      <small>
                        {r.credit?.startsWith('#') ? 'Tatoeba · ' : ''}
                        {r.credit}
                      </small>
                      {r.reason && <p>{r.reason}</p>}
                      {r.options.map((x) => (
                        <p key={x}>
                          {x} <Play text={x} />
                        </p>
                      ))}
                    </>
                  ) : (
                    <>
                      <small>
                        {r.fragments.length > 1 ? 'Дословно · без согласования форм' : 'Словарный перевод'}
                      </small>
                      <p>
                        {r.fragments
                          .map((x) => x.b || x.a)
                          .join(' ')
                          .replace(/ ([.,?!])/g, '$1')}
                      </p>
                    </>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
        <div className="row">
          <Button disabled={!input.trim()} onClick={translateNow}>
            Перевести <ArrowRight size={17} />
          </Button>
          <Button
            kind="ghost"
            onClick={() => {
              change(() => (s.translation = ''))
              set([])
            }}
          >
            Очистить
          </Button>
          {!rev && input && <Play text={input} />}
        </div>
        {!res.length && (
          <div className="row">
            <small>Попробуйте</small>
            {(rev
              ? ['Привет, как дела?', 'Я учу английский.', 'яблоко']
              : ['How are you?', 'I am learning English.', 'She reads books every day.', 'look forward to']
            ).map((t) => (
              <button className="chip" key={t} onClick={() => change(() => (s.translation = t))}>
                {t}
              </button>
            ))}
          </div>
        )}
      </div>
      {res.length > 0 && (
        <div className="panel pad section">
          <h2>Разбор по словам</h2>
          {res.map((row, i) => (
            <details key={i} open={res.length === 1}>
              <summary>{row.line}</summary>
              {row.fragments
                .filter((f) => /[a-zа-яё]/i.test(f.a))
                .map(({ a, b }, j) => {
                  const w = rev ? b.split(',')[0] : a
                  return (
                    <div className="line" key={j}>
                      <div className="grow">
                        <b>{a}</b>
                        <small>{b || 'Не найдено'}</small>
                      </div>
                      {w && b && (
                        <>
                          <Play text={w} />
                          <AddButton
                            word={w}
                            translation={rev ? a : b}
                            ctx={rev ? '' : row.line}
                            source="translate"
                          />
                        </>
                      )}
                    </div>
                  )
                })}
            </details>
          ))}
          {analysis && analysis.issues.length > 0 && (
            <div className="inset">
              <h3>Проверьте исходную фразу</h3>
              <p>{analysis.output}</p>
              {analysis.issues.map((t) => (
                <small key={t}>{t}</small>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  )
}
const tags = ['Все', 'Новые', 'Изучаю', 'Сложные', 'Забытые', 'Знаю', 'Повторить']
function status(c: Card) {
  return known(c)
    ? 'Знаю'
    : c.miss && c.streak === 0
      ? 'Забытые'
      : c.miss >= 2
        ? 'Сложные'
        : c.updated === c.created
          ? 'Новые'
          : 'Изучаю'
}
function Editor({ card, close }: any) {
  const [c, set] = useState<Card>(card || newCard('', ''))
  const field = (k: keyof Card, title: string) => (
    <label>
      {title}
      <input value={c[k]} onChange={(e) => set({ ...c, [k]: e.target.value })} />
    </label>
  )
  return (
    <Modal title={card ? 'Изменить слово' : 'Новое слово'} close={close}>
      {field('word', 'Слово или выражение')}
      {field('ru', 'Перевод')}
      {field('ipa', 'Транскрипция')}
      {field('example', 'Пример или контекст')}
      {field('tr', 'Перевод примера')}
      <label>
        Коллекция
        <input
          list="collections"
          value={c.category}
          onChange={(e) => set({ ...c, category: e.target.value })}
        />
      </label>
      <datalist id="collections">
        {[
          ...new Set([
            'Фразовые глаголы',
            'Идиомы',
            'Деловой английский',
            'Академическая лексика',
            ...s.words.map((w) => w.category),
          ]),
        ]
          .filter(Boolean)
          .map((t) => (
            <option key={t}>{t}</option>
          ))}
      </datalist>
      <div className="row">
        <Button
          disabled={!c.word.trim() || !c.ru.trim()}
          onClick={() => {
            const dupe = findCard(c.word.trim())
            if (dupe && dupe !== card) {
              toast('Уже есть в словаре')
              return
            }
            if (card) change(() => Object.assign(card, c, { word: c.word.trim(), ru: c.ru.trim() }))
            else add(c)
            close()
          }}
        >
          Сохранить
        </Button>
        {card && (
          <Button
            kind="ghost danger"
            icon={Trash2}
            onClick={() => {
              if (confirm('Удалить слово и его расписание?')) {
                change(() => (s.words = s.words.filter((w) => w !== card)))
                close()
              }
            }}
          >
            Удалить
          </Button>
        )}
      </div>
    </Modal>
  )
}
const fields = ['word', 'ru', 'ipa', 'example', 'tr', 'category', 'level'] as const
const escapeCSV = (s: string) => '"' + s.replace(/^([=+@\-\t])/, "'$1").replaceAll('"', '""') + '"'
function exportCSV() {
  download(
    'My-vocabulary.csv',
    '\ufeff' +
      fields.join(';') +
      '\r\n' +
      s.words.map((w) => fields.map((k) => escapeCSV(w[k])).join(';')).join('\r\n'),
    'text/csv;charset=utf-8',
  )
}
export function parseCSV(raw: string) {
  const t =
      raw
        .replace(/^\ufeff/, '')
        .replace(/\r\n/g, '\n')
        .trim() + '\n',
    sep = t.split('\n')[0].includes(';') ? ';' : ','
  const rows: string[][] = []
  let row: string[] = [],
    v = '',
    quoted = false
  for (let i = 0; i < t.length; i++) {
    let c = t[i]
    if (c === '"') {
      if (quoted && t[i + 1] === '"') {
        v += '"'
        i++
      } else quoted = !quoted
    } else if (!quoted && (c === sep || c === '\n')) {
      row.push(v.trim())
      v = ''
      if (c === '\n') {
        rows.push(row)
        row = []
      }
    } else v += c
  }
  if (quoted) throw Error()
  if (/^(word|english|слово|en)$/i.test(rows[0]?.[0])) rows.shift()
  return rows
    .filter((r) => r[0] && r[1])
    .map(([a, b, ipa = '', example = '', tr = '', category = '', level = '']) =>
      newCard(a, b, { ipa, example, tr, category, level }),
    )
}
export function Words() {
  const [q, set] = useState(''),
    [tag, filter] = useState('Все'),
    [edit, show] = useState<any>(false),
    [category, choose] = useState(''),
    [max, limit] = useState(60)
  const list = s.words.filter(
    (c) =>
      (!category || c.category === category) &&
      (!q || norm(c.word + ' ' + c.ru).includes(norm(q))) &&
      (tag === 'Все' ||
        status(c) === tag ||
        (tag === 'Повторить' && c.due <= Date.now()) ||
        (tag === 'Сложные' && c.miss > 0 && !known(c))),
  )
  const n = due().length
  async function importCSV(f: File) {
    try {
      const cs = parseCSV(await f.text()),
        seen = new Set(s.words.map((c) => norm(c.word))),
        fresh = cs.filter((c) => {
          const key = norm(c.word)
          if (seen.has(key)) return false
          seen.add(key)
          return true
        })
      if (!fresh.length) {
        toast('Нет новых слов. Проверьте столбцы word и ru.')
        return
      }
      if (confirm('Добавить ' + fresh.length + ' слов? Существующие карточки сохранятся.'))
        change(() => {
          s.words = fresh.concat(s.words)
          log('Импорт', 'Добавлено слов — ' + fresh.length, 'words')
        })
    } catch {
      toast('Не удалось прочитать CSV')
    }
  }
  return (
    <>
      <Header title="Мои слова" sub={s.words.length + ' в коллекции · ' + n + ' к повторению'}>
        <div className="row">
          <Button kind="outline" icon={Plus} onClick={() => show(null)}>
            Слово
          </Button>
          {!!s.words.length && (
            <Button href="review" icon={Layers}>
              Тренировка
            </Button>
          )}
        </div>
      </Header>
      <div className="panel pad stack">
        <div className="row">
          <SearchBox value={q} set={set} placeholder="Поиск по личному словарю" />
          <select aria-label="Коллекция" value={category} onChange={(e) => choose(e.target.value)}>
            <option value="">Все коллекции</option>
            {[...new Set(s.words.map((w) => w.category))].filter(Boolean).map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
        <Filter value={tag} set={filter} options={tags} />
        {!s.words.length ? (
          <>
            <Empty>Добавьте первое слово из подборки или нажмите на него в статье.</Empty>
            {spotlight.slice(0, 4).map(([w, r]) => (
              <div className="line" key={w}>
                <div className="grow">
                  <b>{w}</b>
                  <small>{r}</small>
                </div>
                <Play text={w} />
                <AddButton word={w} />
              </div>
            ))}
          </>
        ) : !list.length ? (
          <Empty>По заданным условиям ничего нет.</Empty>
        ) : (
          <div>
            {list.slice(0, max).map((c) => (
              <details key={c.word}>
                <summary>
                  {c.word} · {c.ru}{' '}
                  <small>
                    {status(c)} {c.category && ' · ' + c.category}
                  </small>
                </summary>
                <p>
                  {c.ipa} {c.example}
                </p>
                <small>{c.tr}</small>
                <small>
                  Добавлено {date(c.created)} · Повторение {date(c.due)} · {c.level}
                </small>
                <div className="row">
                  <Play text={c.word} />
                  <Button kind="ghost" onClick={() => show(c)}>
                    Изменить
                  </Button>
                  {c.source && (
                    <Button kind="ghost" href={c.source}>
                      Источник
                    </Button>
                  )}
                  <Button
                    kind="ghost"
                    onClick={() => writeTask('Write two sentences using “' + c.word + '”.', c.word)}
                  >
                    В письмо
                  </Button>
                </div>
              </details>
            ))}
            {max < list.length && <Button onClick={() => limit(max + 60)}>Показать ещё</Button>}
          </div>
        )}
        <div className="row">
          <label className="btn outline">
            <FileUp size={17} />
            Импорт CSV
            <input
              type="file"
              hidden
              accept=".csv,text/csv"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) importCSV(f)
                e.target.value = ''
              }}
            />
          </label>
          <Button kind="ghost" icon={Download} disabled={!s.words.length} onClick={exportCSV}>
            Экспорт CSV
          </Button>
        </div>
        <small>
          UTF-8 · разделитель — запятая или точка с запятой · столбцы word, ru, ipa, example, tr, category,
          level. Достаточно первых двух.
        </small>
      </div>
      {edit !== false && <Editor card={edit} close={() => show(false)} />}
    </>
  )
}
export function Review() {
  const [mode, set] = useState('EN → RU'),
    [queue, update] = useState(() => due().map((x) => x.word)),
    [flip, reveal] = useState(false),
    [ans, input] = useState('')
  const c = findCard(queue[0] || '')
  const opts = useMemo(
    () =>
      c
        ? shuffle([
            c.word,
            ...shuffle(
              [...new Set([...s.words.map((x) => x.word), ...spotlight.map((x) => x[0])])].filter(
                (w) => w !== c.word,
              ),
            ).slice(0, 3),
          ])
        : [],
    [c],
  )
  const feature = c && rec(c.word),
    sample = c?.example || (c ? example(c.word)[0] : '') || ''
  function review(r: number) {
    if (!c) return
    change(() => {
      Object.assign(c, rate(c, r))
      log('Карточка', c.word, 'words', { score: [0, 40, 80, 100][r] })
    })
    update(queue.slice(1))
    reveal(false)
    input('')
  }
  const gap = mode === 'Пропуск',
    audio = mode === 'На слух',
    choose = mode === 'Выбор',
    write = gap || mode === 'Диктант' || audio
  const start = c && sample?.toLowerCase().indexOf(c.word.toLowerCase())
  return (
    <div className="narrow stack">
      <Back href="words" text="Мои слова" />
      <Header title="Тренировка" sub={'Осталось карточек — ' + queue.length} />
      <Filter
        value={mode}
        set={(m) => {
          set(m)
          reveal(false)
          input('')
        }}
        options={['EN → RU', 'RU → EN', 'Пропуск', 'Выбор', 'На слух', 'Диктант']}
      />
      {!c ? (
        <div className="panel pad stack">
          <h2>На сейчас всё</h2>
          <p>
            Ближайшее повторение —{' '}
            {s.words.length
              ? new Date(Math.min(...s.words.map((x) => x.due))).toLocaleString('ru-RU')
              : 'пока нет слов'}
            .
          </p>
          <Button href="words">К коллекции</Button>
          {!!s.words.length && (
            <Button kind="outline" onClick={() => update(s.words.map((w) => w.word))}>
              Повторить все вне очереди
            </Button>
          )}
        </div>
      ) : (
        <div className="panel pad stack flash">
          <small>{c.category || 'Моя коллекция'}</small>
          {flip ? (
            <>
              <h1>
                {c.word} <Play text={c.word} />
              </h1>
              <h3>
                {c.ipa} {c.ru}
              </h3>
              {ans && <p>{norm(ans) === norm(c.word) ? 'Верно!' : 'Ваш ответ — ' + ans}</p>}
              <p>{sample}</p>
              <small>{c.tr}</small>
              {feature && (
                <div className="inset">
                  {feature[4]} · {feature[5]}
                  <p>{feature[7]}</p>
                </div>
              )}
              <div className="ratings">
                {['Снова', 'Трудно', 'Хорошо', 'Легко'].map((t, i) => (
                  <button key={i} onClick={() => review(i)}>
                    {t}
                    <small>{i ? rate(c, i).days + ' дн.' : '10 мин'}</small>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              {audio || mode === 'Диктант' ? (
                <Button icon={Volume2} onClick={() => say(c.word)}>
                  Прослушать
                </Button>
              ) : gap && start != null && start >= 0 ? (
                <h2>{sample.slice(0, start) + ' ____ ' + sample.slice(start + c.word.length)}</h2>
              ) : (
                <h1>{mode === 'EN → RU' ? c.word : c.ru}</h1>
              )}
              {choose || audio ? (
                opts.map((t) => (
                  <button
                    className="answer"
                    key={t}
                    onClick={() => {
                      input(t)
                      reveal(true)
                    }}
                  >
                    {t}
                  </button>
                ))
              ) : (
                <>
                  {write && (
                    <input
                      placeholder="Напишите слово по-английски"
                      value={ans}
                      onChange={(e) => input(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && reveal(true)}
                    />
                  )}
                  <Button onClick={() => reveal(true)}>Показать ответ</Button>
                </>
              )}
            </>
          )}
        </div>
      )}
      <small>
        Оценивайте, как легко вы вспомнили ответ. Три успешных повторения подряд переводят слово в категорию
        «Знаю».
      </small>
    </div>
  )
}
