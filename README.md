# Google News CLI Tool

A modern, fast, and feature-rich Command Line Interface (CLI) application written in Node.js to fetch and read the latest news from Google News.

## Features

- 🌐 **Fetch Top Stories**: View the latest top stories by default.
- 🔍 **Search Support**: Look up specific terms or keywords with `-s` or `--search`.
- 📁 **Topic Filtering**: Filter news by topics like `TECHNOLOGY`, `WORLD`, `BUSINESS`, `SPORTS`, `SCIENCE`, `HEALTH`, `ENTERTAINMENT`, and `NATION` with `-t` or `--topic`.
- 🌍 **Localization support**: Customize region (`-r` / `--region`) and language (`-g` / `--language`).
- 🔢 **Custom Limits**: Fetch a specific number of articles (default: 10) using `-l` or `--limit`.
- 🎮 **Interactive Mode**: Select articles in the terminal and open them directly in your default browser using `-i` or `--interactive`.

## Installation

Ensure you have Node.js (v18+) installed. Clone the repository and run:

```bash
npm install
```

To link the tool globally and run it using the `google-news` command:

```bash
npm link
```

## Usage

### Fetching Top Stories (Default)
```bash
node bin/index.js
```

### Search for Specific Keywords
```bash
node bin/index.js --search "artificial intelligence"
```

### Filter by Topic
```bash
node bin/index.js --topic TECHNOLOGY
```

### Fetch specific count of articles
```bash
node bin/index.js --limit 5
```

### Localized News (e.g. India in English)
```bash
node bin/index.js --region IN --language en
```

### Interactive Mode
```bash
node bin/index.js --interactive
```

## Available Topics
- `WORLD`
- `NATION`
- `BUSINESS`
- `TECHNOLOGY`
- `ENTERTAINMENT`
- `SPORTS`
- `SCIENCE`
- `HEALTH`
