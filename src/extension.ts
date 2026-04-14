import * as vscode from 'vscode';
import { getParagraphRange } from './vscode-utils';
import { parseParagraph, hasMultipleListItems, splitListItems, hasMultipleDefinitionListItems, splitDefinitionListItems, isSingleDefinitionListItem, parseSingleDefinitionListItem, getEffectiveWrapColumn } from './parser';
import { wrap } from './wrapper';
import { formatParagraph } from './formatter';
import { WrapOptions } from './types';
import { tokenize } from './tokenizer';

export function activate(context: vscode.ExtensionContext) {
  const disposable = vscode.commands.registerCommand('markdown-hardwrap.wrapParagraph', () => {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
      return;
    }

    if (editor.document.languageId !== 'markdown') {
      vscode.window.showInformationMessage('This command only works on Markdown files');
      return;
    }

    const config = vscode.workspace.getConfiguration('editor');
    const hardwrapConfig = vscode.workspace.getConfiguration('markdownHardwrap');
    const configuredWrapColumn = hardwrapConfig.get<number>('wrapColumn', 0);
    const wrapColumn = configuredWrapColumn > 0 ? configuredWrapColumn : config.get<number>('wordWrapColumn', 80);
    const newLineForEachSentence = hardwrapConfig.get<boolean>('newLineForEachSentence', false);

    const document = editor.document;
    const selection = editor.selection;

    const paragraphRange = getParagraphRange(document, selection.start);
    if (!paragraphRange) {
      return;
    }

    const text = document.getText(paragraphRange);

    let wrappedText: string;
    if (isSingleDefinitionListItem(text)) {
      const parsed = parseSingleDefinitionListItem(text);
      if (parsed) {
        const definitionTokens = tokenize(parsed.definitionContent.replace(/\s+/g, ' ').trim());
        const termParagraph = parseParagraph(parsed.term);
        const effectiveColumn = Math.max(20, getEffectiveWrapColumn(termParagraph.prefix, wrapColumn));
        const wrapOptions: WrapOptions = { wrapColumn: effectiveColumn, newLineForEachSentence };
        const wrappedDefinitionLines = wrap(definitionTokens, wrapOptions);
        const wrappedLines = [parsed.term, ': ' + wrappedDefinitionLines[0]];
        for (let i = 1; i < wrappedDefinitionLines.length; i++) {
          wrappedLines.push('  ' + wrappedDefinitionLines[i]);
        }
        wrappedText = wrappedLines.join('\n');
      } else {
        const paragraph = parseParagraph(text);
        const effectiveColumn = Math.max(20, getEffectiveWrapColumn(paragraph.prefix, wrapColumn));
        const wrapOptions: WrapOptions = { wrapColumn: effectiveColumn, newLineForEachSentence };
        const wrappedLines = wrap(paragraph.tokens, wrapOptions);
        wrappedText = formatParagraph(paragraph, wrappedLines);
      }
    } else if (hasMultipleDefinitionListItems(text)) {
      const items = splitDefinitionListItems(text);
      const wrappedItems = items.map(item => {
        const paragraph = parseParagraph(item);
        const effectiveColumn = Math.max(20, getEffectiveWrapColumn(paragraph.prefix, wrapColumn));
        const wrapOptions: WrapOptions = { wrapColumn: effectiveColumn, newLineForEachSentence };
        const wrappedLines = wrap(paragraph.tokens, wrapOptions);
        return formatParagraph(paragraph, wrappedLines);
      });
      wrappedText = wrappedItems.join('\n');
    } else if (hasMultipleListItems(text)) {
      const items = splitListItems(text);
      const wrappedItems = items.map(item => {
        const paragraph = parseParagraph(item);
        const effectiveColumn = Math.max(20, getEffectiveWrapColumn(paragraph.prefix, wrapColumn));
        const wrapOptions: WrapOptions = { wrapColumn: effectiveColumn, newLineForEachSentence };
        const wrappedLines = wrap(paragraph.tokens, wrapOptions);
        return formatParagraph(paragraph, wrappedLines);
      });
      wrappedText = wrappedItems.join('\n');
    } else {
      const paragraph = parseParagraph(text);
      const effectiveColumn = Math.max(20, getEffectiveWrapColumn(paragraph.prefix, wrapColumn));
      const wrapOptions: WrapOptions = { wrapColumn: effectiveColumn, newLineForEachSentence };
      const wrappedLines = wrap(paragraph.tokens, wrapOptions);
      wrappedText = formatParagraph(paragraph, wrappedLines);
    }

    editor.edit(editBuilder => {
      editBuilder.replace(paragraphRange, wrappedText);
    });
  });

  context.subscriptions.push(disposable);
}

export function deactivate() { }
