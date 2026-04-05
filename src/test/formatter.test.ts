import * as assert from 'assert';
import { formatParagraph } from '../formatter';
import { Paragraph } from '../types';

describe('Formatter', () => {
  it('formats plain text lines', () => {
    const paragraph: Paragraph = {
      prefix: { indent: '', blockquote: '', listMarker: '' },
      content: 'hello world foo bar',
      tokens: [],
      isAlert: false
    };
    const result = formatParagraph(paragraph, ['hello world', 'foo bar']);
    assert.strictEqual(result, 'hello world\nfoo bar');
  });

  it('formats with indent', () => {
    const paragraph: Paragraph = {
      prefix: { indent: '  ', blockquote: '', listMarker: '' },
      content: 'hello world foo bar',
      tokens: [],
      isAlert: false
    };
    const result = formatParagraph(paragraph, ['hello world', 'foo bar']);
    assert.strictEqual(result, '  hello world\n  foo bar');
  });

  it('formats with list marker on first line only', () => {
    const paragraph: Paragraph = {
      prefix: { indent: '', blockquote: '', listMarker: '- ' },
      content: 'hello world foo bar',
      tokens: [],
      isAlert: false
    };
    const result = formatParagraph(paragraph, ['hello world', 'foo bar']);
    assert.strictEqual(result, '- hello world\n  foo bar');
  });

  it('formats with blockquote prefix', () => {
    const paragraph: Paragraph = {
      prefix: { indent: '', blockquote: '> ', listMarker: '' },
      content: 'hello world foo bar',
      tokens: [],
      isAlert: false
    };
    const result = formatParagraph(paragraph, ['hello world', 'foo bar']);
    assert.strictEqual(result, '> hello world\n> foo bar');
  });

  it('formats alert boxes correctly', () => {
    const paragraph: Paragraph = {
      prefix: { indent: '', blockquote: '> ', listMarker: '' },
      content: 'This is the alert content.',
      tokens: [],
      isAlert: true,
      alertTitle: 'note'
    };
    const result = formatParagraph(paragraph, ['This is the alert', 'content.']);
    assert.strictEqual(result, '> [!note]\n> This is the alert\n> content.');
  });

  it('formats blockquote with numbered list', () => {
    const paragraph: Paragraph = {
      prefix: { indent: '', blockquote: '> ', listMarker: '1. ' },
      content: 'hello world foo bar',
      tokens: [],
      isAlert: false
    };
    const result = formatParagraph(paragraph, ['hello world', 'foo bar']);
    assert.strictEqual(result, '> 1. hello world\n>    foo bar');
  });
});
