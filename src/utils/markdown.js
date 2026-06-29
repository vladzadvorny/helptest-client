// Минимальный конвертер Markdown -> HTML для наших статических документов
// (политика конфиденциальности и т.п.). Не предназначен для пользовательского
// ввода: рендерим только доверенный текст, который встраивается в бандл на этапе
// сборки. Поддерживает заголовки, hr, цитаты, GFM-таблицы, маркированные и
// нумерованные списки, абзацы и инлайн **bold**, *italic*, `code`, [ссылки](url).

const escapeHtml = (text) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const inline = (text) => {
  let out = escapeHtml(text)

  out = out.replace(/`([^`]+)`/g, (_match, code) => `<code>${code}</code>`)
  out = out.replace(
    /\[([^\]]+)\]\(([^)]+)\)/g,
    (_match, label, href) =>
      `<a href="${href}" target="_blank" rel="noopener noreferrer">${label}</a>`,
  )
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  out = out.replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>')

  return out
}

const splitRow = (row) =>
  row
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim())

const isBlockStart = (line) =>
  /^#{1,6}\s/.test(line) ||
  line.startsWith('>') ||
  line.startsWith('|') ||
  /^---+$/.test(line) ||
  /^([-*]|\d+\.)\s+/.test(line)

export const mdToHtml = (markdown) => {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n')
  const html = []
  let paragraph = []
  let i = 0

  const flushParagraph = () => {
    if (paragraph.length) {
      html.push(`<p>${inline(paragraph.join(' '))}</p>`)
      paragraph = []
    }
  }

  while (i < lines.length) {
    const trimmed = lines[i].trim()

    if (!trimmed) {
      flushParagraph()
      i++
      continue
    }

    const heading = /^(#{1,6})\s+(.*)$/.exec(trimmed)
    if (heading) {
      flushParagraph()
      const level = heading[1].length
      html.push(`<h${level}>${inline(heading[2])}</h${level}>`)
      i++
      continue
    }

    if (/^---+$/.test(trimmed)) {
      flushParagraph()
      html.push('<hr />')
      i++
      continue
    }

    const nextTrimmed = lines[i + 1] ? lines[i + 1].trim() : ''
    if (
      trimmed.startsWith('|') &&
      nextTrimmed.includes('-') &&
      /^\|?[\s:|-]+\|?$/.test(nextTrimmed)
    ) {
      flushParagraph()
      const head = splitRow(trimmed)
      i += 2
      const rows = []
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(splitRow(lines[i].trim()))
        i++
      }
      const thead = `<thead><tr>${head
        .map((cell) => `<th>${inline(cell)}</th>`)
        .join('')}</tr></thead>`
      const tbody = `<tbody>${rows
        .map(
          (row) =>
            `<tr>${row.map((cell) => `<td>${inline(cell)}</td>`).join('')}</tr>`,
        )
        .join('')}</tbody>`
      html.push(`<table>${thead}${tbody}</table>`)
      continue
    }

    if (trimmed.startsWith('>')) {
      flushParagraph()
      const quote = []
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quote.push(lines[i].trim().replace(/^>\s?/, ''))
        i++
      }
      html.push(`<blockquote>${mdToHtml(quote.join('\n'))}</blockquote>`)
      continue
    }

    const listMatch = /^([-*]|\d+\.)\s+/.exec(trimmed)
    if (listMatch) {
      flushParagraph()
      const ordered = /\d+\./.test(listMatch[1])
      const itemRe = ordered ? /^\d+\.\s+(.*)$/ : /^[-*]\s+(.*)$/
      const items = []
      let current = null

      while (i < lines.length) {
        const itemLine = lines[i].trim()
        if (!itemLine) {
          break
        }
        const item = itemRe.exec(itemLine)
        if (item) {
          current = [item[1]]
          items.push(current)
          i++
          continue
        }
        if (isBlockStart(itemLine) || !current) {
          break
        }
        current.push(itemLine)
        i++
      }

      const tag = ordered ? 'ol' : 'ul'
      const body = items
        .map((item) => `<li>${inline(item.join(' '))}</li>`)
        .join('')
      html.push(`<${tag}>${body}</${tag}>`)
      continue
    }

    paragraph.push(trimmed)
    i++
  }

  flushParagraph()

  return html.join('\n')
}
