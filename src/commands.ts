import * as vscode from "vscode";
import * as browser from "./browser";
import { getLastUrl, hasUsedBefore, setLastUrl } from "./state";

export function registerCommands(context: vscode.ExtensionContext): void {
  context.subscriptions.push(
    vscode.commands.registerCommand("peekweb.toggle", () => toggle(context)),
    vscode.commands.registerCommand("peekweb.openUrl", () => promptAndOpenUrl(context)),
    vscode.commands.registerCommand("peekweb.resume", () => resume(context)),
    vscode.commands.registerCommand("peekweb.changeUrl", () => promptAndOpenUrl(context))
  );
}

function toggle(context: vscode.ExtensionContext): void {
  if (browser.isOpen()) {
    browser.hidePanel();
    return;
  }

  browser.showPanel(context, {
    onOpenUrl: () => promptAndOpenUrl(context),
    onResume: () => resume(context),
  });
}

async function promptAndOpenUrl(context: vscode.ExtensionContext): Promise<void> {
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

  ensurePanelOpen(context);
  browser.renderSite(url);
  await setLastUrl(context.globalState, url);
}

async function resume(context: vscode.ExtensionContext): Promise<void> {
  const lastUrl = getLastUrl(context.globalState);

  if (!lastUrl) {
    if (!hasUsedBefore(context.globalState)) {
      void vscode.window.showInformationMessage(
        "PeekWeb: There is no previous session to resume yet. Use \"Open URL\" to start one."
      );
    } else {
      void vscode.window.showInformationMessage("PeekWeb: No previous URL was found.");
    }
    ensurePanelOpen(context);
    return;
  }

  ensurePanelOpen(context);
  browser.renderSite(lastUrl);
}

function ensurePanelOpen(context: vscode.ExtensionContext): void {
  if (!browser.isOpen()) {
    browser.showPanel(context, {
      onOpenUrl: () => promptAndOpenUrl(context),
      onResume: () => resume(context),
    });
  } else {
    browser.revealPanel();
  }
}

function normalizeUrl(input: string): string {
  const trimmed = input.trim();
  if (!/^[a-zA-Z][a-zA-Z\d+\-.]*:\/\//.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return trimmed;
}
