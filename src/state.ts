import * as vscode from "vscode";

const LAST_URL_KEY = "peekweb.lastUrl";

export function getLastUrl(memento: vscode.Memento): string | undefined {
  return memento.get<string>(LAST_URL_KEY);
}

export async function setLastUrl(memento: vscode.Memento, url: string): Promise<void> {
  await memento.update(LAST_URL_KEY, url);
}