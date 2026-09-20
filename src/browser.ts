import * as vscode from "vscode";

const INTEGRATED_BROWSER_OPEN_COMMAND = "workbench.action.browser.open";
const SIMPLE_BROWSER_API_OPEN_COMMAND = "simpleBrowser.api.open";

export async function isIntegratedBrowserAvailable(): Promise<boolean> {
  const commands = await vscode.commands.getCommands(true);
  return commands.includes(INTEGRATED_BROWSER_OPEN_COMMAND) || commands.includes(SIMPLE_BROWSER_API_OPEN_COMMAND);
}

export function isValidUrl(input: string): boolean {
  try {
    const parsed = new URL(input);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export async function openUrl(url: string): Promise<boolean> {
  const commands = await vscode.commands.getCommands(true);

  if (commands.includes(SIMPLE_BROWSER_API_OPEN_COMMAND)) {
    await vscode.commands.executeCommand(SIMPLE_BROWSER_API_OPEN_COMMAND, vscode.Uri.parse(url));
    return true;
  }

  if (commands.includes(INTEGRATED_BROWSER_OPEN_COMMAND)) {
    await vscode.commands.executeCommand(INTEGRATED_BROWSER_OPEN_COMMAND, vscode.Uri.parse(url));
    return true;
  }

  return false;
}