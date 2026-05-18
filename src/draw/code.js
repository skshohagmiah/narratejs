const THEMES = {
  dracula: {
    bg: '#282a36', gutter: '#44475a', fg: '#f8f8f2',
    keyword: '#ff79c6', string: '#f1fa8c', comment: '#6272a4',
    number: '#bd93f9', func: '#50fa7b', builtin: '#8be9fd',
    operator: '#ff79c6', type: '#8be9fd', highlight: 'rgba(68,71,90,0.6)',
  },
  'github-dark': {
    bg: '#0d1117', gutter: '#161b22', fg: '#e6edf3',
    keyword: '#ff7b72', string: '#a5d6ff', comment: '#8b949e',
    number: '#79c0ff', func: '#d2a8ff', builtin: '#56d364',
    operator: '#ff7b72', type: '#79c0ff', highlight: 'rgba(33,38,45,0.8)',
  },
  monokai: {
    bg: '#272822', gutter: '#3e3d32', fg: '#f8f8f2',
    keyword: '#f92672', string: '#e6db74', comment: '#75715e',
    number: '#ae81ff', func: '#a6e22e', builtin: '#66d9e8',
    operator: '#f92672', type: '#66d9e8', highlight: 'rgba(73,72,62,0.7)',
  },
  'one-dark': {
    bg: '#282c34', gutter: '#3b4048', fg: '#abb2bf',
    keyword: '#c678dd', string: '#98c379', comment: '#5c6370',
    number: '#d19a66', func: '#61afef', builtin: '#56b6c2',
    operator: '#c678dd', type: '#e5c07b', highlight: 'rgba(40,44,52,0.9)',
  },
  nord: {
    bg: '#2e3440', gutter: '#3b4252', fg: '#d8dee9',
    keyword: '#81a1c1', string: '#a3be8c', comment: '#4c566a',
    number: '#b48ead', func: '#88c0d0', builtin: '#8fbcbb',
    operator: '#81a1c1', type: '#8fbcbb', highlight: 'rgba(59,66,82,0.7)',
  },
}

const JS_KEYWORDS = new Set([
  'const','let','var','function','return','if','else','for','while','class',
  'import','export','default','from','new','this','null','undefined','true',
  'false','async','await','of','in','typeof','instanceof','switch','case',
  'break','continue','try','catch','finally','throw','delete','void','do',
  'extends','super','static','yield','get','set','as','interface','type',
  'enum','declare','abstract','readonly','private','public','protected',
])

const JS_BUILTINS = new Set([
  'console','Math','Object','Array','String','Number','Boolean','Promise',
  'JSON','Error','Map','Set','Date','RegExp','Symbol','Proxy','Reflect',
  'globalThis','document','window','fetch','setTimeout','clearTimeout',
  'setInterval','clearInterval','requestAnimationFrame',
])

const JS_TYPES = new Set([
  'string','number','boolean','void','any','never','unknown','object',
])

const PY_KEYWORDS = new Set([
  'def','class','if','elif','else','for','while','import','from','return',
  'True','False','None','and','or','not','in','is','lambda','with','as',
  'try','except','finally','raise','pass','break','continue','yield',
  'async','await','del','global','nonlocal','assert',
])

const BASH_KEYWORDS = new Set([
  'if','then','else','elif','fi','for','do','done','while','case','esac',
  'function','return','echo','exit','export','source','local',
])

