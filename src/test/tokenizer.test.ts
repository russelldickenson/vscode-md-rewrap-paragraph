import * as assert from 'assert';
import { tokenize } from '../tokenizer';

describe('Tokenizer', () => {
  it('tokenizes plain text', () => {
    const tokens = tokenize('hello world foo bar');
    assert.strictEqual(tokens.length, 4);
    assert.strictEqual(tokens[0].type, 'word');
    assert.strictEqual(tokens[0].text, 'hello');
    assert.strictEqual(tokens[3].text, 'bar');
  });

  it('preserves links as single tokens', () => {
    const tokens = tokenize('click [here](https://example.com) now');
    assert.strictEqual(tokens.length, 3);
    assert.strictEqual(tokens[1].type, 'link');
    assert.strictEqual(tokens[1].text, '[here](https://example.com)');
  });

  it('preserves images as single tokens', () => {
    const tokens = tokenize('see ![alt text](img.png) here');
    assert.strictEqual(tokens.length, 3);
    assert.strictEqual(tokens[1].type, 'image');
    assert.strictEqual(tokens[1].text, '![alt text](img.png)');
  });

  it('preserves inline code as single tokens', () => {
    const tokens = tokenize('use `some code` here');
    assert.strictEqual(tokens.length, 3);
    assert.strictEqual(tokens[1].type, 'inlineCode');
    assert.strictEqual(tokens[1].text, '`some code`');
  });

  it('preserves autolinks as single tokens', () => {
    const tokens = tokenize('visit <https://example.com> today');
    assert.strictEqual(tokens.length, 3);
    assert.strictEqual(tokens[1].type, 'autolink');
    assert.strictEqual(tokens[1].text, '<https://example.com>');
  });

  it('handles link followed by punctuation', () => {
    const tokens = tokenize('click [here](https://example.com).');
    assert.strictEqual(tokens.length, 2);
    assert.strictEqual(tokens[1].type, 'link');
    assert.strictEqual(tokens[1].text, '[here](https://example.com).');
  });

  it('handles nested brackets in links', () => {
    const tokens = tokenize('see [text [with] brackets](url) here');
    assert.strictEqual(tokens.length, 3);
    assert.strictEqual(tokens[1].type, 'link');
    assert.strictEqual(tokens[1].text, '[text [with] brackets](url)');
  });

  it('normalizes whitespace', () => {
    const tokens = tokenize('hello    world\n\ntest');
    assert.strictEqual(tokens.length, 3);
    assert.strictEqual(tokens[0].text, 'hello');
    assert.strictEqual(tokens[1].text, 'world');
    assert.strictEqual(tokens[2].text, 'test');
  });

  it('handles empty input', () => {
    const tokens = tokenize('');
    assert.strictEqual(tokens.length, 0);
  });

  it('handles whitespace-only input', () => {
    const tokens = tokenize('   \n  \t  ');
    assert.strictEqual(tokens.length, 0);
  });

  it('handles backtick code with multiple backticks', () => {
    const tokens = tokenize('use ``code with ` inside`` here');
    assert.strictEqual(tokens.length, 3);
    assert.strictEqual(tokens[1].type, 'inlineCode');
    assert.strictEqual(tokens[1].text, '``code with ` inside``');
  });
});
