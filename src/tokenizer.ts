import { Token } from './types';

export function tokenize(content: string): Token[] {
  content = content.replace(/[\s\u00A0]+/g, ' ').trim();

  const tokens: Token[] = [];
  let i = 0;

  while (i < content.length) {
    if (content[i] === '!') {
      const imageEnd = findImageEnd(content, i);
      if (imageEnd !== -1) {
        let endPos = imageEnd;
        while (endPos < content.length && /[,;:.!?)}\]]/.test(content[endPos])) {
          endPos++;
        }
        tokens.push({ type: 'image', text: content.substring(i, endPos) });
        i = endPos;
        if (i < content.length && content[i] === ' ') {
          i++;
        }
        continue;
      }
    }

    if (content[i] === '[') {
      const linkEnd = findLinkEnd(content, i);
      if (linkEnd !== -1) {
        let endPos = linkEnd;
        while (endPos < content.length && /[,;:.!?)}\]]/.test(content[endPos])) {
          endPos++;
        }
        tokens.push({ type: 'link', text: content.substring(i, endPos) });
        i = endPos;
        if (i < content.length && content[i] === ' ') {
          i++;
        }
        continue;
      }
    }

    if (content[i] === '`') {
      const codeEnd = findCodeEnd(content, i);
      if (codeEnd !== -1) {
        tokens.push({ type: 'inlineCode', text: content.substring(i, codeEnd) });
        i = codeEnd;
        if (i < content.length && content[i] === ' ') {
          i++;
        }
        continue;
      }
    }

    if (content[i] === '<') {
      const autoLinkEnd = findAutolinkEnd(content, i);
      if (autoLinkEnd !== -1) {
        tokens.push({ type: 'autolink', text: content.substring(i, autoLinkEnd) });
        i = autoLinkEnd;
        if (i < content.length && content[i] === ' ') {
          i++;
        }
        continue;
      }
    }

    const nextSpace = content.indexOf(' ', i);
    const wordEnd = nextSpace === -1 ? content.length : nextSpace;
    const word = content.substring(i, wordEnd);

    if (word.length > 0) {
      tokens.push({ type: 'word', text: word });
    }

    i = wordEnd === content.length ? wordEnd : wordEnd + 1;
  }

  return tokens;
}

function findImageEnd(text: string, start: number): number {
  if (start + 1 >= text.length || text[start + 1] !== '[') {
    return -1;
  }
  const linkEnd = findLinkEnd(text, start + 1);
  if (linkEnd === -1) {
    return -1;
  }
  return linkEnd;
}

function findLinkEnd(text: string, start: number): number {
  let depth = 0;
  let i = start;

  while (i < text.length) {
    if (text[i] === '[' && (i === 0 || text[i - 1] !== '\\')) {
      depth++;
    } else if (text[i] === ']' && (i === 0 || text[i - 1] !== '\\')) {
      depth--;
      if (depth === 0) {
        if (i + 1 < text.length && text[i + 1] === '(') {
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
            return j;
          }
        }
        return -1;
      }
    }
    i++;
  }

  return -1;
}

function findCodeEnd(text: string, start: number): number {
  if (start + 1 >= text.length) {
    return -1;
  }

  let backtickCount = 1;
  let i = start + 1;
  while (i < text.length && text[i] === '`') {
    backtickCount++;
    i++;
  }

  const searchPattern = '`'.repeat(backtickCount);
  const searchFrom = i;
  const endPos = text.indexOf(searchPattern, searchFrom);

  if (endPos === -1) {
    return -1;
  }

  return endPos + backtickCount;
}

function findAutolinkEnd(text: string, start: number): number {
  const closePos = text.indexOf('>', start + 1);
  if (closePos === -1) {
    return -1;
  }

  const inner = text.substring(start + 1, closePos);
  if (/^https?:\/\/|^www\./i.test(inner)) {
    return closePos + 1;
  }

  return -1;
}
