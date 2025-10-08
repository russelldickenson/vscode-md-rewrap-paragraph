import * as vscode from 'vscode';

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
        
        // Debug: Show what we're processing
        console.log('=== MARKDOWN HARDWRAP DEBUG v2 ===');
        console.log('Wrap column:', wrapColumn);
        console.log('Input length:', text.length);
        console.log('Input:', text.substring(0, 100) + '...');
        
        const wrappedText = wrapParagraph(text, wrapColumn);
        
        console.log('Output:', wrappedText.substring(0, 100) + '...');
        console.log('=== END DEBUG ===');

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
                // Found a complete link
                tokens.push({
                    type: 'link',
                    text: text.substring(i, linkEnd)
                });
                i = linkEnd;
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
        if (text[i] === '[' && (i === 0 || text[i-1] !== '\\')) {
            depth++;
        } else if (text[i] === ']' && (i === 0 || text[i-1] !== '\\')) {
            depth--;
            if (depth === 0) {
                // Found closing ], check for (
                if (i + 1 < text.length && text[i + 1] === '(') {
                    // Find matching )
                    let parenDepth = 1;
                    let j = i + 2;
                    while (j < text.length && parenDepth > 0) {
                        if (text[j] === '(' && text[j-1] !== '\\') {
                            parenDepth++;
                        } else if (text[j] === ')' && text[j-1] !== '\\') {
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

function wrapParagraph(text: string, wrapColumn: number): string {
    const tokens = tokenize(text);
    const lines: string[] = [];
    let currentLine = '';
    
    for (const token of tokens) {
        if (currentLine.length === 0) {
            // Start of a new line - always add the token even if it exceeds wrap column
            // (this handles cases where a single token like a long link is longer than the column)
            currentLine = token.text;
        } else {
            const lengthWithToken = currentLine.length + 1 + token.text.length;
            
            if (lengthWithToken <= wrapColumn) {
                // Token fits on current line
                currentLine += ' ' + token.text;
            } else {
                // Token doesn't fit, start new line
                lines.push(currentLine);
                currentLine = token.text;
            }
        }
    }
    
    if (currentLine.length > 0) {
        lines.push(currentLine);
    }
    
    return lines.join('\n');
}

export function deactivate() {}