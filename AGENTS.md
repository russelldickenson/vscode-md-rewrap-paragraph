# Agent Guidelines for markdown-rewrap-paragraph

## Project Overview

VS Code extension that hard-wraps Markdown paragraphs to a configurable column width.

## Commands

### Build & Lint
- `npm run compile` - Compile TypeScript to JavaScript
- `npm run watch` - Watch mode for development
- `npm run lint` - Run ESLint on `src/` directory

### Testing
- `npm run test` - Compile, lint, then run all tests (mocha with ts-node)
- `npm run test:compile` - Compile TypeScript for test execution, then run tests

To run a **single test file**:
```bash
npx mocha --require ts-node/register src/test/wrapper.test.ts
```

To run a **single test** within a file, use mocha's grep:
```bash
npx mocha --require ts-node/register src/test/wrapper.test.ts --grep "wraps simple text"
```

## Code Style

### TypeScript
- Target ES2020, Node modules
- Strict mode enabled in tsconfig.json
- Use explicit types for function parameters and return values when not obvious

### Naming Conventions
- **Files**: kebab-case (e.g., `vscode-utils.ts`, `wrapper.ts`)
- **Functions/variables**: camelCase (e.g., `wrapText`, `wrapColumn`)
- **Types/Interfaces**: PascalCase (e.g., `Token`, `WrapOptions`)
- **Constants**: SCREAMING_SNAKE_CASE or camelCase with descriptive names (e.g., `SENTENCE_END_RE`)

### Imports
- Use absolute imports with relative paths (e.g., `import { Token } from './types'`)
- Group imports: external (vscode), then internal
- Avoid barrel imports (re-exporting from index files)

### Functions
- Prefer named exports for utility functions
- Use function declarations or arrow functions as appropriate
- Keep functions small and focused on single responsibility

### Error Handling
- Use early returns to avoid nesting
- Validate inputs at function boundaries
- No custom error classes needed for this simple extension

### Types
- Use `type` for unions, primitives, and aliases
- Use `interface` for object shapes
- Use `as const` for literal types in tests
- Avoid `any`

### Formatting
- 2-space indentation
- Single quotes for strings
- No semicolons
- Trailing commas in multiline objects/arrays
- Template literals for string interpolation

### Tests
- Use mocha with `describe`/`it` blocks
- Use Node's built-in `assert` module
- Helper functions like `words()` to create test tokens
- One `describe` block per module, multiple `it` blocks per behavior

## Architecture

```
src/
  extension.ts    - VS Code entry point, command registration
  parser.ts       - Parse Markdown paragraphs, extract prefixes
  tokenizer.ts    - Tokenize paragraph content
  wrapper.ts      - Core wrapping algorithm
  formatter.ts    - Reconstruct wrapped text with proper indentation
  types.ts        - TypeScript interfaces and types
  vscode-utils.ts - VS Code utility functions
  test/           - Test files (unit tests)
```

## Common Patterns

- Prefix parsing: extract indentation, blockquote, list markers
- Token types: 'word', 'link', 'image', 'inlineCode', 'autolink'
- Wrap options: `{ wrapColumn: number, newLineForEachSentence: boolean }`
- Always handle edge cases: empty tokens, invalid wrap column, single long tokens

## VS Code Extension Specifics

- Activation event: `onLanguage:markdown`
- Configuration: `markdownHardwrap.newLineForEachSentence`
- Command: `markdown-hardwrap.wrapParagraph`
- Uses `editor.wordWrapColumn` for wrap width