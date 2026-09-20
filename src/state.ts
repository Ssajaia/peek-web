import * as vscode from "vscode";

const LAST_URL_KEY = "peekweb.lastUrl";

export async function clearLastUrl(memento: vscode.Memento): Promise<void> {
  await memento.update(LAST_URL_KEY, undefined);
}