function tokenizeJS(code) {
  const tokens = []
  const re = /\/\*[\s\S]*?\*\/|\/\/[^\n]*|`(?:[^`\\]|\\.|\$\{[^}]*\})*`|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\b\d+\.?\d*(?:[eE][+-]?\d+)?\b|[A-Za-z_$][A-Za-z_$0-9]*|===|!==|=>|>=|<=|&&|\|\||[+\-*/%=<>!&|^~?:.;,]|[(){}[\]]|[ \t\r\n]+/g
  let m
  while ((m = re.exec(code)) !== null) {
    const val = m[0]
    if (val.startsWith('/*') || val.startsWith('//')) {
      tokens.push({ type: 'comment', value: val })
    } else if (val.startsWith('`') || val.startsWith('"') || val.startsWith("'")) {
      tokens.push({ type: 'string', value: val })
    } else if (/^\d/.test(val)) {
      tokens.push({ type: 'number', value: val })
    } else if (/^[A-Za-z_$]/.test(val)) {
      const next = code.slice(m.index + val.length).match(/^\s*\(/)
      if (JS_KEYWORDS.has(val)) tokens.push({ type: 'keyword', value: val })
      else if (JS_BUILTINS.has(val)) tokens.push({ type: 'builtin', value: val })
      else if (JS_TYPES.has(val)) tokens.push({ type: 'type', value: val })
      else if (next) tokens.push({ type: 'func', value: val })
      else tokens.push({ type: 'plain', value: val })
    } else if (/^[+\-*/%=<>!&|^~?:.;,]|===|!==|=>|>=|<=|&&|\|\|/.test(val)) {
      tokens.push({ type: 'operator', value: val })
    } else {
      tokens.push({ type: 'plain', value: val })
    }
  }
  return tokens
}

