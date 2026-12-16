import React, { useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  ChartNoAxesCombined,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Compass,
  Flag,
  GraduationCap,
  Headphones,
  Layers,
  Mic,
  PenLine,
  Plus,
  Quote,
  RefreshCw,
  Target,
  Volume2,
  Bookmark,
  History,
  ChevronUp,
  Lightbulb,
  BookA,
} from 'lucide-react'
import { s, change, level, due, known, pool, lookup, allStories, percent, date, findCard } from './store'
import { audio, grammar } from './lessons'
import { levels, stories } from './reading'
import { en, spotlight } from './lexicon'
import { startQuiz, buildTest } from './practice'
import {
  Button,
  IconBtn,
  Play,
  Fav,
  Header,
  Line,
  AddButton,
  photo,
  Tiles,
  Empty,
  Filter,
  Interactive,
  badge,
} from './ui'
export const placement = () => startQuiz('Определение уровня', buildTest('', 24, true), '', true)
const keyFor = (p: string, arr: any[]) =>
  arr.find((a) => a.level === level() && !s.done.includes(p + '/' + a.id)) ||
  arr.find((a) => !s.done.includes(p + '/' + a.id)) ||
  pool(arr)
function tasks() {
  const g = keyFor('grammar', grammar),
    a = keyFor('listen', audio),
    story = keyFor('read', stories),
    n = due().length
  const tasks = [
    {
      icon: Layers,
      title: n ? 'Повторить слова' : 'Карточки слов',
      sub: n ? n + ' к повторению' : 'Добавьте слова в свою коллекцию',
      to: n ? 'review' : 'words',
      color: 'blue',
      time: 5,
    },
    {
      icon: GraduationCap,
      title: g.title,
      sub: 'Грамматика · ' + g.level,
      to: 'grammar/' + g.id,
      color: 'violet',
      time: 5,
    },
    {
      icon: Headphones,
      title: a.title,
      sub: 'Аудирование · ' + a.level,
      to: 'listen/' + a.id,
      color: 'teal',
      time: 5,
    },
    {
      icon: BookOpen,
      title: story.title,
      sub: 'Чтение · ' + story.level,
      to: 'read/' + story.id,
      color: 'amber',
      time: 10,
    },
    {
      icon: Mic,
      title: 'Разговор по сценарию',
      sub: 'Устная практика',
      to: 'speak',
      color: 'blue',
      time: 5,
    },
    {
      icon: PenLine,
      title: 'Написать короткий текст',
      sub: 'Письмо',
      to: 'write',
      color: 'violet',
      time: 15,
    },
    { icon: Target, title: 'Смешанный тест', sub: 'Самопроверка', to: 'tests', color: 'teal', time: 15 },
  ]
  const history = s.history.filter((x) => x.type === 'Навык')
  const order = (x: any) => {
    let scores = history.filter((h) => h.title === x.sub.split(' · ')[0]).slice(0, 4)
    return x.to === 'review'
      ? -1
      : scores.length
        ? scores.reduce((a, b) => a + b.score!, 0) / scores.length
        : 75
  }
  return tasks.sort((x, y) => order(x) - order(y))
}
function Stats() {
  const cnt = (p: string) => s.done.filter((x) => x.startsWith(p + '/')).length
  return (
    <div className="panel pad">
      <div className="split">
        <h2>Мой прогресс</h2>
        <a href="#progress" className="link">
          <ArrowUpRight size={20} />
        </a>
      </div>
      <div className="statsmall">
        {[
          [s.words.length, 'Всего слов'],
          [s.words.filter(known).length, 'Знаю'],
          [due().length, 'Повторить'],
        ].map(([n, t]) => (
          <div key={t}>
            <strong>{n}</strong>
            <small>{t}</small>
          </div>
        ))}
      </div>
      {(
        [
          ['Грамматика', cnt('grammar'), grammar.length],
          ['Чтение', cnt('read'), allStories().length],
          ['Аудирование', cnt('listen'), audio.length],
        ] as [string, number, number][]
      ).map(([name, n, total]) => (
        <div key={name} className="meter">
          <div className="split">
            <span>{name}</span>
            <small>
              {n} / {total}
            </small>
          </div>
          <progress value={n} max={total} />
        </div>
      ))}
    </div>
  )
}
export function Home() {
  let d = new Date(),
    h = d.getHours(),
    g = h < 5 ? 'Доброй ночи' : h < 12 ? 'Доброе утро' : h < 18 ? 'Добрый день' : 'Добрый вечер'
  const [slide, move] = useState(0),
    [wi, setWi] = useState(0)
  const pending = s.last.startsWith('read/') && !s.done.includes(s.last) ? lookup(s.last) : null
  const first = pending || keyFor('read', stories)
  const deck = [first, ...stories.filter((a) => a.id !== first.id)],
    a = deck[slide % deck.length],
    ref = 'read/' + a.id
  const today = Math.floor(
    (Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 11, 16)) / 86400000,
  )
  const [word, ru, eg, translation, , , l] =
    spotlight[(((today + wi) % spotlight.length) + spotlight.length) % spotlight.length]
  const theTasks = tasks(),
    list = theTasks.slice(
      0,
      [5, 10, 15, 30, 60].indexOf(s.minutes) === 4 ? 7 : s.minutes === 30 ? 5 : s.minutes / 5,
    )
  const next =
    s.last && s.last !== ref && !s.done.includes(s.last)
      ? lookup(s.last)?.title ||
        { quiz: s.quiz?.title, write: 'Письменная работа', speak: 'Разговорная практика' }[s.last]
      : ''
  return (
    <>
      <Header title={g + (s.name ? ', ' + s.name : '') + '!'} sub="Что будем изучать сегодня?">
        <div className="date">
          <CalendarDays size={17} />
          {d.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' })}
        </div>
      </Header>
      {next && (
        <a href={'#' + s.last} className="resume split">
          <span>
            Продолжить · <b>{next}</b>
          </span>
          <ArrowRight size={17} />
        </a>
      )}
      <div className="dashboard">
        <section
          className="hero"
          style={{
            backgroundImage:
              'linear-gradient(90deg,rgba(8,24,44,.81),rgba(8,28,47,.42) 56%,rgba(9,24,40,.08)),linear-gradient(0deg,rgba(8,24,44,.27),transparent 65%),url(' +
              photo(a.img) +
              ')',
          }}
        >
          <div className="split">
            <span className="eyebrow">
              <BookOpen size={17} /> {pending === a ? 'Продолжить чтение' : 'Чтение дня'}
            </span>
            <Fav item={ref} />
          </div>
          <div>
            <h2>{a.title}</h2>
            <div className="row meta">
              <b>{a.level}</b>
              <span>{a.category}</span>·<Clock3 size={15} />
              {Math.ceil(a.body.split(/\s+/).length / 90)} мин
            </div>
          </div>
          <div className="split">
            <Button kind="white" href={ref}>
              {pending === a ? 'Продолжить' : 'Читать статью'} <ArrowRight size={17} />
            </Button>
            <div className="row slides">
              <IconBtn
                icon={ChevronLeft}
                title="Предыдущая статья"
                onClick={() => move((slide + deck.length - 1) % deck.length)}
              />
              <IconBtn
                icon={ChevronRight}
                title="Следующая статья"
                onClick={() => move((slide + 1) % deck.length)}
              />
            </div>
          </div>
        </section>
        <section className="panel pad stack daily">
          <div className="split">
            <span className="eyebrow">
              <BookA size={18} />
              Слово дня
            </span>
            <IconBtn icon={RefreshCw} title="Другое слово" onClick={() => setWi(wi + 1)} />
          </div>
          <div>
            <div className="row">
              <a className="lex" href={'#dict/' + word}>
                {word}
              </a>
              <Play text={word} />
            </div>
            <div className="row">
              <span className="ipa">{en[word]?.[s.voice === 'rp' ? 1 : 2] || en[word]?.[1]}</span>
              {badge(l)}
            </div>
            <p className="ru">{ru}</p>
          </div>
          <div className="example" title={translation}>
            {eg}
          </div>
          <AddButton word={word} translation={ru} l={l} />
        </section>
        <section className="panel pad practice">
          <div className="split">
            <h2>Практика на сегодня</h2>
            <label className="duration">
              <Clock3 size={16} />
              <select
                aria-label="Длительность занятия"
                value={s.minutes}
                onChange={(e) => change(() => (s.minutes = Number(e.target.value)))}
              >
                {[5, 10, 15, 30, 60].map((t) => (
                  <option key={t} value={t}>
                    {t} мин
                  </option>
                ))}
              </select>
              <ChevronDown size={14} />
            </label>
          </div>
          {list.map((t) => (
            <Line key={t.to} {...t}>
              <small>{t.time} мин</small>
              <span className="round">
                <ChevronRight size={17} />
              </span>
            </Line>
          ))}
          <a className="link seeAll" href="#guide">
            Все рекомендации <ArrowRight size={16} />
          </a>
        </section>
        <div className="stack">
          <Stats />
          {!s.level && (
            <Button kind="soft wide" icon={Target} onClick={placement}>
              Определить уровень <ArrowRight size={16} />
            </Button>
          )}
        </div>
      </div>
      <div className="split section">
        <h2>Ещё для чтения</h2>
        <a href="#read" className="link">
          Все статьи <ArrowRight size={16} />
        </a>
      </div>
      <Tiles list={stories.filter((x) => x !== a).slice(0, 3)} />
    </>
  )
}
export function Guide() {
  const [q, set] = useState(''),
    history = s.history.filter((a) => a.type === 'Навык').slice(0, 20)
  const weak = history.filter((x) => x.score! < 75)
  const hard = s.words
    .filter((x) => x.miss > 0 && !known(x))
    .sort((a, b) => b.miss - a.miss)
    .slice(0, 5)
  const wrong = s.history.filter((a) => a.type === 'Тест' && a.score! < 80).slice(0, 3)
  return (
    <>
      <Header title="Рекомендации" sub="План меняется с учётом уровня, повторений и последних тестов." />
      <div className="columns">
        <div className="panel pad">
          <h2>Чем заняться</h2>
          {tasks().map((t) => (
            <Line key={t.to} {...t} />
          ))}
        </div>
        <div className="stack">
          <div className="panel pad stack">
            <h2>На что обратить внимание</h2>
            {!s.level && (
              <Button onClick={placement} icon={Target}>
                Определить уровень
              </Button>
            )}
            {weak.length ? (
              <p>
                В последних тестах было меньше 75% по направлениям «
                {[...new Set(weak.map((a) => a.title))].join('», «')}». Повторите ошибки и пройдите короткий
                тест.
              </p>
            ) : (
              <p>
                Для уровня {level()} начните с короткого рассказа. Сохраните пять незнакомых слов и
                попробуйте использовать их в пересказе.
              </p>
            )}
            {hard.length > 0 && (
              <p>
                Чаще забываются слова <b>{hard.map((x) => x.word).join(', ')}</b>. Повторите их по
                предложению.
              </p>
            )}
            {wrong.map((a) => (
              <details key={a.id}>
                <summary>
                  {a.title} · {a.score}%
                </summary>
                <p className="pre">
                  {a.detail
                    ?.split('\n\n')
                    .filter((t) => t.startsWith('✗'))
                    .join('\n\n')}
                </p>
              </details>
            ))}
          </div>
          <div className="panel pad">
            <h2>Справочник правил</h2>
            <p>Введите тему или конструкцию на русском или английском.</p>
            <input
              value={q}
              placeholder="Например, Present Perfect"
              onChange={(e) => set(e.target.value)}
            />
            {q &&
              grammar
                .filter((x) =>
                  (x.title + ' ' + x.formula + ' ' + x.en + ' ' + x.ru)
                    .toLowerCase()
                    .includes(q.toLowerCase()),
                )
                .map((x) => <Line key={x.id} title={x.title} to={'grammar/' + x.id} />)}
            {q && (
              <Button href={'dict/' + encodeURIComponent(q)} kind="ghost">
                Поискать в словаре
              </Button>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
