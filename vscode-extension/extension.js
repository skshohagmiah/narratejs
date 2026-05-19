// NarrateJS Preview — VS Code Extension
// Opens a live WebView panel beside the editor that re-runs the current
// NarrateJS file whenever it changes or is saved.

const vscode = require('vscode')
const path   = require('path')

let panel        = null
let statusItem   = null
let debounceTimer= null

// ── Activate ──────────────────────────────────────────────────────────────────

function activate(context) {
  statusItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100)
  statusItem.command = 'narratejs.showPreview'
  context.subscriptions.push(statusItem)

  context.subscriptions.push(
    vscode.commands.registerCommand('narratejs.showPreview', openPreview)
  )

  // Auto-refresh: on every change (debounced)
  context.subscriptions.push(
    vscode.workspace.onDidChangeTextDocument(e => {
      if (!panel) return
      if (e.document !== vscode.window.activeTextEditor?.document) return
      const mode = vscode.workspace.getConfiguration('narratejs').get('autoRefresh')
      if (mode !== 'onChange') return
      const delay = vscode.workspace.getConfiguration('narratejs').get('debounceMs') ?? 600
      clearTimeout(debounceTimer)
      debounceTimer = setTimeout(() => scheduleRefresh(e.document), delay)
    })
  )

  // Auto-refresh: on save
  context.subscriptions.push(
    vscode.workspace.onDidSaveTextDocument(doc => {
      if (!panel) return
      if (doc !== vscode.window.activeTextEditor?.document) return
      const mode = vscode.workspace.getConfiguration('narratejs').get('autoRefresh')
      if (mode === 'never') return
      clearTimeout(debounceTimer)
      scheduleRefresh(doc)
    })
  )

  // Follow active editor switches
  context.subscriptions.push(
    vscode.window.onDidChangeActiveTextEditor(editor => {
      if (!panel || !editor) return
      scheduleRefresh(editor.document)
    })
  )

  // Show status badge when a JS file is open
  context.subscriptions.push(
    vscode.window.onDidChangeActiveTextEditor(updateStatusItem)
  )
  updateStatusItem(vscode.window.activeTextEditor)
}

// ── Open / focus panel ────────────────────────────────────────────────────────

function openPreview() {
  const editor = vscode.window.activeTextEditor
  if (!editor) {
    vscode.window.showInformationMessage('NarrateJS: Open a .js file first.')
    return
  }

  const roots = getResourceRoots(editor.document)

  if (panel) {
    panel.reveal(vscode.ViewColumn.Beside, true /* preserveFocus */)
  } else {
    panel = vscode.window.createWebviewPanel(
      'narratejsPreview',
      '▶ NarrateJS',
      { viewColumn: vscode.ViewColumn.Beside, preserveFocus: true },
      {
        enableScripts: true,
        localResourceRoots: roots,
        retainContextWhenHidden: true,
      }
    )

    panel.onDidDispose(() => {
      panel = null
      updateStatusItem(vscode.window.activeTextEditor)
    })
  }

  scheduleRefresh(editor.document)
  updateStatusItem(editor)
}

// ── Refresh WebView ───────────────────────────────────────────────────────────

function scheduleRefresh(document) {
  if (!panel) return
  // Reset options in case the file moved or workspace changed
  const roots = getResourceRoots(document)
  panel.webview.options = { enableScripts: true, localResourceRoots: roots }

  const fileUri = panel.webview.asWebviewUri(document.uri)
  panel.webview.html = buildHtml(panel.webview, fileUri)
}

// ── HTML template ─────────────────────────────────────────────────────────────
// Each call creates a fresh browser context, clearing all module caches and
// the NarrateJS timeline singleton automatically.

