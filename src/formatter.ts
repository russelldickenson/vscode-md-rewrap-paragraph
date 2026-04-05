import { Paragraph, Prefix } from './types';
import { computeIndentInfo } from './parser';

export function formatParagraph(paragraph: Paragraph, wrappedContentLines: string[]): string {
  const { prefix, isAlert, alertTitle } = paragraph;
  const indentInfo = computeIndentInfo(prefix);

  if (isAlert && alertTitle) {
    const alertLine = prefix.indent + prefix.blockquote + `[!${alertTitle}]`;
    const wrappedLines = formatLines(wrappedContentLines, indentInfo, prefix);
    return alertLine + '\n' + wrappedLines.join('\n');
  }

  return formatLines(wrappedContentLines, indentInfo, prefix).join('\n');
}

function formatLines(lines: string[], indentInfo: { firstLineIndent: string; subsequentIndent: string }, prefix: Prefix): string[] {
  if (lines.length === 0) {
    return [];
  }

  const result: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const isFirst = i === 0;
    const indent = isFirst ? indentInfo.firstLineIndent : indentInfo.subsequentIndent;
    const marker = isFirst ? prefix.listMarker : '';

    result.push(indent + marker + lines[i]);
  }

  return result;
}
