import * as vscode from "vscode";
import * as browser from "./browser";
import { clearLastUrl } from "./state";

async function openBesideCurrentEditor(): Promise<boolean> {
  const hadActiveEditor = vscode.window.activeTextEditor !== undefined;

  if (hadActiveEditor) {
    await vscode.commands.executeCommand("workbench.action.splitEditorRight");
  }

  return browser.openBlank();
}

export function registerCommands(context: vscode.ExtensionContext): void {
  context.subscriptions.push(
    vscode.commands.registerCommand("peekweb.openBrowser", () => openBrowser()),
    vscode.commands.registerCommand("peekweb.clearData", () => clearData(context))
  );
}

async function openBrowser(): Promise<void> {
  const available = await browser.isIntegratedBrowserAvailable();
  if (!available) {
    void vscode.window.showErrorMessage(
      "PeekWeb: The VS Code integrated browser is not available in this version of VS Code. Update VS Code to use PeekWeb."
    );
    return;
  }

  const opened = await openBesideCurrentEditor();
  if (!opened) {
    void vscode.window.showErrorMessage(
      "PeekWeb: Could not open the integrated browser. Your VS Code version may not support it yet."
    );
  }
}

async function clearData(context: vscode.ExtensionContext): Promise<void> {
  await clearLastUrl(context.globalState);
  void vscode.window.showInformationMessage("PeekWeb: Browser data cleared.");
}