function buildHtml(webview, fileUri) {
  const nonce = randomNonce()
  const ts    = Date.now()   // cache-bust the user's entry file on every refresh
  const csp   = webview.cspSource

  return /* html */`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta http-equiv="Content-Security-Policy" content="
    default-src 'none';
    script-src  'nonce-${nonce}' ${csp} https://cdn.jsdelivr.net 'unsafe-eval';
    style-src   'unsafe-inline' https://fonts.googleapis.com;
    font-src    https://fonts.gstatic.com data: blob:;
    img-src     ${csp} data: blob: https:;
    connect-src ${csp} https://cdn.jsdelivr.net https://fonts.googleapis.com https://fonts.gstatic.com https://unpkg.com;
    worker-src  blob:;
  ">

  <!-- Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet">

  <!-- MathJax v3 (LaTeX → real SVG paths, no canvas taint) -->
  <script nonce="${nonce}">
    window.MathJax = {
      loader: { load: ['input/tex', 'output/svg'] },
      svg:    { fontCache: 'global' },
      startup: { typeset: false },
    }
  </script>
  <script nonce="${nonce}" id="MathJax-script" async
          src="https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-svg.js"></script>

  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      background: #03030d;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      font-family: 'Inter', system-ui, sans-serif;
      overflow: hidden;
    }

    /* Scale canvas to fill the sidebar while keeping 16:9 */
    .wrap {
      width: min(100vw, calc(100vh * 16 / 9));
      border-radius: 10px;
      overflow: hidden;
      box-shadow:
        0 0 0 1px rgba(255,255,255,0.05),
        0 16px 48px rgba(0,0,0,0.7);
    }
    canvas {
      display: block;
      width:  100% !important;
      height: auto !important;
    }

    /* ── Loading spinner ── */
    #loading {
      position: fixed;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-direction: column;
      gap: 12px;
      background: #03030d;
      color: #334155;
      font: 13px/1.5 'Inter', sans-serif;
      transition: opacity 0.25s;
      z-index: 10;
    }
    #loading.gone { opacity: 0; pointer-events: none; }
    .spinner {
      width: 24px; height: 24px;
      border: 2px solid #1e293b;
      border-top-color: #3b82f6;
      border-radius: 50%;
      animation: spin 0.7s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    /* ── Error bar ── */
    #error {
      display: none;
      position: fixed;
      bottom: 0; left: 0; right: 0;
      background: #1a0505;
      border-top: 1px solid #7f1d1d;
      color: #fca5a5;
      font: 11px/1.6 'JetBrains Mono', monospace;
      padding: 10px 14px;
      white-space: pre-wrap;
      word-break: break-all;
      max-height: 38vh;
      overflow-y: auto;
      z-index: 20;
    }
  </style>
</head>
<body>
  <div id="loading">
    <div class="spinner"></div>
    Loading animation…
  </div>

  <div class="wrap">
    <canvas id="canvas"></canvas>
  </div>

  <div id="error"></div>

  <script nonce="${nonce}" type="module">
    // ── Global error handlers ──────────────────────────────────────────────
    function showError(msg) {
      const el = document.getElementById('error')
      el.textContent = String(msg)
        .replace(/vscode-webview-resource:[^?"\s]*/g, '<local>')
        .replace(/https?:\/\/\S+/g, m => m.length > 80 ? m.slice(0,80)+'…' : m)
      el.style.display = 'block'
      document.getElementById('loading').classList.add('gone')
    }

    window.onerror = (_m, _s, _l, _c, err) => showError(err?.stack ?? _m)
    window.addEventListener('unhandledrejection', e =>
      showError(e.reason?.stack ?? String(e.reason))
    )

    // ── Load the user's NarrateJS file ────────────────────────────────────
    // ?t= forces a fresh fetch of the entry file on every panel refresh.
    // Sub-imports (src/index.js etc.) are cached between refreshes which is
    // fine — the whole webview context is recreated on each html assignment,
    // so the timeline singleton is always fresh.
    try {
      await import('${fileUri}?t=${ts}')
      document.getElementById('loading').classList.add('gone')
    } catch (e) {
      showError(e?.stack ?? e?.message ?? String(e))
    }
  </script>
</body>
</html>`
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function getResourceRoots(document) {
  const roots = []
  // All workspace folders
  for (const f of vscode.workspace.workspaceFolders ?? []) roots.push(f.uri)
  // The workspace folder that contains this file
  const wsFolder = vscode.workspace.getWorkspaceFolder(document.uri)
  if (wsFolder && !roots.some(r => r.fsPath === wsFolder.uri.fsPath))
    roots.push(wsFolder.uri)
  // The file's own directory and its parent (catches peer sibling dirs)
  const dir    = vscode.Uri.file(path.dirname(document.uri.fsPath))
  const parent = vscode.Uri.file(path.dirname(dir.fsPath))
  roots.push(dir, parent)
  return roots
}

function updateStatusItem(editor) {
  if (!statusItem) return
  if (editor?.document?.languageId === 'javascript') {
    statusItem.text = panel ? '$(eye) NarrateJS' : '$(play) NarrateJS'
    statusItem.tooltip = panel
      ? 'NarrateJS preview is active — click to focus'
      : 'Click to open NarrateJS preview (Ctrl+Alt+N)'
    statusItem.show()
  } else {
    statusItem.hide()
  }
}

function randomNonce() {
  if (typeof crypto?.randomUUID === 'function') return crypto.randomUUID().replace(/-/g, '')
  let n = ''
  for (let i = 0; i < 32; i++)
    n += 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random()*62)]
  return n
}

module.exports = { activate, deactivate() {} }
