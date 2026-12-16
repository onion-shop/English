// Двунаправленные шаблоны с явными формами глагола и падежами дополнений.
type Pattern = { source: string; result: string; reason: string; options: string[] }
const subjects = [
  ['I', 'я'],
  ['you', 'ты'],
  ['he', 'он'],
  ['she', 'она'],
  ['we', 'мы'],
  ['they', 'они'],
]
const objects: Record<string, string[][]> = {
  learn: [
    ['English', 'английский'],
    ['Russian', 'русский'],
    ['a new language', 'новый язык'],
    ['new words', 'новые слова'],
    ['English words', 'английские слова'],
  ],
  read: [
    ['books', 'книги'],
    ['a book', 'книгу'],
    ['this book', 'эту книгу'],
    ['the news', 'новости'],
    ['articles', 'статьи'],
    ['books in English', 'книги на английском'],
    ['an article', 'статью'],
  ],
  drink: [
    ['coffee', 'кофе'],
    ['tea', 'чай'],
    ['water', 'воду'],
    ['green tea', 'зелёный чай'],
    ['milk', 'молоко'],
  ],
  buy: [
    ['a ticket', 'билет'],
    ['a book', 'книгу'],
    ['food', 'еду'],
    ['bread', 'хлеб'],
    ['a new car', 'новую машину'],
  ],
  visit: [
    ['my friends', 'своих друзей'],
    ['London', 'Лондон'],
    ['a museum', 'музей'],
    ['my parents', 'своих родителей'],
  ],
  watch: [
    ['a film', 'фильм'],
    ['movies', 'фильмы'],
    ['TV', 'телевизор'],
    ['the news', 'новости'],
  ],
  write: [
    ['a letter', 'письмо'],
    ['an email', 'электронное письмо'],
    ['a report', 'отчёт'],
    ['a story', 'рассказ'],
  ],
  work: [
    ['', ''],
    ['from home', 'из дома'],
    ['in an office', 'в офисе'],
    ['in London', 'в Лондоне'],
  ],
  speak: [
    ['English', 'по-английски'],
    ['Russian', 'по-русски'],
    ['French', 'по-французски'],
  ],
  play: [
    ['football', 'в футбол'],
    ['tennis', 'в теннис'],
    ['the piano', 'на пианино'],
  ],
  listen: [
    ['to music', 'музыку'],
    ['to podcasts', 'подкасты'],
    ['to the radio', 'радио'],
  ],
  go: [
    ['home', 'домой'],
    ['to work', 'на работу'],
    ['to school', 'в школу'],
    ['to the park', 'в парк'],
    ['to the cinema', 'в кино'],
    ['for a walk', 'на прогулку'],
  ],
  improve: [
    ['my English', 'свой английский'],
    ['my pronunciation', 'своё произношение'],
  ],
  study: [
    ['English', 'английский'],
    ['Russian', 'русский'],
    ['at home', 'дома'],
    ['history', 'историю'],
  ],
  cook: [
    ['dinner', 'ужин'],
    ['breakfast', 'завтрак'],
    ['lunch', 'обед'],
  ],
  travel: [
    ['', ''],
    ['by train', 'на поезде'],
    ['by car', 'на машине'],
  ],
  help: [
    ['you', 'тебе'],
    ['my friends', 'своим друзьям'],
    ['my parents', 'своим родителям'],
  ],
}
const verbs = `learn learns учить учу учишь учит учит учим учат
read reads читать читаю читаешь читает читает читаем читают
drink drinks пить пью пьёшь пьёт пьёт пьём пьют
buy buys покупать покупаю покупаешь покупает покупает покупаем покупают
visit visits посещать посещаю посещаешь посещает посещает посещаем посещают
watch watches смотреть смотрю смотришь смотрит смотрит смотрим смотрят
write writes писать пишу пишешь пишет пишет пишем пишут
work works работать работаю работаешь работает работает работаем работают
speak speaks говорить говорю говоришь говорит говорит говорим говорят
play plays играть играю играешь играет играет играем играют
listen listens слушать слушаю слушаешь слушает слушает слушаем слушают
go goes ходить хожу ходишь ходит ходит ходим ходят
improve improves улучшать улучшаю улучшаешь улучшает улучшает улучшаем улучшают
study studies изучать изучаю изучаешь изучает изучает изучаем изучают
cook cooks готовить готовлю готовишь готовит готовит готовим готовят
travel travels путешествовать путешествую путешествуешь путешествует путешествует путешествуем путешествуют
help helps помогать помогаю помогаешь помогает помогает помогаем помогают`
  .split('\n')
  .map((l) => l.split(' '))
