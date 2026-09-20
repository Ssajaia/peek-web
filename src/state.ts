import * as vscode from "vscode";

const LAST_URL_KEY = "peekweb.lastUrl";
const HAS_USED_KEY = "peekweb.hasUsed";
const VIEW_COLUMN_KEY = "peekweb.lastViewColumn";

export function getLastUrl(memento: vscode.Memento): string | undefined {
  return memento.get<string>(LAST_URL_KEY);
}

export async function setLastUrl(memento: vscode.Memento, url: string): Promise<void> {
  await memento.update(LAST_URL_KEY, url);
  await memento.update(HAS_USED_KEY, true);
}

export function hasUsedBefore(memento: vscode.Memento): boolean {
  return memento.get<boolean>(HAS_USED_KEY, false);
}

export function getLastViewColumn(memento: vscode.Memento): vscode.ViewColumn | undefined {
  return memento.get<vscode.ViewColumn>(VIEW_COLUMN_KEY);
}

export async function setLastViewColumn(memento: vscode.Memento, column: vscode.ViewColumn): Promise<void> {
  await memento.update(VIEW_COLUMN_KEY, column);
}
