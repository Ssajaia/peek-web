# PeekWeb

A lightweight, dockable browser panel inside VS Code. Open a webpage next to your code without leaving your editor or switching apps.

## Usage

- Run **PeekWeb: Toggle** (default shortcut `Ctrl+Alt+P` / `Cmd+Alt+P` on Mac) to show or hide the panel.
- On first open you'll see two choices:
  - **Open URL** — prompts for a URL and opens it.
  - **Resume** — reopens the last URL you viewed. If there's no previous session, PeekWeb tells you instead of failing silently.
- **PeekWeb: Change URL** lets you load a different page in an already-open panel.
- Toggling again while PeekWeb is open hides it; toggling once more restores it in the same place.

## Commands

| Command | Description |
|---|---|
| `PeekWeb: Toggle` | Show/hide the panel. Primary interaction. |
| `PeekWeb: Open URL` | Prompt for a URL and open it. |
| `PeekWeb: Resume` | Reopen the last-used URL. |
| `PeekWeb: Change URL` | Load a new URL in the current panel. |

## Settings

| Setting | Description | Default |
|---|---|---|
| `peekweb.defaultUrl` | Pre-filled in the URL prompt; used by startup auto-open. | `""` |
| `peekweb.defaultPosition` | `"beside"` or `"active"` — where the panel opens relative to your editor. | `"beside"` |
| `peekweb.openOnStartup` | Automatically resume the last session when VS Code starts. | `false` |

## How it renders pages

PeekWeb is built on VS Code's Webview API, hosting the target page inside a sandboxed `iframe`. This is the same general approach VS Code's own built-in "Simple Browser" extension uses, and it lets normal page JavaScript, CSS, cookies, and local storage work.

**Known limitation:** VS Code Webviews cannot host a true embedded browser process (like Electron's `<webview>` tag) — that API isn't available to extensions. As a result, some sites that send `X-Frame-Options` or a `Content-Security-Policy: frame-ancestors` header (banking sites, many login pages, some SPAs) will refuse to render inside PeekWeb, the same way they'd refuse to render in any iframe on any website. This is enforced by the target site's own security policy, not something PeekWeb can or should bypass — doing so would mean disabling legitimate browser security protections.

When a page fails to load within a few seconds, PeekWeb shows a notification offering to open it in your system's default browser instead.

If a future version needs full parity with sites that block framing, the next step would be an out-of-process embedded browser (e.g., driving a headless/real Chromium instance and streaming its output), which is a substantially larger architecture than a Webview-based panel and was intentionally out of scope for this first version.

## Development

```bash
npm install
npm run compile
```

Then press `F5` in VS Code to launch an Extension Development Host with PeekWeb loaded.

## Project structure

```
src/
  extension.ts   activation and startup behavior
  commands.ts     command implementations (toggle, open, resume, change)
  browser.ts      webview panel lifecycle and HTML rendering
  state.ts        persisted last-URL / view-column state
```
