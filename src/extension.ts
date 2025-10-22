import * as vscode from 'vscode';

// Cached regex patterns
const NUMBERED_LIST_PATTERN = /^(\s*)(\d+\.\s)/;
const BULLET_PATTERN = /^(\s*)([*-]\s)/;
const LIST_ITEM_PATTERN = /^\s*(\d+\.|-|\*)\s/;
const URL_PATTERN = /^(https?:\/\/|www\.)/i;
const PUNCTUATION_PATTERN = /^[,;:.!?)}\]]+$/;
const TRAILING_PUNCTUATION_PATTERN = /^[,;:.!?)}\]]+$/; // Punctuation that attaches to previous word
const LEADING_PUNCTUATION_PATTERN = /^[({[]+$/; // Punctuation that needs space before

export function activate(context: vscode.ExtensionContext) {
    let disposable = vscode.commands.registerCommand('markdown-hardwrap.wrapParagraph', () => {
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            return;
        }

        // Only run on markdown files
        if (editor.document.languageId !== 'markdown') {
            vscode.window.showInformationMessage('This command only works on Markdown files');
            return;
        }

        const config = vscode.workspace.getConfiguration('editor');
        const wrapColumn = config.get<number>('wordWrapColumn', 80);

        const document = editor.document;
        const selection = editor.selection;

        // Get the paragraph at cursor or selection
        const paragraph = getParagraphRange(document, selection.start);
        if (!paragraph) {
            return;
        }

        const text = document.getText(paragraph);

        const wrappedText = wrapText(text, wrapColumn);

        editor.edit(editBuilder => {
            editBuilder.replace(paragraph, wrappedText);
        });
    });

    context.subscriptions.push(disposable);
}

function getParagraphRange(document: vscode.TextDocument, position: vscode.Position): vscode.Range | null {
    let startLine = position.line;
    let endLine = position.line;

    // Find start of paragraph (go up until blank line or document start)
    while (startLine > 0) {
        const lineText = document.lineAt(startLine - 1).text.trim();
        if (lineText === '') {
            break;
        }
        startLine--;
    }

    // Find end of paragraph (go down until blank line or document end)
    while (endLine < document.lineCount - 1) {
        const lineText = document.lineAt(endLine + 1).text.trim();
        if (lineText === '') {
            break;
        }
        endLine++;
    }

    return new vscode.Range(
        new vscode.Position(startLine, 0),
        new vscode.Position(endLine, document.lineAt(endLine).text.length)
    );
}

interface Token {
    type: 'word' | 'link';
    text: string;
}

interface IndentInfo {
    firstLineIndent: string;
    subsequentIndent: string;
}

function detectIndentation(text: string): IndentInfo {
    // Check for numbered list pattern: optional whitespace + number + dot + space
    const numberedListMatch = text.match(NUMBERED_LIST_PATTERN);

    if (numberedListMatch) {
        const leadingWhitespace = numberedListMatch[1];
        const numberPrefix = numberedListMatch[2];

        return {
            firstLineIndent: leadingWhitespace,
            subsequentIndent: leadingWhitespace + ' '.repeat(numberPrefix.length)
        };
    }

    // Check for bullet point pattern: optional whitespace + (* or -) + space
    const bulletMatch = text.match(BULLET_PATTERN);

    if (bulletMatch) {
        const leadingWhitespace = bulletMatch[1];

        return {
            firstLineIndent: leadingWhitespace,
            subsequentIndent: leadingWhitespace + '  ' // 2 additional spaces for bullet continuation
        };
    }

    // Regular indentation: just preserve leading whitespace
    const leadingWhitespaceMatch = text.match(/^(\s*)/);
    const indent = leadingWhitespaceMatch ? leadingWhitespaceMatch[1] : '';

    return {
        firstLineIndent: indent,
        subsequentIndent: indent
    };
}

function tokenize(text: string): Token[] {
    // Normalize whitespace first
    text = text.replace(/\s+/g, ' ').trim();

    const tokens: Token[] = [];
    let i = 0;

    while (i < text.length) {
        // Check for markdown link starting with [
        if (text[i] === '[') {
            const linkEnd = findLinkEnd(text, i);
            if (linkEnd !== -1) {
                // Found a complete link - check if followed by punctuation
                let endPos = linkEnd;

                // Include any trailing punctuation with the link
                while (endPos < text.length && /[,;:.!?)}\]]/.test(text[endPos])) {
                    endPos++;
                }

                tokens.push({
                    type: 'link',
                    text: text.substring(i, endPos)
                });
                i = endPos;
                // Skip trailing space if present
                if (i < text.length && text[i] === ' ') {
                    i++;
                }
                continue;
            }
        }

        // Regular word - find next space or end
        const nextSpace = text.indexOf(' ', i);
        const wordEnd = nextSpace === -1 ? text.length : nextSpace;
        const word = text.substring(i, wordEnd);

        if (word.length > 0) {
            tokens.push({
                type: 'word',
                text: word
            });
        }

        i = wordEnd === text.length ? wordEnd : wordEnd + 1;
    }

    return tokens;
}

