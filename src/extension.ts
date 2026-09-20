import * as vscode from "vscode";
import { registerCommands } from "./commands";

export function activate(context: vscode.ExtensionContext): void {
  registerCommands(context);

  const config = vscode.workspace.getConfiguration("peekweb");
  const openOnStartup = config.get<boolean>("openOnStartup", false);

  if (openOnStartup) {
    void vscode.commands.executeCommand("peekweb.resume");
  }
}

export function deactivate(): void {
  // No resources to dispose: PeekWeb no longer owns a panel or webview.
  // The integrated browser, if open, is owned and managed by VS Code itself.
}