import * as assert from 'assert';
import { wrap } from '../wrapper';
import { Token } from '../types';

const words = (texts: string[]): Token[] => texts.map(t => ({ type: 'word' as const, text: t }));

describe('Wrapper', () => {
  it('wraps simple text to column width', () => {
    const tokens = words(['This', 'is', 'a', 'test', 'of', 'wrapping', 'text', 'to', 'a', 'column']);
    const lines = wrap(tokens, { wrapColumn: 20, newLineForEachSentence: false });
    assert.ok(lines.length > 1);
    for (const line of lines) {
      assert.ok(line.length <= 20, `Line "${line}" exceeds 20 chars: ${line.length}`);
    }
  });

  it('does not wrap a single long link token', () => {
    const tokens = [{ type: 'link' as const, text: '[text](https://very-long-url-that-exceeds-column.com/path)' }];
    const lines = wrap(tokens, { wrapColumn: 40, newLineForEachSentence: false });
    assert.strictEqual(lines.length, 1);
  });

  it('does not wrap a single long URL token', () => {
    const tokens = [{ type: 'word' as const, text: 'https://very-long-url-that-exceeds-column.com/path' }];
    const lines = wrap(tokens, { wrapColumn: 40, newLineForEachSentence: false });
    assert.strictEqual(lines.length, 1);
  });

  it('wraps text with a long link among other tokens', () => {
    const tokens = [
      { type: 'word' as const, text: 'See' },
      { type: 'link' as const, text: '[here](https://very-long-url.com)' },
      { type: 'word' as const, text: 'for' },
      { type: 'word' as const, text: 'more' }
    ];
    const lines = wrap(tokens, { wrapColumn: 30, newLineForEachSentence: false });
    assert.ok(lines.length > 1);
  });

  it('breaks for sentence ending when configured', () => {
    const tokens = words(['First', 'sentence.', 'Second', 'sentence.']);
    const lines = wrap(tokens, { wrapColumn: 80, newLineForEachSentence: true });
    assert.ok(lines.some(l => l.endsWith('sentence.')));
  });

  it('handles invalid wrap column', () => {
    const tokens = words(['hello', 'world']);
    const lines = wrap(tokens, { wrapColumn: 0, newLineForEachSentence: false });
    assert.strictEqual(lines.length, 2);
  });

  it('handles empty tokens', () => {
    const lines = wrap([], { wrapColumn: 80, newLineForEachSentence: false });
    assert.strictEqual(lines.length, 0);
  });

  it('always includes first token even if it exceeds column', () => {
    const tokens = words(['averylongwordthatexceedseightycharactersandshouldnotbesplit', 'short']);
    const lines = wrap(tokens, { wrapColumn: 20, newLineForEachSentence: false });
    assert.ok(lines[0].length > 20);
    assert.strictEqual(lines.length, 2);
  });
});
