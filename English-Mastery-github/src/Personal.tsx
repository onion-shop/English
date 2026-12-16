import React, { useState } from 'react'
import {
  BookOpen,
  Bookmark,
  GraduationCap,
  History,
  Headphones,
  ArrowUpRight,
  Download,
  Upload,
  ChevronRight,
  Sun,
  Moon,
  Target,
  Volume2,
  Layers,
} from 'lucide-react'
import {
  s,
  change,
  level,
  log,
  due,
  known,
  date,
  percent,
  allStories,
  lookup,
  backup,
  restore,
  toast,
} from './store'
import { levels } from './reading'
import { grammar, audio } from './lessons'
import { kinds } from './practice'
import { en, ru, names, pairs } from './lexicon'
import {
  Button,
  Header,
  Line,
  Interactive,
  Play,
  Fav,
  Back,
  Filter,
  LevelChoice,
  Modal,
  SearchBox,
  Tiles,
  Empty,
  photo,
  badge,
} from './ui'
import { placement } from './Home'
const books = [
  [
    '55',
    'The Wonderful Wizard of Oz',
    'L. Frank Baum',
    'A2',
    'Сказка',
    '39',
    'Дороти идёт по дороге из жёлтого кирпича. Повторяющиеся реплики помогают следить за сюжетом.',
    13,
  ],
  [
    '113',
    'The Secret Garden',
    'Frances Hodgson Burnett',
    'B1',
    'Роман',
    '80',
    'Мэри открывает запертый сад. Полезно для описания природы, встречается диалект.',
    5,
  ],
  [
    '11',
    'Alice’s Adventures in Wonderland',
    'Lewis Carroll',
    'B2',
    'Сказка',
    '27',
    'Алиса осваивает правила странного мира. Обращайте внимание на каламбуры и двусмысленность.',
    12,
  ],
  [
    '1661',
    'The Adventures of Sherlock Holmes',
    'Arthur Conan Doyle',
    'B2',
    'Детектив',
    '107',
    'Рассказы о лондонском сыщике. После каждой улики попробуйте предсказать развязку. Встречается устаревшая лексика.',
    8,
  ],
  [
    '35',
    'The Time Machine',
    'H. G. Wells',
    'C1',
    'Фантастика',
    '33',
    'Далёкое будущее глазами путешественника. Практика отвлечённых понятий и сложных описаний.',
    10,
  ],
  [
    '848',
    'The Black Arrow',
    'Robert Louis Stevenson',
    'C1',
    'История',
    '81',
    'Герой оказывается между двумя сторонами конфликта. Сложность создают архаизмы и исторические реалии.',
    7,
  ],
  [
    '1342',
    'Pride and Prejudice',
    'Jane Austen',
    'C2',
    'Классика',
    '122',
    'Отношения семьи Беннет. Ирония и недосказанность помогают учиться распознавать подтекст.',
    15,
  ],
] as const
const resources = [
  ['BBC Learning English', 'Уроки и подкасты', 'https://www.bbc.co.uk/learningenglish/'],
  ['VOA Learning English', 'Новости и аудио', 'https://learningenglish.voanews.com/'],
  ['Oxford Learner’s Dictionaries', 'Словарь', 'https://www.oxfordlearnersdictionaries.com/'],
  ['TED Talks', 'Видеовыступления', 'https://www.ted.com/talks'],
  ['Project Gutenberg', 'Электронные книги', 'https://www.gutenberg.org/'],
]
export function Library({ tab }: any) {
  const [view, set] = useState(tab === 'favs' ? 'Избранное' : 'Книги')
  return (
    <>
      <Header title="Библиотека" sub="Сохранённые материалы, книги и дополнительные ресурсы." />
      <div className="controls">
        <Filter value={view} set={set} options={['Книги', 'Избранное', 'Тексты', 'Ресурсы']} />
      </div>
      {view === 'Книги' && (
        <>
          <p>
            Ближе к вашему уровню — в начале списка. Для A1 лучше начать с короткого рассказа. Уровень и
            объём книг ориентировочные. Для перехода на Project Gutenberg нужен интернет.
          </p>
          <div className="bookGrid">
            {[...books]
              .sort(
                (a, b) =>
                  Math.abs(levels.indexOf(a[3]) - levels.indexOf(level())) -
                  Math.abs(levels.indexOf(b[3]) - levels.indexOf(level())),
              )
              .map(([id, t, author, l, genre, n, why, img]) => (
                <div key={id} className="panel pad book">
                  <div
                    className="cover"
                    style={{
                      backgroundImage: 'linear-gradient(#0b20337a,#091424bb),url(' + photo(img) + ')',
                    }}
                  >
                    {t}
                    <small>{author}</small>
                  </div>
                  <div className="stack">
                    <div className="row">
                      {badge(l)}
                      <small>
                        {genre} · ≈ {n} тыс. слов
                      </small>
                    </div>
                    <p>{why}</p>
                    <a
                      className="link"
                      href={'https://www.gutenberg.org/ebooks/' + id}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Читать <ArrowUpRight size={17} />
                    </a>
                  </div>
                </div>
              ))}
          </div>
        </>
      )}
      {view === 'Избранное' && (
        <div className="panel pad">
          {s.favs.length ? (
            s.favs.map((x) => {
              const a = lookup(x)
              return (
                <div className="row noWrap" key={x}>
                  <Line
                    title={a?.title || decodeURIComponent(x.split('/')[1] || x)}
                    sub={a?.level || 'Словарь'}
                    to={x}
                  />
                  <Fav item={x} />
                </div>
              )
            })
          ) : (
            <Empty>Нажмите на значок закладки в статье, уроке или словаре.</Empty>
          )}
        </div>
      )}
      {view === 'Тексты' && <Tiles list={allStories()} />}
      {view === 'Ресурсы' && (
        <div className="panel pad">
          {resources.map(([title, sub, url]) => (
            <a href={url} key={url} target="_blank" rel="noreferrer" className="line">
              <div className="grow">
                <b>{title}</b>
                <small>{sub}</small>
              </div>
              <ArrowUpRight size={18} />
            </a>
          ))}
        </div>
      )}
    </>
  )
}
const span = ['Неделя', 'Месяц', 'Всё время']
export function Progress() {
  const [when, set] = useState(span[0]),
    [kind, choose] = useState('Активность'),
    [max, show] = useState(25)
  const now = Date.now(),
    start = new Date()
  start.setHours(0, 0, 0, 0)
  const from = when === span[2] ? 0 : start.getTime() - (when === span[0] ? 6 : 29) * 86400000
  const list = s.history.filter((x) => x.time >= from && x.type !== 'Навык'),
    tests = list.filter((x) => x.type === 'Тест'),
    avg = tests.length ? Math.round(tests.reduce((a, b) => a + b.score!, 0) / tests.length) + '%' : '—'
  const count = (ref: string) => s.done.filter((x) => x.startsWith(ref + '/')).length
  const entries = [
    ['Слов в коллекции', s.words.length],
    ['Уверенно знаю', s.words.filter(known).length],
    ['Повторить', due().length],
    ['Прочитано', count('read')],
    ['Тем освоено', count('grammar')],
    ['Аудиоуроков', count('listen')],
  ]
  const series =
    kind === 'Слова'
      ? s.words.filter((w) => w.created >= from).map((w) => ({ time: w.created, score: 1 }))
      : kind === 'Тесты'
        ? tests
        : kind === 'Чтение'
          ? list.filter((a) => a.type === 'Прочитано')
          : kind === 'Грамматика'
            ? tests.filter((a) => a.to.startsWith('grammar/'))
            : list
  const lower = from || Math.min(start.getTime(), ...series.map((a) => a.time))
  const n =
      when === span[0]
        ? 7
        : when === span[1]
          ? 10
          : Math.min(12, 1 + Math.ceil((start.getTime() - lower) / 86400000)),
    step = (start.getTime() + 86400000 - lower) / n
  const bars = Array.from({ length: n }, (_, i) => {
    const a = lower + i * step,
      b = a + step,
      rows = series.filter((x) => x.time >= a && x.time < b)
    return {
      t: new Date(a).toLocaleDateString('ru-RU', { day: 'numeric', month: 'numeric' }),
      val:
        kind === 'Тесты' && rows.length
          ? Math.round(rows.reduce((p, x) => p + x.score!, 0) / rows.length)
          : rows.length,
    }
  })
  const high = Math.max(1, ...bars.map((a) => a.val))
  return (
    <>
      <Header title="Мой прогресс" sub={'Текущий уровень · ' + (s.level || 'ещё не определён')}>
        <Button kind="soft" onClick={placement}>
          Проверить уровень
        </Button>
      </Header>
      <div className="statGrid">
        {entries.map(([t, n]) => (
          <div className="panel pad" key={t}>
            <strong>{n}</strong>
            <small>{t}</small>
          </div>
        ))}
      </div>
      <div className="section split">
        <h2>За период</h2>
        <Filter options={span} value={when} set={set} />
      </div>
      <div className="columns">
        <div className="panel pad stack">
          <select value={kind} aria-label="График" onChange={(e) => choose(e.target.value)}>
            {['Активность', 'Слова', 'Грамматика', 'Чтение', 'Тесты'].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
          <div className="bars">
            {bars.map(({ t, val }, i) => (
              <div key={i} title={t + ' · ' + val}>
                <b>{val}</b>
                <i style={{ height: Math.max(2, (val / high) * 107) }} />
                <small>{t}</small>
              </div>
            ))}
          </div>
          <small>
            {kind === 'Тесты'
              ? 'Средняя точность в процентах'
              : kind === 'Слова'
                ? 'Добавлено слов'
                : kind === 'Грамматика'
                  ? 'Пройдено тестов по грамматике'
                  : kind === 'Чтение'
                    ? 'Прочитано текстов'
                    : 'Действия в приложении'}{' '}
            · с {bars[0].t}
          </small>
        </div>
        <div className="panel pad stack">
          <h2>Результаты</h2>
          {[
            ['Средний балл', avg],
            ['Завершено тестов', tests.length],
            ['Ответов по карточкам', list.filter((x) => x.type === 'Карточка').length],
            ['Разговоров', list.filter((x) => x.type === 'Разговор').length],
            ['Письменных работ', list.filter((x) => x.type === 'Письмо').length],
          ].map(([t, n]) => (
            <div key={t} className="split">
              <span>{t}</span>
              <b>{n}</b>
            </div>
          ))}
          <small>
            Динамика уровня ·{' '}
            {list
              .filter((x) => x.level)
              .reverse()
              .map((x) => x.level)
              .join(' → ') || 'пока нет данных'}
          </small>
        </div>
      </div>
      <div className="panel pad section">
        <h2>История занятий</h2>
        {!list.length && <Empty>Здесь появятся результаты ваших занятий.</Empty>}
        {list.slice(0, max).map((a) => (
          <details key={a.id}>
            <summary>
              {a.type} · {a.title} {a.score != null && '· ' + a.score + '%'}
              <small>{date(a.time)}</small>
            </summary>
            <p className="pre">{a.detail}</p>
            <a className="link" href={'#' + a.to}>
              Открыть раздел
            </a>
          </details>
        ))}
        {max < list.length && <Button onClick={() => show(max + 25)}>Ранее</Button>}
      </div>
    </>
  )
}
export function Settings() {
  return (
    <>
      <Header title="Настройки" sub="Данные хранятся только в этом браузере." />
      <div className="columns even">
        <div className="stack">
          <section className="panel pad stack">
            <h2>Профиль</h2>
            <label>
              Как к вам обращаться
              <input
                value={s.name}
                maxLength={24}
                placeholder="Имя"
                onChange={(e) => change(() => (s.name = e.target.value))}
              />
            </label>
            <label>
              Уровень английского
              <select
                value={s.level}
                onChange={(e) =>
                  change(() => {
                    s.level = e.target.value as typeof s.level
                    if (s.level) log('Уровень', s.level, 'settings', { level: s.level })
                  })
                }
              >
                <option value="">Не определён</option>
                {levels.map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </label>
            <Button icon={Target} kind="soft" onClick={placement}>
              Пройти диагностику
            </Button>
          </section>
          <section className="panel pad stack">
            <h2>Внешний вид</h2>
            <label className="split">
              Тёмная тема
              <input type="checkbox" checked={s.dark} onChange={() => change(() => (s.dark = !s.dark))} />
            </label>
            <label className="split">
              Подсветка слов
              <input
                type="checkbox"
                checked={s.color}
                onChange={() => change(() => (s.color = !s.color))}
              />
            </label>
            <small>Зелёный — знаю, жёлтый — изучаю. Новые слова сохраняют цвет текста.</small>
            <label>
              Размер шрифта · {s.font}
              <input
                type="range"
                min="14"
                max="23"
                value={s.font}
                onChange={(e) => change(() => (s.font = +e.target.value))}
              />
            </label>
          </section>
        </div>
        <div className="stack">
          <section className="panel pad stack">
            <h2>Произношение</h2>
            <Filter
              options={['Британское', 'Американское']}
              value={s.voice === 'rp' ? 'Британское' : 'Американское'}
              set={(x) => change(() => (s.voice = x === 'Британское' ? 'rp' : 'us'))}
            />
            <label>
              Скорость речи · {s.speed}×
              <input
                type="range"
                min=".6"
                max="1.3"
                step=".1"
                value={s.speed}
                onChange={(e) => change(() => (s.speed = +e.target.value))}
              />
            </label>
            <div className="row">
              <Play text="The lake is quiet in the morning." />
              Послушать пример
            </div>
          </section>
          <section className="panel pad stack">
            <h2>Резервная копия</h2>
            <p>
              Скачайте копию перед очисткой браузера или переносом файла. В неё войдут настройки, словарь,
              история, тексты и черновики.
            </p>
            <Button icon={Download} onClick={backup}>
              Скачать JSON
            </Button>
            <label className="btn outline">
              <Upload size={17} />
              Восстановить из JSON
              <input
                hidden
                type="file"
                accept=".json,application/json"
                onChange={async (e) => {
                  const f = e.target.files?.[0]
                  e.target.value = ''
                  if (f) restore(await f.text())
                }}
              />
            </label>
          </section>
        </div>
      </div>
      <section className="panel pad section stack">
        <h2>English Mastery</h2>
        <small>Your Personal English Learning Environment</small>
        <p>Ctrl + K или / — поиск. H — главная, D — словарь, V — мои слова. Esc — закрыть окно.</p>
        <details>
          <summary>Источники и лицензии</summary>
          <p>
            FreeDict + WikDict 2026.12.07 · eng-rus и rus-eng. © 2002–2026 участники Wiktionary, © 2014–2026
            Karl Bartel. Адаптация, объединение значений и индексирование — CC BY-SA 4.0.{' '}
            <a className="link" href="https://freedict.org/downloads/" target="_blank" rel="noreferrer">
              FreeDict
            </a>
          </p>
          <p>
            {pairs.length.toLocaleString('ru-RU')} пар предложений · Tatoeba.org и ManyThings.org/anki, CC
            BY 2.0 FR. Авторство приведено рядом с примерами. Возможны ошибки.
          </p>
          <p>
            IPA Databases · open-dict-data/ipa-dict, dohliam, MIT. en_US — cmudict-ipa · en_UK — ipacards,
            GPL 3.0. Звук — meSpeak.js / eSpeak, GPL. Фотографии — Unsplash. Шрифты Inter и Manrope — OFL.
            Значки Lucide — ISC.
          </p>
        </details>
      </section>
    </>
  )
}
