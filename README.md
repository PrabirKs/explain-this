# explain-this

A simple and free CLI tool that prints your project's directory structure and automatically copies it to your clipboard — making it easy to share your project repo as context with any LLM.

## Installation

Install globally with `-g`:

```bash
npm install -g explain-this
```

On macOS, if you hit a permissions error, run with `sudo`:

```bash
sudo npm install -g explain-this
```

## Usage

```bash
explain-this
```

To include files and folders listed in `.gitignore`:

```bash
explain-this --all
```

To display file and folder sizes:

```bash
explain-this --size
```

## Features

- Get a complete picture of large repositories at a glance
- Prints a clean directory tree and automatically copies it to your clipboard
- Great for sharing project context with standalone LLMs (ChatGPT, Claude, etc.) when IDE AI tools aren't available
- Displays file and folder sizes with `--size` to spot heavy assets or directories
- Respects `.gitignore` rules in the root directory (override anytime with `--all`)
- Automatically ignores noisy folders:
  - node_modules
  - .git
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

With `--size`:

```text
my-project (6.2 kb)
├── src (5 kb)
│   ├── compiler.js (2 kb)
│   ├── helper.js (1 kb)
│   └── utils.js (2 kb)
├── package.json (420 b)
└── README.md (800 b)
```

## Author

Prabira Kumar Sahoo — [pkxsahoo@gmail.com](mailto:pkxsahoo@gmail.com)

## License

MIT