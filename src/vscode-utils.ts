import * as vscode from 'vscode';
import { isBoundaryLine } from './parser';

export function getParagraphRange(document: vscode.TextDocument, position: vscode.Position): vscode.Range | null {
  let startLine = position.line;
  let endLine = position.line;

  while (startLine > 0) {
    const prevText = document.lineAt(startLine - 1).text.trim();
    if (prevText === '' || isBoundaryLine(prevText)) {
      break;
    }
    startLine--;
  }

  while (endLine < document.lineCount - 1) {
    const nextText = document.lineAt(endLine + 1).text.trim();
    if (nextText === '' || isBoundaryLine(nextText)) {
      break;
    }
    endLine++;
  }

  return new vscode.Range(
    new vscode.Position(startLine, 0),
    new vscode.Position(endLine, document.lineAt(endLine).text.length)
  );
}
