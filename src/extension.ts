import * as vscode from "vscode";
import { registerCommands } from "./commands";
import * as browser from "./browser";
import { getLastUrl } from "./state";

export function activate(context: vscode.ExtensionContext): void {
  registerCommands(context);

  const config = vscode.workspace.getConfiguration("peekweb");
  const openOnStartup = config.get<boolean>("openOnStartup", false);

  if (openOnStartup) {
    const lastUrl = getLastUrl(context.globalState);
    if (lastUrl) {
      browser.showPanel(context, {
        onOpenUrl: () => vscode.commands.executeCommand("peekweb.openUrl"),
        onResume: () => vscode.commands.executeCommand("peekweb.resume"),
      });
      browser.renderSite(lastUrl);
    }
  }
}

export function deactivate(): void {
  browser.hidePanel();
}
