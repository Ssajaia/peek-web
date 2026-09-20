import * as vscode from "vscode";
import { getLastViewColumn, setLastViewColumn } from "./state";

const VIEW_TYPE = "peekweb.panel";

type BrowserMode = "welcome" | "site";

let panel: vscode.WebviewPanel | undefined;
let currentMode: BrowserMode = "welcome";
let currentUrl: string | undefined;

export function isOpen(): boolean {
  return panel !== undefined;
}

export function isValidUrl(input: string): boolean {
  try {
    const parsed = new URL(input);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function showPanel(
  context: vscode.ExtensionContext,
  options: { onOpenUrl: () => void; onResume: () => void }
): vscode.WebviewPanel {
  if (panel) {
    panel.reveal(panel.viewColumn);
    return panel;
  }

  const config = vscode.workspace.getConfiguration("peekweb");
  const defaultPosition = config.get<string>("defaultPosition", "beside");
  const rememberedColumn = getLastViewColumn(context.globalState);
  const column =
    rememberedColumn ??
    (defaultPosition === "active" ? vscode.ViewColumn.Active : vscode.ViewColumn.Beside);

  panel = vscode.window.createWebviewPanel(VIEW_TYPE, "PeekWeb", column, {
    enableScripts: true,
    retainContextWhenHidden: true,
    localResourceRoots: [],
  });

  panel.webview.onDidReceiveMessage((message) => {
    if (message?.type === "requestOpenUrl") {
      options.onOpenUrl();
    } else if (message?.type === "requestResume") {
      options.onResume();
    } else if (message?.type === "frameFailed") {
      vscode.window
        .showWarningMessage(
          `This page refused to display inside PeekWeb (it blocks embedding). Open it in your default browser instead?`,
          "Open Externally"
        )
        .then((choice) => {
          if (choice === "Open Externally" && currentUrl) {
            vscode.env.openExternal(vscode.Uri.parse(currentUrl));
          }
        });
    }
  });

  panel.onDidChangeViewState((e) => {
    if (e.webviewPanel.viewColumn !== undefined) {
      void setLastViewColumn(context.globalState, e.webviewPanel.viewColumn);
    }
  });

  panel.onDidDispose(() => {
    panel = undefined;
    currentMode = "welcome";
    currentUrl = undefined;
  });

  renderWelcome();
  return panel;
}

export function hidePanel(): void {
  panel?.dispose();
}

export function revealPanel(): void {
  panel?.reveal(panel.viewColumn);
}

export function renderWelcome(): void {
  if (!panel) {
    return;
  }
  currentMode = "welcome";
  currentUrl = undefined;
  panel.title = "PeekWeb";
  panel.webview.html = getWelcomeHtml();
}

export function renderSite(url: string): void {
  if (!panel) {
    return;
  }
  currentMode = "site";
  currentUrl = url;
  panel.title = safeHostnameLabel(url);
  panel.webview.html = getSiteHtml(url);
}

export function getCurrentMode(): BrowserMode {
  return currentMode;
}

export function getCurrentUrl(): string | undefined {
  return currentUrl;
}

function safeHostnameLabel(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return "PeekWeb";
  }
}

function getWelcomeHtml(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<style>
  body {
    font-family: var(--vscode-font-family);
    color: var(--vscode-foreground);
    background-color: var(--vscode-editor-background);
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100vh;
    margin: 0;
  }
  .container {
    text-align: center;
  }
  h1 {
    font-weight: 400;
    font-size: 1.4em;
    margin-bottom: 24px;
  }
  button {
    display: block;
    width: 200px;
    margin: 8px auto;
    padding: 8px 16px;
    font-size: 0.95em;
    color: var(--vscode-button-foreground);
    background-color: var(--vscode-button-background);
    border: none;
    border-radius: 2px;
    cursor: pointer;
  }
  button:hover {
    background-color: var(--vscode-button-hoverBackground);
  }
  button.secondary {
    color: var(--vscode-button-secondaryForeground);
    background-color: var(--vscode-button-secondaryBackground);
  }
  button.secondary:hover {
    background-color: var(--vscode-button-secondaryHoverBackground);
  }
</style>
</head>
<body>
  <div class="container">
    <h1>PeekWeb</h1>
    <button id="openUrl">Open URL</button>
    <button id="resume" class="secondary">Resume</button>
  </div>
  <script>
    const vscode = acquireVsCodeApi();
    document.getElementById("openUrl").addEventListener("click", () => {
      vscode.postMessage({ type: "requestOpenUrl" });
    });
    document.getElementById("resume").addEventListener("click", () => {
      vscode.postMessage({ type: "requestResume" });
    });
  </script>
</body>
</html>`;
}

function getSiteHtml(url: string): string {
  const escapedUrl = url.replace(/"/g, "&quot;");
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<style>
  html, body {
    margin: 0;
    padding: 0;
    height: 100%;
    overflow: hidden;
    background-color: var(--vscode-editor-background);
  }
  iframe {
    border: none;
    width: 100%;
    height: 100vh;
    display: block;
  }
</style>
</head>
<body>
  <iframe id="site" src="${escapedUrl}" sandbox="allow-scripts allow-forms allow-same-origin allow-popups allow-popups-to-escape-sandbox"></iframe>
  <script>
    const vscode = acquireVsCodeApi();
    const frame = document.getElementById("site");
    const failTimer = setTimeout(() => {
      vscode.postMessage({ type: "frameFailed" });
    }, 6000);
    frame.addEventListener("load", () => {
      clearTimeout(failTimer);
    });
  </script>
</body>
</html>`;
}
