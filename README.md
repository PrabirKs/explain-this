# explain-this

A simple CLI tool that prints your project's directory structure and automatically copies it to your clipboard.

## Installation

```bash
npm install -g explain-this
```

## Usage

```bash
explain-this
```

To include files and folders listed in `.gitignore`:

```bash
explain-this --all
```

## Features

- 🌳 Prints a clean directory tree
- 📋 Copies the output to your clipboard
- 🙈 Respects `.gitignore` rules in the root directory
- 🚫 Ignores common folders:
  - node_modules
  - .git
  - dist
  - build
  - coverage

## Example

```text
my-project
├── src
│   ├── components
│   ├── pages
│   └── utils
├── package.json
└── README.md
```

## License

MIT