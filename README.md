# MindGround AI 🧠

A high-performance, client-side research workspace and NotebookLM alternative for grounded document analysis, PDF text extraction, interactive citation tracking, executive briefing synthesis, and 2-host audio podcast generation.

![MindGround AI Studio](https://img.shields.io/badge/Status-Production--Ready-emerald?style=for-the-badge)
![License](https://img.shields.io/badge/License-Apache_2.0-blue?style=for-the-badge)

---

## ✨ Features

- 📕 **Full PDF & Document Ingestion:** Upload `.pdf`, `.txt`, `.md`, `.csv`, or `.json` files directly in your browser.
- 📌 **Grounded Q&A & Citations:** Ask questions bounded to your documents with footnoted citation badges (`📌 [Doc #Chunk]`) that scroll to and highlight exact source excerpts in the inspector.
- 🎙️ **Audio Overview Studio:** One-click generation of a 2-host conversational podcast script (`Host A` & `Host B`) with Web Speech API voice audio playback and animated waveform visualization.
- 📋 **Executive Briefing:** Instant synthesis of key metrics, findings, and strategic document takeaways.
- ❓ **Study Guide Generator:** Practice questions and flashcards derived directly from uploaded content.
- 💡 **Entity Extractor:** Dynamic topic and hashtag extraction (`#TopicTag`).
- 🎨 **Dark Obsidian UI:** Modern glassmorphic aesthetic built with Vanilla HTML5, CSS3, and JavaScript (Zero external API key setup required out of the box).

---

## 🚀 Quick Start

1. Clone or download this repository:
   ```bash
   git clone https://github.com/your-username/mindground-ai.git
   cd mindground-ai
   ```

2. Open `index.html` directly in any modern browser (Chrome, Edge, Firefox, Safari) or serve with any static HTTP server:
   ```bash
   npx http-server .
   ```

---

## 🔒 Privacy & Security

- **100% Client-Side Processing:** All PDF text parsing (via PDF.js) and document chunk indexing happen locally in your browser memory and `localStorage`.
- **No Private Data Sent:** No user documents, personal paths, or uploaded files are sent to remote servers or stored in Git repositories.

---

## 🛠️ Project Structure

```
mindground-ai/
├── index.html        # App layout and PDF.js library scripts
├── styles.css        # Obsidian dark theme design system
├── app.js            # Grounded indexing, vector retrieval, and audio engine
├── sample-data.js    # Pre-loaded default research knowledge packs
└── .gitignore        # Excludes local PDFs, temp data, and OS files
```

---

## 📜 License

Apache-2.0 License. Open source and ready for extension!

## License & Trademarks

Copyright © 2026 **Coraje187** / **Genesis Grid Labs** ([genesisgridlabs.com](https://genesisgridlabs.com))

This project is open-source software licensed under the [Apache License 2.0](LICENSE).

**"MindGround AI NotebookLM"** and **"Genesis Grid Labs"** are project names and marks owned by Coraje187 / Genesis Grid Labs. You are free to fork, modify, and redistribute the source code under the terms of the Apache-2.0 license, provided you retain the NOTICE file and do not use the Genesis Grid names, logos, or branding to endorse or represent derivative forks without prior written permission.
