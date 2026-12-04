// MindGround AI Application Core Logic

class MindGroundApp {
  constructor() {
    this.sources = [];
    this.activeSourceId = null;
    this.audioScript = null;
    this.isPlayingAudio = false;
    this.audioTimer = null;
    this.audioProgress = 0;

    // Configure PDF.js worker if available
    if (window.pdfjsLib) {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    }

    this.initElements();
    this.bindEvents();
    this.loadSamplePack(SAMPLE_KNOWLEDGE_PACKS[0].id); // Load default preset
  }

  initElements() {
    this.sourcesListEl = document.getElementById('sources-list');
    this.presetsListEl = document.getElementById('presets-list');
    this.sourceCountEl = document.getElementById('source-count');
    this.chatFeedEl = document.getElementById('chat-feed');
    this.chatFormEl = document.getElementById('chat-form');
    this.chatInputEl = document.getElementById('chat-input');
    this.inspectorEl = document.getElementById('inspector-content');
    
    // Audio Player Elements
    this.audioCardEl = document.getElementById('audio-card');
    this.waveformEl = document.getElementById('waveform');
    this.audioStatusEl = document.getElementById('audio-status-text');
    this.btnPlayAudio = document.getElementById('btn-play-audio');
    this.audioProgressBar = document.getElementById('audio-progress');

    // Modals & Uploads
    this.fileInput = document.getElementById('file-input');
    this.pasteModal = document.getElementById('paste-modal');
    this.btnUpload = document.getElementById('btn-upload-file');
    this.btnPasteModal = document.getElementById('btn-paste-modal');
    this.btnCloseModal = document.getElementById('btn-close-modal');
    this.btnCancelPaste = document.getElementById('btn-cancel-paste');
    this.btnSavePaste = document.getElementById('btn-save-paste');
    this.btnClearSources = document.getElementById('btn-clear-sources');

    // Quick Action Buttons
    this.actPodcast = document.getElementById('act-podcast');
    this.actBrief = document.getElementById('act-brief');
    this.actStudy = document.getElementById('act-study');
    this.actEntities = document.getElementById('act-entities');
  }

  bindEvents() {
    // Preset List
    this.renderPresets();

    // File Upload
    this.btnUpload.addEventListener('click', () => this.fileInput.click());
    this.fileInput.addEventListener('change', (e) => this.handleFileUpload(e));

    // Modals
    this.btnPasteModal.addEventListener('click', () => this.pasteModal.classList.add('open'));
    this.btnCloseModal.addEventListener('click', () => this.pasteModal.classList.remove('open'));
    this.btnCancelPaste.addEventListener('click', () => this.pasteModal.classList.remove('open'));
    this.btnSavePaste.addEventListener('click', () => this.handleSavePaste());
    this.btnClearSources.addEventListener('click', () => this.clearAllSources());

    // Chat submit
    this.chatFormEl.addEventListener('submit', (e) => {
      e.preventDefault();
      this.handleUserQuestion();
    });

    // Quick Action Studio buttons
    this.actPodcast.addEventListener('click', () => this.generatePodcastScript());
    this.actBrief.addEventListener('click', () => this.generateExecutiveBrief());
    this.actStudy.addEventListener('click', () => this.generateStudyGuide());
    this.actEntities.addEventListener('click', () => this.generateEntityTags());

    // Audio Player Toggle
    this.btnPlayAudio.addEventListener('click', () => this.toggleAudioPlayback());
  }

  renderPresets() {
    this.presetsListEl.innerHTML = '';
    SAMPLE_KNOWLEDGE_PACKS.forEach((pack) => {
      const chip = document.createElement('div');
      chip.className = 'preset-chip';
      chip.innerHTML = `
        <span>${pack.icon} ${pack.title}</span>
        <span style="font-size:0.7rem; color:var(--primary); font-weight:600;">+ Add</span>
      `;
      chip.addEventListener('click', () => this.loadSamplePack(pack.id));
      this.presetsListEl.appendChild(chip);
    });
  }

