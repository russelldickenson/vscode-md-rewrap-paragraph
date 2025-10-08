# Markdown Hard Wrap

Hard wrap Markdown paragraphs to a specific column width while intelligently preserving Markdown link definitions.

## Features

- **Hard wraps paragraphs** to your configured `editor.wordWrapColumn` setting (default: 80 characters)
- **Preserves Markdown links** - Links like `[text](url)` are never split across lines, even if they exceed the wrap column
- **Markdown-only** - Only activates for Markdown files
- **Smart paragraph detection** - Automatically detects the paragraph at your cursor position

## Usage

1. Place your cursor anywhere in a Markdown paragraph
2. Press `Cmd+Shift+]` (Mac) or `Ctrl+Shift+]` (Windows/Linux)
3. Or use the Command Palette: `Markdown: Hard Wrap Paragraph`

The extension will wrap the paragraph to your configured column width while keeping all Markdown links intact on single lines.

## Example

**Before:**
```markdown
Static reachability analysis (SRA) helps you [Introduced prioritize remediation of vulnerabilities](https://gitlab.com/groups/gitlab-org/-/epics/14177) prioritize remediation of vulnerabilities in dependencies. SRA identifies which dependencies your application actually uses.
```

**After (with 80-column wrap):**
```markdown
Static reachability analysis (SRA) helps you
[Introduced prioritize remediation of vulnerabilities](https://gitlab.com/groups/gitlab-org/-/epics/14177)
prioritize remediation of vulnerabilities in dependencies. SRA identifies which
dependencies your application actually uses.
```

Notice how the Markdown link stays on one line even though it's longer than 80 characters.

## Configuration

The extension respects your VS Code word wrap column setting:

```json
{
  "editor.wordWrapColumn": 80
}
```

You can change this value in your settings to wrap at a different column width.

## Keyboard shortcut

Default: `Cmd+Shift+\` (Mac) or `Ctrl+Shift+\` (Windows/Linux)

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

### 0.0.1

Initial release with support for hard wrapping Markdown paragraphs while preserving link definitions.

## License

MIT