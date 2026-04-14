export type TokenType = 'word' | 'link' | 'image' | 'inlineCode' | 'autolink';

export interface Token {
  type: TokenType;
  text: string;
}

export interface Prefix {
  indent: string;
  blockquote: string;
  listMarker: string;
}

export interface IndentInfo {
  firstLineIndent: string;
  subsequentIndent: string;
}

export interface Paragraph {
  prefix: Prefix;
  content: string;
  tokens: Token[];
  isAlert: boolean;
  alertTitle?: string;
}

export interface WrapOptions {
  wrapColumn: number;
  newLineForEachSentence: boolean;
  effectiveWrapColumn?: number;
}