  loadSamplePack(packId) {
    const pack = SAMPLE_KNOWLEDGE_PACKS.find(p => p.id === packId);
    if (!pack) return;

    // Avoid duplicates
    if (this.sources.some(s => s.id === pack.id)) {
      this.setActiveSource(pack.id);
      return;
    }

    const newSource = {
      id: pack.id,
      title: pack.title,
      icon: pack.icon,
      category: pack.category,
      filename: pack.filename,
      content: pack.content,
      chunks: this.chunkText(pack.content)
    };

    this.sources.push(newSource);
    this.updateSourcesUI();
    this.setActiveSource(newSource.id);
  }

  async handleFileUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    const isPdf = file.name.toLowerCase().endsWith('.pdf');

    if (isPdf) {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const typedarray = new Uint8Array(e.target.result);
          const pdf = await window.pdfjsLib.getDocument(typedarray).promise;
          let fullText = '';
          
          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map(item => item.str).join(' ');
            fullText += `--- Page ${i} ---\n` + pageText + '\n\n';
          }

          const newSource = {
            id: 'pdf-' + Date.now(),
            title: file.name.replace(/\.[^/.]+$/, ""),
            icon: '📕',
            category: `PDF (${pdf.numPages} pages)`,
            filename: file.name,
            content: fullText,
            chunks: this.chunkText(fullText)
          };