function findLinkEnd(text: string, start: number): number {
    // Find matching ] for the [
    let depth = 0;
    let i = start;

    // Find the closing ]
    while (i < text.length) {
        if (text[i] === '[' && (i === 0 || text[i - 1] !== '\\')) {
            depth++;
        } else if (text[i] === ']' && (i === 0 || text[i - 1] !== '\\')) {
            depth--;
            if (depth === 0) {
                // Found closing ], check for (
                if (i + 1 < text.length && text[i + 1] === '(') {
                    // Find matching )
                    let parenDepth = 1;
                    let j = i + 2;
                    while (j < text.length && parenDepth > 0) {
                        if (text[j] === '(' && text[j - 1] !== '\\') {
                            parenDepth++;
                        } else if (text[j] === ')' && text[j - 1] !== '\\') {
                            parenDepth--;
                        }
                        j++;
                    }
                    if (parenDepth === 0) {
                        return j; // Return position after )
                    }
                }
                return -1; // ] not followed by (url)
            }
        }
        i++;
    }

    return -1; // No matching ]
}

function wrapText(text: string, wrapColumn: number): string {
    // Edge case: validate wrapColumn
    if (wrapColumn <= 0) {
        return text; // Invalid wrap column, return unchanged
    }

    // Edge case: empty or whitespace-only text
    if (!text || text.trim().length === 0) {
        return text;
    }

    // Split text into lines to check if we have multiple list items
    const lines = text.split('\n');

    // Check if we have multiple list items (numbered or bulleted)
    const hasMultipleListItems = lines.filter(line => LIST_ITEM_PATTERN.test(line)).length > 1;

    if (hasMultipleListItems) {
        // Process each list item separately
        const wrappedItems: string[] = [];
        let currentItem = '';

        for (const line of lines) {
            if (LIST_ITEM_PATTERN.test(line)) {
                // This is a new list item
                if (currentItem) {
                    // Wrap the previous item
                    wrappedItems.push(wrapParagraph(currentItem, wrapColumn));
                }
                currentItem = line;
            } else {
                // Continuation of current item
                currentItem += (currentItem ? '\n' : '') + line;
            }
        }

        // Don't forget the last item
        if (currentItem) {
            wrappedItems.push(wrapParagraph(currentItem, wrapColumn));
        }

        return wrappedItems.join('\n');
    } else {
        // Single paragraph or single list item - wrap normally
        return wrapParagraph(text, wrapColumn);
    }
}

