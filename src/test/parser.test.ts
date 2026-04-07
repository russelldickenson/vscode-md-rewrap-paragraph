import * as assert from 'assert';
import { parsePrefix, computeIndentInfo, parseParagraph, hasMultipleListItems, splitListItems, hasMultipleDefinitionListItems, splitDefinitionListItems } from '../parser';

describe('Parser', () => {
  describe('parsePrefix', () => {
    it('parses plain text with no prefix', () => {
      const { prefix, remainder } = parsePrefix('hello world');
      assert.strictEqual(prefix.indent, '');
      assert.strictEqual(prefix.blockquote, '');
      assert.strictEqual(prefix.listMarker, '');
      assert.strictEqual(remainder, 'hello world');
    });

    it('parses indented text', () => {
      const { prefix, remainder } = parsePrefix('    hello world');
      assert.strictEqual(prefix.indent, '    ');
      assert.strictEqual(remainder, 'hello world');
    });

    it('parses blockquote prefix', () => {
      const { prefix, remainder } = parsePrefix('> hello world');
      assert.strictEqual(prefix.blockquote, '> ');
      assert.strictEqual(remainder, 'hello world');
    });

    it('parses nested blockquote prefix', () => {
      const { prefix, remainder } = parsePrefix('>> hello world');
      assert.strictEqual(prefix.blockquote, '>> ');
      assert.strictEqual(remainder, 'hello world');
    });

    it('parses bullet list marker', () => {
      const { prefix, remainder } = parsePrefix('- hello world');
      assert.strictEqual(prefix.listMarker, '- ');
      assert.strictEqual(remainder, 'hello world');
    });

    it('parses asterisk bullet list marker', () => {
      const { prefix, remainder } = parsePrefix('* hello world');
      assert.strictEqual(prefix.listMarker, '* ');
      assert.strictEqual(remainder, 'hello world');
    });

    it('parses numbered list marker', () => {
      const { prefix, remainder } = parsePrefix('1. hello world');
      assert.strictEqual(prefix.listMarker, '1. ');
      assert.strictEqual(remainder, 'hello world');
    });

    it('parses definition list marker', () => {
      const { prefix, remainder } = parsePrefix(': hello world');
      assert.strictEqual(prefix.listMarker, ': ');
      assert.strictEqual(remainder, 'hello world');
    });

    it('parses blockquote with bullet', () => {
      const { prefix, remainder } = parsePrefix('> - hello world');
      assert.strictEqual(prefix.blockquote, '> ');
      assert.strictEqual(prefix.listMarker, '- ');
      assert.strictEqual(remainder, 'hello world');
    });

    it('parses indented numbered list', () => {
      const { prefix, remainder } = parsePrefix('  1. hello world');
      assert.strictEqual(prefix.indent, '  ');
      assert.strictEqual(prefix.listMarker, '1. ');
      assert.strictEqual(remainder, 'hello world');
    });
  });

  describe('computeIndentInfo', () => {
    it('returns same indent for plain text', () => {
      const info = computeIndentInfo({ indent: '  ', blockquote: '', listMarker: '' });
      assert.strictEqual(info.firstLineIndent, '  ');
      assert.strictEqual(info.subsequentIndent, '  ');
    });

    it('returns aligned indent for numbered list', () => {
      const info = computeIndentInfo({ indent: '', blockquote: '', listMarker: '1. ' });
      assert.strictEqual(info.firstLineIndent, '');
      assert.strictEqual(info.subsequentIndent, '   ');
    });

    it('returns 2-space indent for bullet list', () => {
      const info = computeIndentInfo({ indent: '', blockquote: '', listMarker: '- ' });
      assert.strictEqual(info.firstLineIndent, '');
      assert.strictEqual(info.subsequentIndent, '  ');
    });

    it('returns blockquote indent for blockquote', () => {
      const info = computeIndentInfo({ indent: '', blockquote: '> ', listMarker: '' });
      assert.strictEqual(info.firstLineIndent, '> ');
      assert.strictEqual(info.subsequentIndent, '> ');
    });
  });

  describe('parseParagraph', () => {
    it('parses a simple paragraph', () => {
      const para = parseParagraph('hello world\nfoo bar');
      assert.strictEqual(para.isAlert, false);
      assert.strictEqual(para.content, 'hello world foo bar');
      assert.strictEqual(para.tokens.length, 4);
    });

    it('parses a blockquote paragraph', () => {
      const para = parseParagraph('> hello world\n> foo bar');
      assert.strictEqual(para.prefix.blockquote, '> ');
      assert.strictEqual(para.content, 'hello world foo bar');
    });

    it('detects alert boxes', () => {
      const para = parseParagraph('> [!note]\n> This is a note.');
      assert.strictEqual(para.isAlert, true);
      assert.strictEqual(para.alertTitle, 'note');
    });

    it('parses a list item', () => {
      const para = parseParagraph('- hello world\n- continuation');
      assert.strictEqual(para.prefix.listMarker, '- ');
    });

    it('detects definition list item', () => {
      const text = 'Term 2\n: Definition of Term 2 is much longer, but we can use multiple\nlines.';
      assert.strictEqual(hasMultipleDefinitionListItems(text), false);
    });

    it('detects multiple definition list items', () => {
      const text = 'Term 1\n: Definition 1\n\nTerm 2\n: Definition 2';
      assert.strictEqual(hasMultipleDefinitionListItems(text), true);
      const items = splitDefinitionListItems(text);
      assert.strictEqual(items.length, 2);
    });
  });
});