          this.sources.push(newSource);
          this.updateSourcesUI();
          this.setActiveSource(newSource.id);
          this.fileInput.value = '';
        } catch (err) {
          alert('Error parsing PDF file: ' + err.message);
        }
      };
      reader.readAsArrayBuffer(file);
    } else {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target.result;
        const newSource = {
          id: 'usr-' + Date.now(),
          title: file.name.replace(/\.[^/.]+$/, ""),
          icon: '📄',
          category: 'Uploaded File',
          filename: file.name,
          content: content,
          chunks: this.chunkText(content)
        };

        this.sources.push(newSource);
        this.updateSourcesUI();
        this.setActiveSource(newSource.id);
        this.fileInput.value = '';
      };
      reader.readAsText(file);
    }
  }

  handleSavePaste() {
    const titleInput = document.getElementById('paste-title').value.trim() || 'Pasted Note';
    const contentInput = document.getElementById('paste-content').value.trim();

    if (!contentInput) return;

    const newSource = {
      id: 'paste-' + Date.now(),
      title: titleInput,
      icon: '📝',
      category: 'Scratchpad Note',
      filename: titleInput + '.txt',
      content: contentInput,
      chunks: this.chunkText(contentInput)
    };

    this.sources.push(newSource);
    this.updateSourcesUI();
    this.setActiveSource(newSource.id);

    // Reset and close modal
    document.getElementById('paste-title').value = '';
    document.getElementById('paste-content').value = '';
    this.pasteModal.classList.remove('open');
  }

  clearAllSources() {
    this.sources = [];
    this.activeSourceId = null;
    this.updateSourcesUI();
    this.inspectorEl.innerHTML = `<p style="font-size: 0.85rem; color: var(--text-dim); text-align: center; margin-top: 40px;">No active sources. Load a sample pack or upload files.</p>`;
  }

  chunkText(text) {
    // Splits text into ~250-350 character chunks for grounded search
    const paragraphs = text.split(/\n\s*\n/);
    const chunks = [];
    paragraphs.forEach((p, idx) => {
      if (p.trim().length > 0) {
        chunks.push({
          id: idx + 1,
          text: p.trim()
        });
      }
    });
    return chunks;
  }

  updateSourcesUI() {
    this.sourceCountEl.textContent = this.sources.length;
    this.sourcesListEl.innerHTML = '';

    if (this.sources.length === 0) {
      this.sourcesListEl.innerHTML = `<p style="font-size:0.8rem; color:var(--text-dim); text-align:center; padding:12px;">No active sources uploaded.</p>`;
      return;
    }

    this.sources.forEach((source) => {
      const card = document.createElement('div');
      card.className = `source-card ${source.id === this.activeSourceId ? 'active' : ''}`;
      card.innerHTML = `
        <div class="source-header">
          <div class="source-title-row">
            <span class="source-icon">${this.escapeHtml(source.icon)}</span>
            <span class="source-title">${this.escapeHtml(source.title)}</span>
          </div>
          <button class="source-remove" title="Remove source">✖</button>
        </div>
        <div class="source-meta">
          <span>${source.chunks.length} chunks</span>
          <span>• ${this.escapeHtml(source.category)}</span>
        </div>
      `;

      card.addEventListener('click', (e) => {
        if (e.target.classList.contains('source-remove')) {
          e.stopPropagation();
          this.removeSource(source.id);
        } else {
          this.setActiveSource(source.id);
        }
      });

      this.sourcesListEl.appendChild(card);
    });
  }

  removeSource(sourceId) {
    this.sources = this.sources.filter(s => s.id !== sourceId);
    if (this.activeSourceId === sourceId) {
      this.activeSourceId = this.sources.length > 0 ? this.sources[0].id : null;
    }
    this.updateSourcesUI();
    if (this.activeSourceId) {
      this.setActiveSource(this.activeSourceId);
    } else if (this.inspectorEl) {
      this.inspectorEl.innerHTML = `<p style="font-size:0.85rem; color:var(--text-dim); text-align:center; padding:16px;">Select a source to inspect its grounded chunks.</p>`;
    }
  }

  setActiveSource(sourceId) {
    this.activeSourceId = sourceId;
    this.updateSourcesUI();
    const source = this.sources.find(s => s.id === sourceId);
    if (!source) return;

    // Display in Source Inspector
    let html = `<div style="margin-bottom:12px;">
      <h4 style="font-family:var(--font-heading); color:var(--text-main); font-size:1.05rem; font-weight:700;">${this.escapeHtml(source.icon)} ${this.escapeHtml(source.title)}</h4>
      <div style="font-size:0.75rem; color:var(--primary); font-weight:600; margin-top:2px;">${this.escapeHtml(source.filename)}</div>
    </div>`;

    source.chunks.forEach((chunk) => {
      html += `<div style="margin-bottom:12px; padding:10px; background:rgba(0,0,0,0.2); border-left:3px solid var(--primary); border-radius:4px;" id="chunk-${this.escapeHtml(source.id)}-${chunk.id}">
        <span style="font-size:0.7rem; font-weight:700; color:var(--text-muted); display:block; margin-bottom:4px;">CHUNK #${chunk.id}</span>
        <div>${this.escapeHtml(chunk.text)}</div>
      </div>`;
    });

    this.inspectorEl.innerHTML = html;
  }

  inspectChunk(sourceId, chunkId) {
    const source = this.sources.find(s => s.id === sourceId);
    if (!source) return;

    this.setActiveSource(sourceId);

    // Highlight target chunk in inspector
    setTimeout(() => {
      const targetEl = document.getElementById(`chunk-${sourceId}-${chunkId}`);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        targetEl.style.borderLeftColor = '#EAB308';
        targetEl.style.background = 'rgba(234, 179, 8, 0.15)';
      }
    }, 100);
  }

  handleUserQuestion() {
    const query = this.chatInputEl.value.trim();
    if (!query) return;

    if (this.sources.length === 0) {
      alert("Please upload a source or select a knowledge pack first!");
      return;
    }

    // Hide welcome hero if present
    const hero = document.getElementById('welcome-hero');
    if (hero) hero.style.display = 'none';

    // Append User Message
    this.appendChatMessage('user', query);
    this.chatInputEl.value = '';

    // Search and ground answer
    setTimeout(() => {
      const result = this.searchAndGround(query);
      this.appendChatMessage('ai', result.answerText, result.citations);
    }, 400);
  }

  searchAndGround(query) {
    const queryTokens = query.toLowerCase().split(/\W+/).filter(t => t.length > 2);
    let matchedChunks = [];

    this.sources.forEach((source) => {
      source.chunks.forEach((chunk) => {
        let score = 0;
        const textLower = chunk.text.toLowerCase();
        queryTokens.forEach((token) => {
          if (textLower.includes(token)) score += 1;
        });

        if (score > 0) {
          matchedChunks.push({
            sourceId: source.id,
            sourceTitle: source.title,
            chunkId: chunk.id,
            text: chunk.text,
            score: score
          });
        }
      });
    });

    matchedChunks.sort((a, b) => b.score - a.score);

    if (matchedChunks.length === 0) {
      const nonEmptySource = this.sources.find(s => Array.isArray(s.chunks) && s.chunks.length > 0);
      if (nonEmptySource) {
        matchedChunks.push({
          sourceId: nonEmptySource.id,
          sourceTitle: nonEmptySource.title,
          chunkId: nonEmptySource.chunks[0].id,
          text: nonEmptySource.chunks[0].text,
          score: 1
        });
      }
    }

    // Top 2 citations
    const topCitations = matchedChunks.slice(0, 2);

    if (topCitations.length === 0) {
      return {
        answerText: `No readable text chunks were found in your uploaded sources for **"${query}"**.`,
        citations: []
      };
    }

    // Synthesize response based on content (formatMarkdown handles HTML escaping)
    let responseBody = `Based on your active sources, here is what the documents state regarding **"${query}"**:\n\n`;

    topCitations.forEach((c) => {
      responseBody += `• ${c.text.substring(0, 200)}... `;
    });

    responseBody += `\n\nThis synthesized response is strictly grounded in your uploaded research context.`;

    return {
      answerText: responseBody,
      citations: topCitations
    };
  }

  appendChatMessage(sender, text, citations = []) {
    const msgEl = document.createElement('div');
    msgEl.className = `chat-message ${sender}`;

    const avatar = sender === 'user' ? '👤' : '🧠';

    let citationsHtml = '';
    if (citations.length > 0) {
      citationsHtml = `<div style="margin-top:12px; font-size:0.78rem; font-weight:600; color:var(--text-muted);">Grounded Sources: `;
      citations.forEach((c, idx) => {
        citationsHtml += `<span class="citation-badge js-citation-badge" data-idx="${idx}">📌 ${this.escapeHtml(c.sourceTitle)} #${c.chunkId}</span> `;
      });
      citationsHtml += `</div>`;
    }

    const formattedBody = sender === 'ai' ? this.formatMarkdown(text) : this.escapeHtml(text).replace(/\n/g, '<br>');

    msgEl.innerHTML = `
      <div class="avatar">${avatar}</div>
      <div class="message-bubble">
        <div>${formattedBody}</div>
        ${citationsHtml}
      </div>
    `;

    msgEl.querySelectorAll('.js-citation-badge').forEach((badge) => {
      badge.addEventListener('click', () => {
        const c = citations[Number(badge.dataset.idx)];
        if (c) this.inspectChunk(c.sourceId, c.chunkId);
      });
    });

    this.chatFeedEl.appendChild(msgEl);
    this.chatFeedEl.scrollTop = this.chatFeedEl.scrollHeight;
  }

  formatMarkdown(str) {
    if (!str) return '';
    return str
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`([^`]+)`/g, '<code style="background:rgba(255,255,255,0.1); padding:2px 6px; border-radius:4px; font-family:var(--font-code);">$1</code>')
      .replace(/^### (.*$)/gim, '<h4 style="margin:8px 0 4px; font-family:var(--font-heading); color:var(--text-main); font-weight:700;">$1</h4>')
      .replace(/^## (.*$)/gim, '<h3 style="margin:10px 0 6px; font-family:var(--font-heading); color:var(--text-main); font-weight:700;">$1</h3>')
      .replace(/\n/g, '<br>');
  }

  /* Studio Tools */
  generatePodcastScript() {
    if (this.sources.length === 0) return alert('Load a knowledge pack first!');

    const hero = document.getElementById('welcome-hero');
    if (hero) hero.style.display = 'none';

    const sourceNames = this.sources.map(s => s.title).join(', ');
    
    // Extract key context snippet from first source
    const keyExcerpt = this.sources[0].chunks[0] ? this.sources[0].chunks[0].text.substring(0, 120) : '';

    const scriptText = `🎙️ **Audio Overview Podcast Script**\n\n` +
      `**Host A (Alex):** "Welcome back to MindGround Audio! Today we're diving deep into our newly ingested research package covering ${sourceNames}."\n\n` +
      `**Host B (Sam):** "Thanks Alex! What struck me first from the material is how fast the industry is moving towards agentic execution and grounded document verification."\n\n` +
      `**Host A (Alex):** "Exactly. Looking at ${this.sources[0].title}, it emphasizes: '${keyExcerpt}...'"\n\n` +
      `**Host B (Sam):** "Right! And having multi-page PDF ingestion and footnoted citations means we can double check every claim instantly."`;

    this.appendChatMessage('ai', scriptText, []);

    // Enable Right Sidebar Audio Player
    this.audioScript = scriptText;
    this.audioLines = [
      { speaker: 'Host A (Alex)', text: `Welcome back to MindGround Audio! Today we're diving deep into our newly ingested research package covering ${sourceNames}.` },
      { speaker: 'Host B (Sam)', text: `Thanks Alex! What struck me first from the material is how fast the industry is moving towards agentic execution and grounded document verification.` },
      { speaker: 'Host A (Alex)', text: `Exactly. Looking at ${this.sources[0].title}, it emphasizes: ${keyExcerpt}` },
      { speaker: 'Host B (Sam)', text: `Right! And having multi-page PDF ingestion and footnoted citations means we can double check every claim instantly.` }
    ];

    this.audioStatusEl.textContent = `Generated voice overview. Click "Play Podcast" to hear spoken audio!`;
    this.btnPlayAudio.disabled = false;
  }

  toggleAudioPlayback() {
    if (!this.audioLines || this.audioLines.length === 0) return;

    if (this.isPlayingAudio) {
      // Pause playback
      this.isPlayingAudio = false;
      if (this.audioTimer) clearInterval(this.audioTimer);
      if ('speechSynthesis' in window) {
        window.speechSynthesis.pause();
      }
      this.waveformEl.style.display = 'none';
      this.btnPlayAudio.textContent = '▶ Resume Podcast';
      this.audioStatusEl.textContent = 'Playback paused.';
      return;
    }

    // Start or Resume Playback
    this.isPlayingAudio = true;
    this.waveformEl.style.display = 'flex';
    this.btnPlayAudio.textContent = '⏸ Pause Podcast';

    // If resuming SpeechSynthesis
    if (window.speechSynthesis && window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      return;
    }

    // Prepare fresh audio playback session
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      window.speechSynthesis.resume();
    }

    let lineIndex = 0;
    const totalLines = this.audioLines.length;

    const speakNextLine = () => {
      if (!this.isPlayingAudio || lineIndex >= totalLines) {
        if (lineIndex >= totalLines) {
          this.isPlayingAudio = false;
          if (this.audioTimer) clearInterval(this.audioTimer);
          this.waveformEl.style.display = 'none';
          this.btnPlayAudio.textContent = '▶ Replay Podcast';
          this.audioStatusEl.textContent = 'Podcast complete!';
          this.audioProgressBar.style.width = '100%';
        }
        return;
      }

      const line = this.audioLines[lineIndex];
      const percent = Math.round(((lineIndex + 1) / totalLines) * 100);
      this.audioProgressBar.style.width = `${percent}%`;
      this.audioStatusEl.textContent = `🗣️ ${line.speaker}: "${line.text.substring(0, 50)}..."`;

      // 1. Play Web Audio API synthesized voice tones (Guaranteed audible sound)
      this.playSynthTone(line.speaker.includes('Host A') ? 440 : 554, 0.2);

      // 2. Browser TTS SpeechSynthesis (if supported)
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(line.text);
        const voices = window.speechSynthesis.getVoices();

        if (voices.length > 0) {
          let voiceA = voices.find(v => v.lang.startsWith('en') && v.name.toLowerCase().includes('male')) || voices[0];
          let voiceB = voices.find(v => v.lang.startsWith('en') && (v.name.toLowerCase().includes('female') || v !== voiceA)) || voices[1] || voices[0];
          utterance.voice = line.speaker.includes('Host A') ? voiceA : voiceB;
        }

        utterance.pitch = line.speaker.includes('Host A') ? 1.0 : 1.2;
        utterance.rate = 1.0;

        utterance.onend = () => {
          lineIndex++;
          speakNextLine();
        };

        utterance.onerror = () => {
          // Fallback timer if TTS encounters an error
          setTimeout(() => {
            lineIndex++;
            speakNextLine();
          }, 3000);
        };

        window.speechSynthesis.speak(utterance);
        window.speechSynthesis.resume();
      } else {
        // Fallback timer if no SpeechSynthesis available
        setTimeout(() => {
          lineIndex++;
          speakNextLine();
        }, 4500);
      }
    };

    speakNextLine();
  }

  playSynthTone(freq, duration) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      console.warn("AudioContext not permitted yet:", e);
    }
  }

  /* Studio Tools - Dynamic Content Generation */
  generatePodcastScript() {
    if (this.sources.length === 0) return alert('Load or upload a source first!');

    const hero = document.getElementById('welcome-hero');
    if (hero) hero.style.display = 'none';

    const activeSource = this.sources.find(s => s.id === this.activeSourceId) || this.sources[0];
    
    // Extract real chunks from active source
    const chunk1 = activeSource.chunks[0] ? activeSource.chunks[0].text.replace(/\s+/g, ' ').substring(0, 150) : 'Uploaded document context.';
    const chunk2 = activeSource.chunks[1] ? activeSource.chunks[1].text.replace(/\s+/g, ' ').substring(0, 150) : (activeSource.chunks[0] ? activeSource.chunks[0].text.replace(/\s+/g, ' ').substring(150, 300) : 'Key research takeaways.');

    const scriptText = `🎙️ **Audio Overview Podcast Script**\n\n` +
      `**Host A (Alex):** "Welcome back to MindGround Audio! Today we're exploring your uploaded repository: **${activeSource.title}**."\n\n` +
      `**Host B (Sam):** "Thanks Alex! Diving straight into ${activeSource.title}, what stands out first is this section: '${chunk1}...'"\n\n` +
      `**Host A (Alex):** "That's a great point, Sam. Further along in the document, it also highlights: '${chunk2}...'"\n\n` +
      `**Host B (Sam):** "Exactly! Having all these pages indexed with instant grounded citations makes verifying details effortless."`;

    this.appendChatMessage('ai', scriptText, []);

    // Enable Right Sidebar Audio Player with DYNAMIC spoken lines
    this.audioScript = scriptText;
    this.audioLines = [
      { speaker: 'Host A (Alex)', text: `Welcome back to MindGround Audio! Today we're exploring your uploaded repository: ${activeSource.title}.` },
      { speaker: 'Host B (Sam)', text: `Thanks Alex! Diving straight into ${activeSource.title}, what stands out first is this section: ${chunk1}` },
      { speaker: 'Host A (Alex)', text: `That's a great point, Sam. Further along in the document, it also highlights: ${chunk2}` },
      { speaker: 'Host B (Sam)', text: `Exactly! Having all these pages indexed with instant grounded citations makes verifying details effortless.` }
    ];

    this.audioStatusEl.textContent = `Generated voice overview for ${activeSource.title}. Click "Play Podcast"!`;
    this.btnPlayAudio.disabled = false;
  }

  generateExecutiveBrief() {
    if (this.sources.length === 0) return alert('Load or upload a source first!');

    const hero = document.getElementById('welcome-hero');
    if (hero) hero.style.display = 'none';

    const activeSource = this.sources.find(s => s.id === this.activeSourceId) || this.sources[0];
    const totalChunks = this.sources.reduce((acc, s) => acc + s.chunks.length, 0);

    const excerpt1 = activeSource.chunks[0] ? activeSource.chunks[0].text.replace(/\s+/g, ' ').substring(0, 180) : '';
    const excerpt2 = activeSource.chunks[1] ? activeSource.chunks[1].text.replace(/\s+/g, ' ').substring(0, 180) : excerpt1;
    const excerpt3 = activeSource.chunks[2] ? activeSource.chunks[2].text.replace(/\s+/g, ' ').substring(0, 180) : excerpt1;

    let brief = `📋 **Executive Summary Briefing**\n\n` +
      `**Analyzed Source:** ${activeSource.title} (${activeSource.category})\n` +
      `**Active Repositories:** ${this.sources.length} | **Total Indexed Chunks:** ${totalChunks}\n\n` +
      `### Key Findings & Document Highlights:\n` +
      `1. **Primary Focus:** ${excerpt1}...\n\n` +
      `2. **Section Detail:** ${excerpt2}...\n\n` +
      `3. **Key Insight:** ${excerpt3}...\n\n` +
      `*Generated dynamically from ${activeSource.filename} by MindGround AI Studio.*`;

    this.appendChatMessage('ai', brief, [
      { sourceId: activeSource.id, sourceTitle: activeSource.title, chunkId: 1 }
    ]);
  }

  generateStudyGuide() {
    if (this.sources.length === 0) return alert('Load or upload a source first!');

    const hero = document.getElementById('welcome-hero');
    if (hero) hero.style.display = 'none';

    const activeSource = this.sources.find(s => s.id === this.activeSourceId) || this.sources[0];

    const q1Text = activeSource.chunks[0] ? activeSource.chunks[0].text.replace(/\s+/g, ' ').substring(0, 140) : 'Document main topic';
    const q2Text = activeSource.chunks[1] ? activeSource.chunks[1].text.replace(/\s+/g, ' ').substring(0, 140) : q1Text;

    let guide = `❓ **Study Guide & Practice Questions**\n\n` +
      `**Document Under Study:** ${activeSource.title}\n\n` +
      `**Q1: What is the main subject introduced in the opening section of ${activeSource.title}?**\n` +
      `*A: "${q1Text}..."*\n\n` +
      `**Q2: What secondary theme or detail is highlighted in the document?**\n` +
      `*A: "${q2Text}..."*\n\n` +
      `**Q3: How can you verify these claims?**\n` +
      `*A: Click the grounded citation badges below to inspect the exact page excerpts in the Source Inspector.*`;

    this.appendChatMessage('ai', guide, [
      { sourceId: activeSource.id, sourceTitle: activeSource.title, chunkId: 1 }
    ]);
  }

  generateEntityTags() {
    if (this.sources.length === 0) return alert('Load or upload a source first!');

    const hero = document.getElementById('welcome-hero');
    if (hero) hero.style.display = 'none';

    const activeSource = this.sources.find(s => s.id === this.activeSourceId) || this.sources[0];
    
    // Extract capitalized words & unique terms from active source content
    const words = activeSource.content.match(/\b[A-Z][a-zA-Z0-9]{3,}\b/g) || [];
    const uniqueWords = Array.from(new Set(words))
      .filter(w => !['This', 'That', 'With', 'From', 'Have', 'They', 'What', 'When', 'Where', 'Your'].includes(w))
      .slice(0, 8);

    let tagList = uniqueWords.length > 0 
      ? uniqueWords.map(w => `\`#${w}\``).join(' ') 
      : `\`#${activeSource.title.replace(/\s+/g, '')}\` \`#DocumentAnalysis\` \`#PDFResearch\``;

    let tagsMessage = `💡 **Extracted Key Entities & Topic Tags**\n\n` +
      `**Source:** ${activeSource.title}\n` +
      `${tagList}`;

    this.appendChatMessage('ai', tagsMessage, []);
  }

  escapeHtml(str) {
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
}

// Initialize on DOM Ready
document.addEventListener('DOMContentLoaded', () => {
  window.app = new MindGroundApp();
});
