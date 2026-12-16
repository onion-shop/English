import React, { useEffect, useState } from 'react'
import {
  ArrowRight,
  ArrowLeft,
  Check,
  ChevronRight,
  BookOpen,
  GraduationCap,
  Headphones,
  Plus,
  Play as PlayIcon,
  Square,
  Target,
  Volume2,
  ClipboardList,
  Mic,
  PenLine,
  RotateCcw,
} from 'lucide-react'
import { audio, grammar } from './lessons'
import { Story, stories, levels } from './reading'
import {
  s,
  change,
  level,
  allStories,
  log,
  complete,
  toast,
  id,
  percent,
  lookup,
  shuffle,
  toHash,
} from './store'
import { words, meaning, lemma, example } from './lexicon'
import {
  buildTest,
  correct,
  finish,
  gQuestions,
  kinds,
  listenQuestions,
  readQuestions,
  startQuiz,
  wordQuestions,
} from './practice'
import { say, stop } from './speech'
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
  photo,
  badge,
} from './ui'
import { placement } from './Home'
export function writeTask(task: string, w = '') {
  if (
    s.draft &&
    s.prompt !== task &&
    !confirm('Заменить текущий черновик? Весь сохранённый разбор останется в истории.')
  )
    return
  change(() => {
    if (s.prompt !== task) s.draft = ''
    s.prompt = task
    s.writingWord = w
    s.last = 'write'
  })
  toHash('write')
}
function Custom({ close }: any) {
  const [title, t] = useState(''),
    [body, b] = useState(''),
    [l, set] = useState(level())
  function save() {
    const a: Story = {
      id: id(),
      title: title.trim(),
      level: l,
      body: body.trim(),
      img: 13,
      category: 'Мои тексты',
      summary: '',
      ru: '',
      keys: [
        ...new Set(
          words(body)
            .map(lemma)
            .filter((w) => w.length >= 4 && meaning(w)),
        ),
      ].slice(0, 12),
      quiz: [],
      discuss: 'What surprised you? How would you explain the main idea to a friend?',
    }
    change(() => {
      s.custom.unshift(a)
      log('Текст', a.title, 'read/' + a.id)
    })
    close()
    toHash('read/' + a.id)
  }
  return (
    <Modal title="Добавить свой текст" close={close}>
      <input placeholder="Заголовок" value={title} onChange={(e) => t(e.target.value)} />
      <LevelChoice value={l} set={set} />
      <textarea
        rows={9}
        placeholder="Вставьте английский текст. Абзацы разделяйте пустой строкой."
        value={body}
        onChange={(e) => b(e.target.value)}
      />
      <small>{words(body).length} слов · Доступны интерактивное чтение и тренировка лексики.</small>
      <Button disabled={!title.trim() || !words(body).length} onClick={save}>
        Сохранить
      </Button>
    </Modal>
  )
}
export function Catalogue({ page }: any) {
  const [l, set] = useState('Все'),
    [q, setQ] = useState(''),
    [custom, show] = useState(false),
    [topic, choose] = useState('Все темы')
  const read = page === 'read',
    g = page === 'grammar'
  const list: any[] = read ? allStories() : g ? grammar : audio
  const filtered = list.filter(
    (a) =>
      (l === 'Все' || a.level === l) &&
      (topic === 'Все темы' || a.category === topic) &&
      [a.title, a.formula, a.category, a.body, a.ru]
        .join(' ')
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  )
  return (
    <>
      <Header
        title={read ? 'Чтение' : g ? 'Грамматика' : 'Аудирование'}
        sub={
          read
            ? 'Читайте в своём темпе. Нажмите на слово, чтобы узнать перевод.'
            : g
              ? 'Правила, примеры и практика от A1 до C2.'
              : 'Сначала послушайте без текста, затем откройте расшифровку.'
        }
      >
        {read && (
          <Button icon={Plus} onClick={() => show(true)}>
            Свой текст
          </Button>
        )}
      </Header>
      <div className="controls row">
        <SearchBox value={q} set={setQ} placeholder="Поиск по материалам" />
        {!g && (
          <select value={topic} aria-label="Тема" onChange={(e) => choose(e.target.value)}>
            {['Все темы', ...new Set(list.map((a) => a.category))].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        )}
        <Filter value={l} set={set} />
      </div>
      {!filtered.length ? (
        <Empty>Подходящих материалов нет. Измените фильтр или запрос.</Empty>
      ) : read ? (
        <Tiles list={filtered} />
      ) : (
        <div className="panel pad">
          {filtered.map((a) => (
            <div className="row noWrap" key={a.id}>
              <Line
                icon={g ? GraduationCap : Headphones}
                color={g ? 'violet' : 'teal'}
                to={page + '/' + a.id}
                title={a.title}
                sub={a.level + ' · ' + (a.formula || a.category)}
              >
                {s.done.includes(page + '/' + a.id) && <Check size={18} />}
              </Line>
              <Fav item={page + '/' + a.id} />
            </div>
          ))}
        </div>
      )}
      {custom && <Custom close={() => show(false)} />}
    </>
  )
}
function WordList({ keys, source, l }: any) {
  return (
    <div>
      {keys.map((w) => (
        <div className="line" key={w}>
          <div className="grow">
            <b>{w}</b>
            <small>{meaning(w)}</small>
          </div>
          <Play text={w} />
          <AddButton word={w} source={source} l={l} />
        </div>
      ))}
    </div>
  )
}
export function Reader({ a }: { a: Story }) {
  const ref = 'read/' + a.id,
    paras = a.body.split(/\n+/),
    [p, set] = useState(Math.min(s.reading[a.id] || 0, paras.length - 1))
  useEffect(() => {
    change(() => {
      s.last = ref
      if (!(a.id in s.reading)) {
        s.reading[a.id] = 0
        log('Открыто', a.title, ref)
      }
    })
    if (p > 0) document.getElementById('p' + p)?.scrollIntoView({ block: 'center' })
    let timer = 0
    const remember = () => {
      clearTimeout(timer)
      timer = window.setTimeout(() => {
        const y = window.innerHeight * 0.42
        const paragraphs = [...document.querySelectorAll('.paragraph')]
        const idx = paragraphs.findLastIndex((el) => el.getBoundingClientRect().top <= y)
        if (idx >= 0 && idx !== s.reading[a.id] && !s.done.includes(ref)) {
          set(idx)
          change(() => (s.reading[a.id] = idx))
        }
      }, 220)
    }
    window.addEventListener('scroll', remember, { passive: true })
    return () => {
      clearTimeout(timer)
      window.removeEventListener('scroll', remember)
    }
  }, [])
  return (
    <div className="narrow">
      <Back href="read" text="Все тексты" />
      <div
        className="hero storyHero"
        style={{ backgroundImage: 'linear-gradient(90deg,#0d2136ca,#0d213622),url(' + photo(a.img) + ')' }}
      >
        <div className="split">
          <span className="eyebrow">
            {a.level} · {a.category} · {words(a.body).length} слов
          </span>
          <Fav item={ref} />
        </div>
        <h2>{a.title}</h2>
      </div>
      <div className="panel pad stack article">
        <div className="split">
          <small>Нажмите на слово для перевода. Значок книги запоминает абзац.</small>
          <Button kind="ghost" onClick={() => change(() => (s.color = !s.color))}>
            {s.color ? 'Скрыть подсветку' : 'Подсветить слова'}
          </Button>
        </div>
        {paras.map((para, i) => (
          <div id={'p' + i} key={i} className="paragraph" style={{ fontSize: s.font + 2 }}>
            <button
              className={'mark ' + (p === i ? 'marked' : '')}
              onClick={() => {
                set(i)
                change(() => {
                  s.reading[a.id] = i
                  s.last = ref
                })
                toast('Абзац сохранён')
              }}
              title="Запомнить абзац"
            >
              <BookmarkIcon active={p === i} />
            </button>
            <Interactive text={para} source={ref} level={a.level} />
          </div>
        ))}
        <Button
          kind={s.done.includes(ref) ? 'soft' : ''}
          icon={Check}
          onClick={() => {
            if (!s.done.includes(ref))
              change(() => {
                complete(ref)
                s.reading[a.id] = 0
                s.last = ''
                log('Прочитано', a.title, ref)
              })
            toast('Текст отмечен как прочитанный')
          }}
        >
          {s.done.includes(ref) ? 'Прочитано' : 'Завершить чтение'}
        </Button>
      </div>
      <section className="panel pad stack">
        <h2>После чтения</h2>
        {a.summary && (
          <details>
            <summary>Краткое содержание и перевод</summary>
            <p>{a.summary}</p>
            <p>{a.ru}</p>
          </details>
        )}
        {a.keys.length > 0 && (
          <details>
            <summary>Ключевые слова · {a.keys.length}</summary>
            <WordList keys={a.keys} source={ref} l={a.level} />
          </details>
        )}
        <div className="row">
          {!!a.quiz.length && (
            <Button onClick={() => startQuiz(a.title, readQuestions(a))}>Проверить понимание</Button>
          )}
          {!!a.keys.length && (
            <Button kind="soft" onClick={() => startQuiz('Слова · ' + a.title, wordQuestions(a.keys))}>
              Тест по словам
            </Button>
          )}
        </div>
        <h3>Обсудите и перескажите</h3>
        <p>{a.discuss}</p>
        <Button
          icon={PenLine}
          kind="outline"
          onClick={() => writeTask('Retell “' + a.title + '” in your own words. ' + a.discuss)}
        >
          Написать пересказ
        </Button>
      </section>
    </div>
  )
}
function BookmarkIcon({ active }) {
  return <BookOpen size={16} fill={active ? 'currentColor' : 'none'} />
}
export function Grammar({ a }: any) {
  const ref = 'grammar/' + a.id
  useEffect(() => {
    change(() => (s.last = ref))
  }, [])
  return (
    <div className="narrow">
      <Back href="grammar" text="К курсу" />
      <Header
        title={a.title}
        sub={a.level + ' · ' + (s.done.includes(ref) ? 'Тема освоена' : 'Урок и упражнения')}
      >
        <Fav item={ref} />
      </Header>
      <section className="panel pad stack">
        <div className="inset">
          <h2>{a.formula}</h2>
          <p>{a.en}</p>
        </div>
        <p>{a.ru}</p>
        <h3>Примеры</h3>
        {a.items.map(([q, ans]) => (
          <div className="split quote" key={q}>
            <div>
              <Interactive source={ref} level={a.level} text={q.replace('___', ans)} />
            </div>
            <Play text={q.replace('___', ans)} />
          </div>
        ))}
        <Button icon={Target} onClick={() => startQuiz(a.title, gQuestions(a), ref)}>
          Проверить себя
        </Button>
        <h3>Письменная практика</h3>
        <p>{a.task}</p>
        <Button kind="outline" onClick={() => writeTask(a.task + ' Use ' + a.title + '.')}>
          Перейти к письму
        </Button>
      </section>
    </div>
  )
}
export function Listening({ a }: any) {
  const [speed, set] = useState(s.speed),
    [playing, play] = useState(false),
    ref = 'listen/' + a.id
  useEffect(() => {
    change(() => (s.last = ref))
    return stop
  }, [])
  return (
    <div className="narrow">
      <Back href="listen" text="Все аудиоуроки" />
      <Header title={a.title} sub={a.level + ' · ' + a.category}>
        <Fav item={ref} />
      </Header>
      <div className="panel pad stack">
        <div className="player">
          <Headphones size={42} />
          <h2>Сначала без текста</h2>
          <div className="row">
            <Button
              icon={playing ? Square : PlayIcon}
              onClick={() => {
                if (playing) {
                  stop()
                  play(false)
                } else {
                  play(true)
                  say(a.en, s.voice, speed, () => play(false))
                }
              }}
            >
              {playing ? 'Остановить' : 'Слушать'}
            </Button>
            <select
              value={speed}
              aria-label="Скорость"
              onChange={(e) => {
                stop()
                play(false)
                set(+e.target.value)
              }}
            >
              {[0.6, 0.8, 1, 1.2].map((x) => (
                <option value={x} key={x}>
                  {x}×
                </option>
              ))}
            </select>
          </div>
          <small>Локальный синтез речи · meSpeak · {s.voice === 'rp' ? 'UK' : 'US'}</small>
        </div>
        <details>
          <summary>Расшифровка и перевод</summary>
          {a.en.map((t, i) => (
            <div className="line" key={t}>
              <div className="grow">
                <Interactive text={t} source={ref} level={a.level} />
                <small>{a.ru[i]}</small>
              </div>
              <Button
                kind="ghost"
                icon={Volume2}
                aria-label="Послушать фразу"
                onClick={() => {
                  play(false)
                  say(t, s.voice, speed)
                }}
              />
            </div>
          ))}
        </details>
        <details>
          <summary>Лексика</summary>
          <WordList
            keys={[
              ...new Set(
                words(a.en.join(' '))
                  .map(lemma)
                  .filter((w) => w.length > 4 && meaning(w)),
              ),
            ].slice(0, 6)}
            source={ref}
            l={a.level}
          />
        </details>
        <Button onClick={() => startQuiz(a.title, listenQuestions(a), ref)}>Проверить понимание</Button>
      </div>
    </div>
  )
}
export function Tests() {
  const [kind, set] = useState(kinds[0]),
    [n, count] = useState(10)
  return (
    <>
      <Header title="Тесты" sub="Проверяйте отдельные навыки или пройдите диагностику." />
      {s.quiz && !s.quiz.completed && (
        <a href="#quiz" className="resume">
          Продолжить · {s.quiz.title} · {s.quiz.answers.length} из {s.quiz.items.length} →
        </a>
      )}
      <div className="columns">
        <div className="panel pad stack">
          <h2>Настроить тест</h2>
          <Filter options={kinds} value={kind} set={set} />
          <h3>Количество вопросов</h3>
          <Filter options={[10, 20, 30, 50]} value={n} set={count} />
          <Button onClick={() => startQuiz(kind, buildTest(kind, n))}>
            Начать тест <ArrowRight size={17} />
          </Button>
        </div>
        <div className="panel pad stack">
          <div className="tile violet">
            <GraduationCap />
          </div>
          <h2>Определить уровень</h2>
          <p>
            24 вопроса от A1 до C2. Грамматика, чтение, порядок слов и аудирование. Подготовьте наушники.
          </p>
          <small>
            Ориентировочная оценка. Уровень засчитывается при 3 верных ответах из 4 на каждом пройденном
            этапе. Минимальный старт — A1.
          </small>
          <Button kind="soft" onClick={placement}>
            Пройти диагностику
          </Button>
        </div>
      </div>
    </>
  )
}
export function Quiz() {
  const q = s.quiz
  const [choice, sel] = useState('')
  if (!q) return <Tests />
  let i = q.answers.length,
    x = q.items[i]
  if (q.completed || !x) {
    const score = percent(correct(q), q.items.length)
    return (
      <div className="narrow stack">
        <Header title={q.title} sub="Результаты" />
        <section className="panel pad stack">
          <h1>
            {score}% {q.placement && ' · ' + s.level}
          </h1>
          <p>
            Верно {correct(q)} из {i} · Ошибок {i - correct(q)}
          </p>
          {q.placement && (
            <p>
              Ориентировочный уровень сохранён в профиле. Устная и письменная речь отдельно не оценивались.
            </p>
          )}
          <p>
            {score === 100
              ? 'Все ответы верны. Переходите к следующей теме.'
              : 'Повторите задания с ошибками. Откройте разбор ниже для объяснения.'}
          </p>
          <div className="row">
            <Button href={q.back === 'quiz' ? 'tests' : q.back}>Вернуться</Button>
            {score < 100 && (
              <Button
                kind="soft"
                onClick={() =>
                  startQuiz(
                    'Работа над ошибками',
                    q.items.filter((a, j) => a.answer !== q.answers[j]),
                  )
                }
              >
                Повторить ошибки
              </Button>
            )}
          </div>
        </section>
        {q.items.map((a, j) => (
          <details key={j} className="panel pad">
            <summary>
              {q.answers[j] === a.answer ? '✓' : '✗'} {j + 1}. {a.prompt}
            </summary>
            <p>Ваш ответ — {q.answers[j]}</p>
            <b>Верно — {a.answer}</b>
            <p>{a.note}</p>
            {a.ref && (
              <a className="link" href={'#' + a.ref}>
                Открыть материал <ArrowRight size={15} />
              </a>
            )}
          </details>
        ))}
      </div>
    )
  }
  const next = () => {
    if (!choice) return
    stop()
    change(() => q.answers.push(choice))
    sel('')
    if (i + 1 === q.items.length) finish(q)
    window.scrollTo(0, 0)
  }
  return (
    <div className="narrow stack">
      <Back href="tests" text="К тестам" />
      <div className="split">
        <h2>{q.title}</h2>
        <small>
          {i + 1} / {q.items.length}
        </small>
      </div>
      <progress value={i} max={q.items.length} />
      <section className="panel pad stack">
        <div className="row">
          {badge(x.level)}
          <small>{x.kind}</small>
        </div>
        {x.passage && (
          <div className="passage pre" key={i}>
            {x.passage}
          </div>
        )}
        {x.sound && (
          <Button kind="soft" icon={Volume2} onClick={() => say(x.sound!)}>
            Слушать
          </Button>
        )}
        <h2>{x.prompt}</h2>
        {x.choices.map((ans, j) => (
          <button
            key={ans}
            className={'answer ' + (choice === ans ? 'picked' : '')}
            onClick={() => sel(ans)}
          >
            <span>{j + 1}</span>
            {ans}
          </button>
        ))}
        <div className="split">
          <Button
            kind="ghost"
            onClick={() => {
              stop()
              change(() => {
                q.answers.push('Пропуск')
              })
              sel('')
              if (i + 1 === q.items.length) finish(q)
            }}
          >
            Не знаю
          </Button>
          <Button disabled={!choice} onClick={next}>
            {i + 1 === q.items.length ? 'Завершить' : 'Дальше'}
            <ArrowRight size={16} />
          </Button>
        </div>
      </section>
    </div>
  )
}
