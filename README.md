# Rewrap paragraphs in Markdown

Rewrap Markdown paragraphs to the word wrap column setting.

**Note**: A paragraph is defined as one more lines without a space between them.

## Features

- Hard wraps paragraphs to your configured `editor.wordWrapColumn` setting (default: 80 characters).
- Preserves Markdown links. Links like `[text](url)` are never split across lines, even if they
  exceed the wrap column.
- Indenting is preserved.

Only simple Markdown structures are supported, including:

- Numbered steps.
- Ordered lists.
- Admonitions in the style `> [!note]`.
- Definition lists.

Note:

1. In some cases a line is not wrapped even if it would fit within the maximum line
   length. For example, lines in ordered lists and unordered lists are not wrapped.
1. if that would result in the prefix being on its own line.

## Usage

1. Place your cursor anywhere in a Markdown paragraph.
2. Press `Cmd+Shift+]` (Mac) or `Ctrl+Shift+]` (Windows/Linux).
3. Or use the Command Palette: `Markdown: Hard Wrap Paragraph`.

The extension rewraps the paragraph to your "editor.wordWrapColumn" setting.

## Example

Notice how the Markdown link stays on one line even though it's longer than 80 characters.

**Before:**
```markdown
Aut esse consequatur et facere autem est molestiae autem quo harum quas et quia voluptas. Qui sunt autem ut aliquid corporis ea sunt voluptatem aut cumque quis et veritatis ducimus et eligendi repellat. [Facere autem est molestiae autem quo harum quas et quia](https://long-url-that-must-be-kept-with-the-link-text) quis et veritatis ducimus et eligendi repellat.
```

**After (with 80-column wrap):**
```markdown
Aut esse consequatur et facere autem est molestiae autem quo harum quas et quia voluptas. Qui sunt
autem ut aliquid corporis ea sunt voluptatem aut cumque quis et veritatis ducimus et eligendi
repellat.
[Facere autem est molestiae autem quo harum quas et quia](https://long-url-that-must-be-kept-with-the-link-text)
quis et veritatis ducimus et eligendi repellat.
```

## Configuration

By default, paragraphs are rewrapped to the value of the `editor.wordWrapColumn` setting. For
example:

```json
{
  "editor.wordWrapColumn": 80
}
```

To rewrap paragraphs to a different value, set `markdownHardwrap.wrapColumn` to your preferred wrap
column. For example, with this setting all paragraphs are rewrapped to the 100-column mark.

```json
{
  "markdownHardwrap.wrapColumn": 100
}
```

## Keyboard shortcut

Default: `Cmd+Shift+]` (Mac) or `Ctrl+Shift+]` (Windows/Linux)

To customize the keyboard shortcut, add this to your `keybindings.json`:

```json
{
  "key": "your-preferred-shortcut",
  "command": "markdown-hardwrap.wrapParagraph",
  "when": "editorTextFocus && editorLangId == markdown"
}
```

## Requirements

- VS Code 1.85.0 or higher
- Markdown files only

## Known limitations

- Only wraps one paragraph at a time (the paragraph where your cursor is located)
- Complex Markdown structures are not supported. For example, nested blockquotes are not supported.

## Changelog

### 2.0.2

Added configuration setting `markdownHardwrap.wrapColumn` so that text can be rewrapped to a value
different to the `editor.wordWrapColumn` setting.

Fixed rewrapping of alert boxes (admonitions).

### 2.0.1

Fixed rewrapping of definition lists.

### 2.0.0

Rewrite to be modular and reduce layered conditions which complicated the logic, creating
edge cases that were not handled correctly.

### 1.0.8

Added support for definition lists.

### 1.0.7

Fixed a bug with admonitions using the `> [!note/warning/error]` style formatting. An `>` was
sometimes appended to a line in an alert block.

### 1.0.6

Fixed a bug with admonitions using the `> [!note/warning/error]` style formatting. Lines were
rewrapped but the `>` prefix was wrapped **inside** the paragraph.

### 1.0.5

Fixed a bug where long lines with a numeric prefix (e.g. `1.`) had the same prefix added to all
wrapped lines.

### 1.0.4

Optimized code. Added checks for invalid wrap column, empty or whitespace-only text, and empty
tokens array.

### 1.0.3

Added handling so that punctuation is not split from a line, even if that would result in a line
longer than the `wordWrapColumn` value.

### 1.0.2

Added handling so that ordered and unordered lines are not wrapped if that would leave the prefix
(`- `, `1. `) on its own line.

### 1.0.1

Added support for unordered lists.

### 1.0.0

Initial release with support for hard wrapping Markdown paragraphs while preserving link definitions.
Includes support for ordered lists.

## Known issues

Long lines with a numeric prefix (e.g. `1.`) had the same prefix added to all wrapped lines.

**Fixed** in version 1.0.5.

## Contributing

Contributions to the project are welcome though there's no guarantee they'll be accepted.

## Authors and acknowledgment

This application was created by using Claude (Claude Sonnet 4) from Anthropic.

## License

This application is licensed under the [GPL v3 license](https://www.gnu.org/licenses/gpl-3.0.en.html).