const when = [
  ['', ''],
  ['every day', 'каждый день'],
  ['every morning', 'каждое утро'],
  ['every evening', 'каждый вечер'],
  ['on weekends', 'по выходным'],
  ['in the morning', 'по утрам'],
  ['in the evening', 'по вечерам'],
  ['after work', 'после работы'],
  ['on Mondays', 'по понедельникам'],
]
const moods = [
  ['want to', 'wants to', 'хочу', 'хочешь', 'хочет', 'хочет', 'хотим', 'хотят'],
  ['can', 'can', 'могу', 'можешь', 'может', 'может', 'можем', 'могут'],
  ['love to', 'loves to', 'люблю', 'любишь', 'любит', 'любит', 'любим', 'любят'],
  ['will', 'will', 'буду', 'будешь', 'будет', 'будет', 'будем', 'будут'],
]
const tidy = (t: string) =>
  t
    .trim()
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/’/g, "'")
    .replace(/[.!?]+$/, '')
    .replace(/\s+/g, ' ')
const sentence = (t: string) => t[0].toUpperCase() + t.slice(1).replace(/\s+/g, ' ').trimEnd() + '.'
const table = [new Map<string, Pattern>(), new Map<string, Pattern>()]
function prepare() {
  const add = (a: string, b: string, why: string, options: string[] = []) => {
    a = sentence(a)
    b = sentence(b)
    if (!table[0].has(tidy(a))) table[0].set(tidy(a), { source: a, result: b, reason: why, options })
    if (!table[1].has(tidy(b))) table[1].set(tidy(b), { source: b, result: a, reason: why, options })
  }
  for (const [i, [en, ru]] of subjects.entries()) {
    const third = i === 2 || i === 3,
      neg = third ? "doesn't" : "don't"
    for (const [v, vs, inf, ...forms] of verbs) {
      for (let [obj, ob] of objects[v]) {
        if (i !== 0 && obj.startsWith('my '))
          obj = ['my', 'your', 'his', 'her', 'our', 'their'][i] + obj.slice(2)
        const base = en + ' ' + (third ? vs : v) + ' ' + obj,
          reply = ru + ' ' + forms[i] + ' ' + ob
        for (const [tm, tr] of when) {
          add(
            base + ' ' + tm,
            reply + ' ' + tr,
            'В Present Simple ' +
              (third
                ? 'после he или she добавляем -s или -es.'
                : 'с этим подлежащим используется базовая форма глагола.') +
              ' Обстоятельство времени здесь стоит в конце.',
          )
          if (tm)
            add(
              base + ' ' + tm,
              ru + ' ' + tr + ' ' + forms[i] + ' ' + ob,
              'В русском языке обстоятельство времени может стоять перед глаголом.',
            )
        }
        add(
          en + ' ' + neg + ' ' + v + ' ' + obj,
          ru + ' не ' + forms[i] + ' ' + ob,
          'После ' + neg + ' используется базовая форма глагола.',
          [sentence(en + (third ? ' does not ' : ' do not ') + v + ' ' + obj)],
        )
        for (const m of moods) {
          const phrase = en + ' ' + m[+third] + ' ' + v + ' ' + obj
          add(
            phrase,
            ru + ' ' + m[i + 2] + ' ' + inf + ' ' + ob,
            m[0].endsWith('to')
              ? 'В этой конструкции второй глагол ставим в инфинитив с to.'
              : 'После ' + m[0] + ' нужен инфинитив без to.',
            m[0] === 'want to'
              ? [
                  sentence(en + ' would like to ' + v + ' ' + obj),
                  sentence(en + ' would prefer to ' + v + ' ' + obj),
                ]
              : [],
          )
        }
      }
    }
  }
}
export function pattern(t: string, reverse: boolean) {
  if (!table[0].size) prepare()
  return table[+reverse].get(tidy(t))
}
