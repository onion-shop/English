const { JSDOM } = require('jsdom'),
  assert = require('node:assert/strict'),
  fs = require('node:fs'),
  { indexedDB } = require('fake-indexeddb')
const html = fs.readFileSync('dist/client/index.html', 'utf8'),
  js = html.split('<script type="module" crossorigin>')[1].split('</script>')[0]
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
let w,
  doc,
  spoken = 0,
  files = []
async function open() {
  const dom = new JSDOM('<body><div id="root"></div></body>', {
    url: 'https://test.invalid/',
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  })
  w = dom.window
  doc = w.document
  Object.assign(w, {
    indexedDB,
    TextEncoder,
    TextDecoder,
    Blob,
    Response,
    DecompressionStream,
    structuredClone,
    fetch() {
      throw Error('Network request')
    },
    scrollTo() {},
    confirm: () => true,
  })
  w.HTMLAnchorElement.prototype.click = (function (original) {
    return function () {
      if (!this.download) original.call(this)
    }
  })(w.HTMLAnchorElement.prototype.click)
  w.URL.createObjectURL = (b) => {
    files.push(b)
    return 'blob:test'
  }
  w.URL.revokeObjectURL = () => {}
  w.HTMLDialogElement.prototype.showModal = function () {
    this.open = true
  }
  w.HTMLDialogElement.prototype.close = function () {
    this.open = false
  }
  w.HTMLElement.prototype.scrollIntoView = () => {}
  w.addEventListener('error', (e) => console.log('Error', e.message))
  w.HTMLMediaElement.prototype.play = async function () {
    spoken++
  }
  w.HTMLMediaElement.prototype.pause = () => {}
  w.eval('"use strict";\n' + js)
  for (let i = 0; i < 130 && !doc.querySelector('main'); i++) await wait(100)
  if (!doc.querySelector('main')) throw Error(doc.body.textContent.slice(0, 250))
  console.log('Home', doc.querySelector('main').textContent.slice(0, 140))
}
const all = (q) => [...doc.querySelectorAll(q)]
function get(q, t = '') {
  let el = all(q).find((x) => x.textContent.includes(t))
  assert(el, 'missing ' + q + ' ' + t + ' ' + doc.body.textContent.slice(-350))
  return el
}
async function click(q, t) {
  get(q, t).click()
  await wait(45)
}
async function goto(path) {
  w.location.hash = path
  await wait(55)
  assert(doc.querySelector('main'), 'failed page ' + path)
  console.log(path, doc.querySelector('main').textContent.slice(0, 70))
}
async function fill(q, t) {
  const el = get(q)
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, t)
  el.dispatchEvent(new w.Event('input', { bubbles: true }))
  await wait(40)
}
async function test() {
  await open()
  assert((get('.hero').getAttribute('style') || '').includes('data:image/jpeg'), 'Missing photograph')
  assert.equal(all('.storyTile img').length, 3)
  await click('.searchButton')
  await fill('dialog input', 'Present Perfect')
  assert.match(get('dialog').textContent, /Past Simple/)
  await click('dialog .split .icon')
  await click('.daily .row .icon')
  assert(spoken === 1, 'pronunciation failed ' + doc.body.textContent.slice(-180))
  let buf = Buffer.from(await files[0].arrayBuffer())
  assert(buf.length > 10000 && buf.toString('ascii', 0, 4) === 'RIFF')
  console.log('Audio bytes', buf.length)
  await click('.hero .btn')
  await click('.paragraph .token', 'lake')
  assert.match(get('dialog').textContent, /озеро/)
  await click('dialog button', 'В мои слова')
  await click('dialog .split .icon')
  await goto('words')
  assert.match(get('main').textContent, /озеро/)
  await goto('review')
  await click('button', 'Показать ответ')
  await click('button', 'Хорошо')
  await goto('words')
  assert.match(get('main').textContent, /Изучаю/)
  await goto('translate')
  await fill('textarea', 'I am learning English.')
  await click('button', 'Перевести')
  assert.match(get('.translation').textContent, /Я учу английский/)
  await fill('textarea', 'She reads books every day.')
  await click('button', 'Перевести')
  assert.match(get('.translation').textContent, /Она читает книги каждый день/)
  await click('button[aria-label="Сменить направление"]')
  await fill('textarea', 'Они читают книги каждый день.')
  await click('button', 'Перевести')
  assert.match(get('.translation').textContent, /They read books every day/)
  await goto('dict')
  await fill('input[type=search]', 'яблоко')
  assert.match(get('.results').textContent, /apple/i)
  await goto('grammar/0')
  await click('button', 'Проверить себя')
  for (const x of ['are', 'am']) {
    await click('.answer', x)
    await click('main .btn:not(.ghost)', '')
  }
  assert.match(get('main').textContent, /100%/)
  await goto('listen/a1')
  await click('main .player button', 'Слушать')
  assert(spoken > 1)
  await goto('write')
  await fill('textarea', 'He go to work every day.')
  await click('button', 'Проверить текст')
  assert.match(get('main').textContent, /He goes to work/)
  await fill('textarea', 'Does he go to work?')
  await click('button', 'Проверить текст')
  assert(!get('main').textContent.includes('he goes'))
  await fill('textarea', 'He go to work every day.')
  await goto('speak')
  for (let text of ['I paint.', 'I read a book.', 'My sister.']) {
    await fill('textarea', text)
    await click('button', 'Ответить')
  }
  assert.match(get('main').textContent, /Разговор завершён/)
  for (const p of [
    'library',
    'library/favs',
    'progress',
    'guide',
    'listen',
    'grammar',
    'read',
    'settings',
    'tests',
  ])
    await goto(p)
  for (const kind of [
    'Смешанный',
    'Словарный запас',
    'Грамматика',
    'Чтение',
    'Аудирование',
    'Порядок слов',
    'Перевод',
  ]) {
    await click('.pills button', kind)
    await click('.pills button', '50')
    await click('button', 'Начать тест')
    assert.match(get('main').textContent, /1 \/ 50/)
    assert(all('.answer').length >= 2)
    await goto('tests')
  }
  await click('button', 'Пройти диагностику')
  assert.match(get('main').textContent, /24/)
  for (let i = 0; i < 24; i++) {
    await click('main button', 'Не знаю')
  }
  assert.match(get('main').textContent, /Ориентировочный/)
  await goto('settings')
  await click('button', 'Скачать JSON')
  let backup = JSON.parse(await files.at(-1).text())
  assert.equal(backup.words[0].word, 'lake')
  assert.equal(backup.words[0].streak, 1)
  assert.equal(backup.words[0].source, 'read/lake')
  assert(backup.done.includes('grammar/0'))
  assert.equal(backup.level, 'A1')
  await goto('words')
  await click('button', 'Экспорт CSV')
  const csv = await files.at(-1).text()
  assert(csv.includes('"lake";"озеро"'))
  const upload = async (q, t) => {
    const el = get(q)
    Object.defineProperty(el, 'files', { value: [new Blob([t])] })
    el.dispatchEvent(new w.Event('change', { bubbles: true }))
    await wait(100)
  }
  await upload('input[type=file]', csv + '\r\n"read";"читать"')
  assert.match(get('main').textContent, /2 в коллекции/)
  await goto('settings')
  await upload('input[type=file]', JSON.stringify(backup))
  await goto('words')
  assert.match(get('main').textContent, /1 в коллекции/)
  await goto('home')
  await click('.tools .icon[title="Тёмная тема"]')
  assert.equal(doc.documentElement.dataset.theme, 'dark')
  await goto('read')
  await click('button', 'Свой текст')
  await fill('dialog input', 'My English journal')
  await fill('dialog textarea', 'I will visit London next week.')
  await click('dialog button', 'Сохранить')
  assert.match(get('main').textContent, /My English journal/)
  w.close()
  await open()
  await goto('words')
  assert.match(get('main').textContent, /озеро/)
  await goto('write')
  assert.match(get('textarea').value, /He go to work/)
  w.close()
  console.log('PASS')
}
test()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e.message, String(e.stack).slice(0, 1050))
    process.exit(1)
  })
