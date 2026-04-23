import { Token, WrapOptions } from './types';

const SENTENCE_END_RE = /[.!?]$/;
const URL_RE = /^(https?:\/\/|www\.)/i;
const PUNCTUATION_START_RE = /^[,;:!?.)\]>'"]/;

export function wrap(tokens: Token[], options: WrapOptions): string[] {
  const { wrapColumn, newLineForEachSentence } = options;

  if (wrapColumn <= 0 || tokens.length === 0) {
    return tokens.map(t => t.text);
  }

  if (shouldSkipWrapping(tokens, wrapColumn)) {
    return tokens.map(t => t.text);
  }

  const lines: string[] = [];
  let currentLine = '';

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];

    if (currentLine.length === 0) {
      currentLine = token.text;
    } else {
      const lengthWithToken = currentLine.length + 1 + token.text.length;
      const shouldBreakForSentence = newLineForEachSentence && SENTENCE_END_RE.test(token.text);

      if (lengthWithToken <= wrapColumn && !shouldBreakForSentence) {
        if (PUNCTUATION_START_RE.test(token.text)) {
          currentLine += token.text;
        } else {
          currentLine += ' ' + token.text;
        }
      } else if (shouldBreakForSentence) {
        currentLine += ' ' + token.text;
        lines.push(currentLine);
        currentLine = '';
      } else {
        lines.push(currentLine);
        currentLine = token.text;
      }
    }
  }

  if (currentLine.length > 0) {
    lines.push(currentLine);
  }

  return lines;
}

function shouldSkipWrapping(tokens: Token[], wrapColumn: number): boolean {
  if (tokens.length !== 1) {
    return false;
  }

  const token = tokens[0];
  if (token.text.length <= wrapColumn) {
    return false;
  }

  if (token.type === 'link' || token.type === 'image') {
    return true;
  }

  if (token.type === 'word' && URL_RE.test(token.text)) {
    return true;
  }

  return false;
}