function shouldSkipWrapping(text: string, tokens: Token[], wrapColumn: number): boolean {
    // Check if there's a long URL or link
    const hasLongUrlOrLink = tokens.some(token => {
        if (token.text.length <= wrapColumn) {
            return false;
        }

        // Check if it's a link
        if (token.type === 'link') {
            return true;
        }

        // Check if it's a URL (word that starts with http://, https://, or www.)
        if (token.type === 'word' && URL_PATTERN.test(token.text)) {
            return true;
        }

        return false;
    });

    if (!hasLongUrlOrLink) {
        return false; // No long URL/link, can wrap normally
    }

    // There is a long URL/link. Check if the line is a list item
    const listPrefixMatch = text.trim().match(LIST_ITEM_PATTERN);

    if (!listPrefixMatch) {
        return false; // Not a list item, can wrap normally
    }

    // It's a list item with a long URL/link
    // Check if tokens.length === 1, meaning ONLY the URL/link (no other text)
    if (tokens.length === 1) {
        return true; // Only prefix + long URL/link, don't wrap
    }

    // More than one token - allow wrapping
    return false;
}

function wrapParagraph(text: string, wrapColumn: number): string {
    // Edge case: validate wrapColumn
    if (wrapColumn <= 0) {
        return text; // Invalid wrap column, return unchanged
    }

    // Edge case: empty or whitespace-only text
    if (!text || text.trim().length === 0) {
        return text;
    }

    // Detect indentation before processing
    const indentInfo = detectIndentation(text);

    // Strip the original indentation for tokenization
    let strippedText = text.trim();

    // Also strip the list prefix if present, so it doesn't get tokenized
    let listPrefix = '';
    const listPrefixMatch = strippedText.match(LIST_ITEM_PATTERN);
    if (listPrefixMatch) {
        listPrefix = listPrefixMatch[0]; // Save the prefix (e.g., "- " or "1. ")
        strippedText = strippedText.substring(listPrefixMatch[0].length);
    }

    const tokens = tokenize(strippedText);

    // Edge case: no tokens (empty content after stripping)
    if (tokens.length === 0) {
        return text;
    }

    // Check if we should skip wrapping this line
    if (shouldSkipWrapping(text, tokens, wrapColumn)) {
        return text; // Return original text unchanged
    }

    const lines: string[] = [];
    let currentLine = '';
    let isFirstLine = true;

    for (let i = 0; i < tokens.length; i++) {
        const token = tokens[i];

        // Determine the indent and prefix for this line
        const lineIndent = isFirstLine ? indentInfo.firstLineIndent : indentInfo.subsequentIndent;
        const prefix = isFirstLine ? listPrefix : '';

        if (currentLine.length === 0) {
            // Start of a new line - always add the token even if it exceeds wrap column
            currentLine = token.text;
        } else {
            // Check if this token is trailing punctuation (should attach without space)
            const isTrailingPunctuation = TRAILING_PUNCTUATION_PATTERN.test(token.text);

            // Calculate length including the indent and list prefix that will be applied
            const spaceNeeded = isTrailingPunctuation ? 0 : 1;
            const lengthWithToken = lineIndent.length + prefix.length + currentLine.length + spaceNeeded + token.text.length;

            if (lengthWithToken <= wrapColumn) {
                // Token fits on current line
                if (isTrailingPunctuation) {
                    currentLine += token.text; // No space before trailing punctuation
                } else {
                    currentLine += ' ' + token.text;
                }
            } else {
                // Token doesn't fit - check if it's punctuation
                const isPunctuation = PUNCTUATION_PATTERN.test(token.text);

                if (isPunctuation) {
                    // Keep punctuation with previous line even if it exceeds wrap column
                    if (isTrailingPunctuation) {
                        currentLine += token.text; // No space before trailing punctuation
                    } else {
                        currentLine += ' ' + token.text;
                    }
                } else {
                    // Token doesn't fit, finish current line and start new one
                    lines.push(lineIndent + prefix + currentLine);
                    currentLine = token.text;
                    isFirstLine = false;
                }
            }
        }
    }

    if (currentLine.length > 0) {
        const lineIndent = isFirstLine ? indentInfo.firstLineIndent : indentInfo.subsequentIndent;
        const prefix = isFirstLine ? listPrefix : '';
        lines.push(lineIndent + prefix + currentLine);
    }

    return lines.join('\n');
}

export function deactivate() { }