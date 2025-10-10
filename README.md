# Rewrap Paragraphs in Markdown

Rewrap Markdown paragraphs to a specific column width by adding line breaks.

## Features

- **Hard wraps paragraphs** to your configured `editor.wordWrapColumn` setting (default: 80 characters)
- **Preserves Markdown links** - Links like `[text](url)` are never split across lines, even if they exceed the wrap column
- **Markdown-only** - Only activates for Markdown files
- **Smart paragraph detection** - Automatically detects the paragraph at your cursor position
- **Preserves indentation**
  - All lines in the rewrapped paragraph are indented to match the first
  line's indentation.
  - Numbered steps in a single paragraph have the text of each step rewrapped.

## Usage

1. Place your cursor anywhere in a Markdown paragraph
2. Press `Cmd+Shift+]` (Mac) or `Ctrl+Shift+]` (Windows/Linux)
3. Or use the Command Palette: `Markdown: Hard Wrap Paragraph`

The extension rewraps the paragraph to your configured column width while keeping all Markdown links
intact on single lines.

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

The extension respects your VS Code word wrap column setting:

```json
{
  "editor.wordWrapColumn": 80
}
```

You can change this value in your settings to wrap at a different column width.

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
- Does not handle code blocks or other special Markdown structures - use on regular text paragraphs only

## Release notes

### 1.0.0

Initial release with support for hard wrapping Markdown paragraphs while preserving link definitions.

## License

GPL v3 or later.