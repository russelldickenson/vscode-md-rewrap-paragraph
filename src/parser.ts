import { Prefix, Paragraph, IndentInfo } from './types';
import { tokenize } from './tokenizer';

const BLOCKQUOTE_RE = /^(>+\s*)/;
const ALERT_RE = /^\s*>+\s*\[!(note|tip|important|warning|caution|disclaimer)\]\s*$/i;
const NUMBERED_LIST_RE = /^(\d+\.\s)/;
const BULLET_LIST_RE = /^([-*]\s)/;
const DEFINITION_LIST_RE = /^(:\s)/;
const LIST_ITEM_RE = /^\s*(\d+\.|-|\*|:)\s/;
const REGULAR_LIST_ITEM_RE = /^\s*(\d+\.|-|\*)\s/;
const HEADING_RE = /^#{1,6}\s/;
const HR_RE = /^(?:[-*_]\s*){3,}$/;
const CODE_FENCE_RE = /^`{3,}/;
const HTML_BLOCK_RE = /^<(?:div|p|table|ul|ol|pre|blockquote|h[1-6]|hr|br|img|code|script|style)\b/i;

export function isBoundaryLine(text: string): boolean {
  return HEADING_RE.test(text)
    || HR_RE.test(text)
    || CODE_FENCE_RE.test(text)
    || HTML_BLOCK_RE.test(text);
}

export function parsePrefix(line: string): { prefix: Prefix; remainder: string } {
  let remaining = line;
  const prefix: Prefix = { indent: '', blockquote: '', listMarker: '' };

  const indentMatch = remaining.match(/^(\s*)/);
  if (indentMatch) {
    prefix.indent = indentMatch[1];
    remaining = remaining.substring(indentMatch[1].length);
  }

  const bqMatch = remaining.match(BLOCKQUOTE_RE);
  if (bqMatch) {
    prefix.blockquote = bqMatch[1];
    remaining = remaining.substring(bqMatch[1].length);
  }

  const defMatch = remaining.match(DEFINITION_LIST_RE);
  if (defMatch) {
    prefix.listMarker = defMatch[1];
    remaining = remaining.substring(defMatch[1].length);
    return { prefix, remainder: remaining };
  }

  const numMatch = remaining.match(NUMBERED_LIST_RE);
  if (numMatch) {
    prefix.listMarker = numMatch[1];
    remaining = remaining.substring(numMatch[1].length);
    return { prefix, remainder: remaining };
  }

  const bulletMatch = remaining.match(BULLET_LIST_RE);
  if (bulletMatch) {
    prefix.listMarker = bulletMatch[1];
    remaining = remaining.substring(bulletMatch[1].length);
    return { prefix, remainder: remaining };
  }

  return { prefix, remainder: remaining };
}

export function computeIndentInfo(prefix: Prefix): IndentInfo {
  const baseIndent = prefix.indent + prefix.blockquote;

  if (prefix.listMarker) {
    const numMatch = prefix.listMarker.match(/^(\d+)\.\s/);
    if (numMatch) {
      return {
        firstLineIndent: baseIndent,
        subsequentIndent: baseIndent + ' '.repeat(prefix.listMarker.length)
      };
    }
    return {
      firstLineIndent: baseIndent,
      subsequentIndent: baseIndent + '  '
    };
  }

  if (prefix.blockquote) {
    return {
      firstLineIndent: baseIndent,
      subsequentIndent: baseIndent
    };
  }

  return {
    firstLineIndent: prefix.indent,
    subsequentIndent: prefix.indent
  };
}

export function getEffectiveWrapColumn(prefix: Prefix, wrapColumn: number): number {
  const indentInfo = computeIndentInfo(prefix);
  return wrapColumn - indentInfo.subsequentIndent.length;
}

export function parseParagraph(text: string): Paragraph {
  const lines = text.split('\n');
  const firstLine = lines[0];

  const { prefix, remainder: firstLineContent } = parsePrefix(firstLine);

  const alertMatch = firstLine.match(ALERT_RE);
  const isAlert = !!alertMatch;
  const alertTitle = alertMatch ? alertMatch[1].toLowerCase() : undefined;

  let content: string;
  if (isAlert && lines.length > 1) {
    const bqPrefix = prefix.blockquote;
    const contentLines = lines.slice(1).map(line => {
      const stripped = line.trim();
      const lineBqMatch = stripped.match(BLOCKQUOTE_RE);
      if (lineBqMatch) {
        return stripped.substring(lineBqMatch[1].length).trim();
      }
      return stripped;
    });
    content = contentLines.join(' ');
  } else if (prefix.listMarker === '' && lines.length > 1 && DEFINITION_LIST_RE.test(lines[1].trim())) {
    const firstRemainder = parsePrefix(lines[0]).remainder;
    const contentLines = lines.slice(1).map(line => {
      const { remainder } = parsePrefix(line);
      return remainder;
    });
    content = [firstRemainder, ...contentLines].join('\n');
  } else {
    content = lines.map(line => {
      const { remainder } = parsePrefix(line);
      return remainder;
    }).join(' ');
  }

  const tokens = tokenize(content);

  return {
    prefix,
    content,
    tokens,
    isAlert,
    alertTitle
  };
}

export function hasMultipleListItems(text: string): boolean {
  const lines = text.split('\n');
  return lines.filter(line => REGULAR_LIST_ITEM_RE.test(line)).length > 1;
}

export function hasMultipleDefinitionListItems(text: string): boolean {
  const lines = text.split('\n');
  return lines.filter(line => DEFINITION_LIST_RE.test(line.trim())).length > 1;
}

export function isSingleDefinitionListItem(text: string): boolean {
  const lines = text.split('\n');
  if (lines.length < 2) {
    return false;
  }
  return DEFINITION_LIST_RE.test(lines[1].trim());
}

export function parseSingleDefinitionListItem(text: string): { term: string; definitionContent: string; definitionPrefix: Prefix } | null {
  const lines = text.split('\n');
  if (lines.length < 2 || !DEFINITION_LIST_RE.test(lines[1].trim())) {
    return null;
  }

  const term = lines[0];
  const definitionLine = lines[1];
  const defMatch = definitionLine.match(DEFINITION_LIST_RE);
  const definitionContent = defMatch ? definitionLine.substring(defMatch[0].length) : '';

  const continuationLines = lines.slice(2);
  const allDefinitionLines = [definitionContent, ...continuationLines].join('\n');

  const { prefix: definitionPrefix } = parsePrefix(definitionLine);

  return { term, definitionContent: allDefinitionLines, definitionPrefix };
}

export function splitListItems(text: string): string[] {
  const lines = text.split('\n');
  const items: string[] = [];
  let currentItem: string[] = [];

  for (const line of lines) {
    if (REGULAR_LIST_ITEM_RE.test(line)) {
      if (currentItem.length > 0) {
        items.push(currentItem.join('\n'));
      }
      currentItem = [line];
    } else {
      currentItem.push(line);
    }
  }

  if (currentItem.length > 0) {
    items.push(currentItem.join('\n'));
  }

  return items;
}

export function splitDefinitionListItems(text: string): string[] {
  const lines = text.split('\n');
  const items: string[] = [];
  let currentItem: string[] = [];
  let hasSeenDefinition = false;

  for (const line of lines) {
    const isDefinition = DEFINITION_LIST_RE.test(line.trim());

    if (isDefinition) {
      if (hasSeenDefinition) {
        items.push(currentItem.join('\n'));
        currentItem = [line];
      } else {
        currentItem.push(line);
        hasSeenDefinition = true;
      }
    } else {
      currentItem.push(line);
    }
  }

  if (currentItem.length > 0) {
    items.push(currentItem.join('\n'));
  }

  return items;
}
