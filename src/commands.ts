import * as vscode from "vscode";
import * as browser from "./browser";
import { getLastUrl, setLastUrl } from "./state";

async function openBesideCurrentEditor(url: string): Promise<boolean> {
  const hadActiveEditor = vscode.window.activeTextEditor !== undefined;

  if (hadActiveEditor) {
    await vscode.commands.executeCommand("workbench.action.splitEditorRight");
  }

  return browser.openUrl(url);
}

export function registerCommands(context: vscode.ExtensionContext): void {
  context.subscriptions.push(
    vscode.commands.registerCommand("peekweb.toggle", () => toggle(context)),
    vscode.commands.registerCommand("peekweb.openUrl", () => promptAndOpenUrl(context)),
    vscode.commands.registerCommand("peekweb.resume", () => resume(context)),
    vscode.commands.registerCommand("peekweb.changeUrl", () => promptAndOpenUrl(context))
  );
}

async function toggle(context: vscode.ExtensionContext): Promise<void> {
  const lastUrl = getLastUrl(context.globalState);

  if (lastUrl) {
    await resume(context);
    return;
  }

  await promptAndOpenUrl(context);
}

async function promptAndOpenUrl(context: vscode.ExtensionContext): Promise<void> {
  if (!(await warnIfUnavailable())) {
    return;
  }

  const config = vscode.workspace.getConfiguration("peekweb");
  const defaultUrl = config.get<string>("defaultUrl", "");

  const input = await vscode.window.showInputBox({
    title: "PeekWeb: Open URL",
    prompt: "Enter the URL to open",
    placeHolder: "https://example.com",
    value: defaultUrl || undefined,
    validateInput: (value) => {
      const candidate = normalizeUrl(value);
      if (!browser.isValidUrl(candidate)) {
        return "Enter a valid http:// or https:// URL";
      }
      return undefined;
    },
  });

  if (!input) {
    return;
  }

  const url = normalizeUrl(input);
  if (!browser.isValidUrl(url)) {
    void vscode.window.showErrorMessage(`PeekWeb: "${input}" is not a valid URL.`);
    return;
  }

  const opened = await openBesideCurrentEditor(url);
  if (!opened) {
    void vscode.window.showErrorMessage(
      "PeekWeb: Could not open the integrated browser. Your VS Code version may not support it yet."
    );
    return;
  }

  await setLastUrl(context.globalState, url);
}

async function resume(context: vscode.ExtensionContext): Promise<void> {
  if (!(await warnIfUnavailable())) {
    return;
  }

  const lastUrl = getLastUrl(context.globalState);

  if (!lastUrl) {
    void vscode.window.showInformationMessage(
      'PeekWeb: There is no previous URL to resume. Use "Open URL" to start one.'
    );
    return;
  }

  const opened = await openBesideCurrentEditor(lastUrl);
  if (!opened) {
    void vscode.window.showErrorMessage(
      "PeekWeb: Could not open the integrated browser. Your VS Code version may not support it yet."
    );
  }
}

async function warnIfUnavailable(): Promise<boolean> {
  const available = await browser.isIntegratedBrowserAvailable();
  if (!available) {
    void vscode.window.showErrorMessage(
      "PeekWeb: The VS Code integrated browser is not available in this version of VS Code. Update VS Code to use PeekWeb."
    );
  }
  return available;
}

function normalizeUrl(input: string): string {
  const trimmed = input.trim();
  if (!/^[a-zA-Z][a-zA-Z\d+\-.]*:\/\//.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return trimmed;
}