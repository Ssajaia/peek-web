# PeekWeb

Open VS Code's integrated browser without leaving your workspace.

## Usage

- Run **PeekWeb: Open Browser** (default shortcut `Ctrl+Alt+P` / `Cmd+Alt+P` on Mac) to split your editor and open a blank browser tab beside your code.
- Type the URL you want directly into the browser's own address bar — PeekWeb doesn't prompt for one.
- Run **PeekWeb: Clear Browser Data** to reset PeekWeb's stored state.

## Commands

| Command | Description |
|---|---|
| `PeekWeb: Open Browser` | Splits the editor and opens a blank tab in VS Code's integrated browser. |
| `PeekWeb: Clear Browser Data` | Clears PeekWeb's internally stored data. |

## How it works

PeekWeb does not render web pages itself. It delegates entirely to VS Code's own **Integrated Browser** — a real, out-of-process Chromium browser surface built into VS Code (`View > Browser`, or `Browser: Open Integrated Browser`). It is not a Webview and not an iframe, so normal sites — including ones that refuse iframe embedding — load and behave like they would in any browser.

PeekWeb's only role is convenience: it splits your editor and triggers VS Code's browser open command so you don't have to do it manually.

## Known limitations

- **No true toggle.** There is no extension API to detect whether a browser tab is already open, or to close/hide one. `PeekWeb: Open Browser` always opens a new split and a new tab.
- **No URL pre-fill from the command.** VS Code doesn't expose a documented way for extensions to hand a URL to a *specific new tab* reliably across versions, so PeekWeb opens a blank tab and lets you type the URL directly into the browser's address bar.
- **DRM-protected video does not play.** Plain, unencrypted video works fine, but sites relying on Encrypted Media Extensions (YouTube, Netflix, Spotify's web player, etc.) fail to start playback. This is because the underlying VS Code browser build does not include the licensed Widevine CDM component. This is a limitation of VS Code's Integrated Browser itself — PeekWeb has no control over the browser's codec or DRM stack.
- **Experimental feature dependency.** The Integrated Browser is new and labeled experimental by VS Code. PeekWeb checks for the required commands before acting and shows an error message rather than failing silently if they aren't available.

## Version requirements

This extension declares `"vscode": "^1.106.0"` as its minimum version. The Integrated Browser may still not be present on a given build even at that version, since it's an evolving experimental feature.

## VSCodium compatibility

The Integrated Browser's implementation lives in the open-source `microsoft/vscode` repository, so VSCodium builds should eventually include it once they pick up the corresponding upstream release. Because the feature is new and experimental, VSCodium release timing may lag, and there's no guarantee the relevant commands exist in any given VSCodium build. PeekWeb's availability check treats this the same as an unsupported VS Code version.

## Security

PeekWeb only ever calls VS Code's own commands; it does not embed, proxy, or render any page content itself, and has no ability to bypass CSP, `X-Frame-Options`, CORS, or certificate validation — those are enforced entirely by VS Code's browser implementation.

## Development

```bash
npm install
npm run compile
```

Press `F5` to launch an Extension Development Host with PeekWeb loaded. Note that testing requires a VS Code build with the Integrated Browser available; older or stable-channel builds may not have it yet.

## Project structure

```
src/
  extension.ts   activation
  commands.ts     command implementations (open browser, clear data)
  browser.ts      calls into VS Code's integrated browser commands
  state.ts        persisted state helpers
```