function tokenizePython(code) {
  const tokens = []
  const re = /#[^\n]*|"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\b\d+\.?\d*(?:[eE][+-]?\d+)?\b|[A-Za-z_][A-Za-z_0-9]*|[+\-*/%=<>!&|^~?:.;,@]|[(){}[\]]|[ \t\r\n]+/g
  let m
  while ((m = re.exec(code)) !== null) {
    const val = m[0]
    if (val.startsWith('#') || val.startsWith('"""') || val.startsWith("'''")) {
      tokens.push({ type: 'comment', value: val })
    } else if (val.startsWith('"') || val.startsWith("'")) {
      tokens.push({ type: 'string', value: val })
    } else if (/^\d/.test(val)) {
      tokens.push({ type: 'number', value: val })
    } else if (/^[A-Za-z_]/.test(val)) {
      const next = code.slice(m.index + val.length).match(/^\s*\(/)
      if (PY_KEYWORDS.has(val)) tokens.push({ type: 'keyword', value: val })
      else if (next) tokens.push({ type: 'func', value: val })
      else tokens.push({ type: 'plain', value: val })
    } else if (/^[+\-*/%=<>!&|^~?:.;,@]/.test(val)) {
      tokens.push({ type: 'operator', value: val })
    } else {
      tokens.push({ type: 'plain', value: val })
    }
  }
  return tokens
}

function tokenizeBash(code) {
  const tokens = []
  const re = /#[^\n]*|"(?:[^"\\]|\\.)*"|'[^']*'|\b\d+\b|[A-Za-z_][A-Za-z_0-9]*|[$!|&;><]|[(){}[\]]|[ \t\r\n]+/g
  let m
  while ((m = re.exec(code)) !== null) {
    const val = m[0]
    if (val.startsWith('#')) {
      tokens.push({ type: 'comment', value: val })
    } else if (val.startsWith('"') || val.startsWith("'")) {
      tokens.push({ type: 'string', value: val })
    } else if (/^\d/.test(val)) {
      tokens.push({ type: 'number', value: val })
    } else if (/^[A-Za-z_]/.test(val)) {
      if (BASH_KEYWORDS.has(val)) tokens.push({ type: 'keyword', value: val })
      else tokens.push({ type: 'plain', value: val })
    } else if (/^[$!|&;><]/.test(val)) {
      tokens.push({ type: 'operator', value: val })
    } else {
      tokens.push({ type: 'plain', value: val })
    }
  }
  return tokens
}

export function tokenize(code, lang) {
  if (lang === 'javascript' || lang === 'typescript') return tokenizeJS(code)
  if (lang === 'python') return tokenizePython(code)
  if (lang === 'bash') return tokenizeBash(code)
  return [{ type: 'plain', value: code }]
}

export function drawCode(ctx, el, cfg) {
  const lang = el.props.language ?? 'javascript'
  const themeName = el.props.theme ?? 'dracula'
  const theme = THEMES[themeName] ?? THEMES.dracula
  const fontSize = el.props.size ?? 16
  const showLineNums = el.props.lineNumbers ?? false
  const highlightLines = new Set(el.props.highlight ?? [])

  const lineH = fontSize * 1.6
  const charW = fontSize * 0.6
  const padX = 20
  const padY = 14
  const gutterW = showLineNums ? 40 : 0

  const raw = el.content ?? ''
  const allLines = raw.split('\n')
  let start = 0, end = allLines.length - 1
  while (start <= end && allLines[start].trim() === '') start++
  while (end >= start && allLines[end].trim() === '') end--
  const lines = allLines.slice(start, end + 1)

  const maxChars = lines.reduce((mx, l) => Math.max(mx, l.length), 0)
  const blockW = maxChars * charW + padX * 2 + gutterW
  const blockH = lines.length * lineH + padY * 2

  const originX = -blockW / 2
  const originY = -blockH / 2

  let charsToShow = Infinity
  if (el.typeProgress !== undefined) charsToShow = el.typeProgress

  ctx.save()
  ctx.translate(el.x, el.y)
  ctx.scale(el.scale, el.scale)
  ctx.rotate(el.rotation ?? 0)

  ctx.beginPath()
  const r = 10
  const bx = originX, by = originY
  const bw = blockW, bh = blockH
  ctx.moveTo(bx + r, by)
  ctx.lineTo(bx + bw - r, by)
  ctx.arcTo(bx + bw, by, bx + bw, by + r, r)
  ctx.lineTo(bx + bw, by + bh - r)
  ctx.arcTo(bx + bw, by + bh, bx + bw - r, by + bh, r)
  ctx.lineTo(bx + r, by + bh)
  ctx.arcTo(bx, by + bh, bx, by + bh - r, r)
  ctx.lineTo(bx, by + r)
  ctx.arcTo(bx, by, bx + r, by, r)
  ctx.closePath()
  ctx.fillStyle = theme.bg
  ctx.fill()

  if (showLineNums) {
    ctx.fillStyle = theme.gutter
    ctx.fillRect(originX, originY, gutterW, blockH)
  }

  ctx.save()
  ctx.beginPath()
  ctx.rect(originX, originY, blockW, blockH)
  ctx.clip()

  let remainingChars = charsToShow

  for (let i = 0; i < lines.length; i++) {
    const lineNum = i + 1
    const lineY = originY + padY + i * lineH + lineH / 2

    if (highlightLines.has(lineNum)) {
      ctx.fillStyle = theme.highlight
      ctx.fillRect(originX + gutterW, lineY - lineH / 2, blockW - gutterW, lineH)
    }

    if (showLineNums) {
      ctx.save()
      ctx.font = `${fontSize}px ${cfg.monoFont}`
      ctx.fillStyle = theme.gutter
      ctx.textAlign = 'right'
      ctx.textBaseline = 'middle'
      ctx.fillText(String(lineNum), originX + gutterW - 8, lineY)
      ctx.restore()
    }

    if (remainingChars <= 0) continue

    const lineText = lines[i]
    const visibleLine = remainingChars < lineText.length
      ? lineText.slice(0, remainingChars)
      : lineText
    remainingChars -= lineText.length + 1

    const lineTokens = tokenize(visibleLine, lang)
    let cursorX = originX + padX + gutterW
    ctx.font = `${fontSize}px ${cfg.monoFont}`
    ctx.textBaseline = 'middle'

    for (const tok of lineTokens) {
      ctx.fillStyle = theme[tok.type] ?? theme.fg
      ctx.fillText(tok.value, cursorX, lineY)
      cursorX += ctx.measureText(tok.value).width
    }
  }

  ctx.restore()
  ctx.restore()
}
