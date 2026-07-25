// Sample Knowledge Packs for MindGround AI

const SAMPLE_KNOWLEDGE_PACKS = [
  {
    id: 'ai-trends-2026',
    title: '2026 AI Search & Agent Trends',
    category: 'Industry Research',
    icon: '🚀',
    filename: 'ai-search-trends-2026.md',
    content: `# Executive Report: The AI Search & Agent Landscape (2026)

## 1. Executive Summary
By mid-2026, user interactions with search engines and digital software have fundamentally shifted from static web link retrieval to interactive "Answer Engines" and "Autonomous Execution Agents". The market is dominated by a dual ecosystem: massive general-purpose multimodal models (OpenAI ChatGPT, Google Gemini, Anthropic Claude) and hyper-specialized productivity stacks.

## 2. Key Industry Trends & Search Volumes

### A. The Rise of "Answer Engines"
Users increasingly prefer cited, source-backed answers over traditional blue links.
- **Perplexity AI** leads the research engine domain by delivering real-time web-indexed responses backed by inline footnoted citations.
- **Google Gemini** integration across Google Workspace has normalized search-grounded document analysis directly inside Docs, Gmail, and Drive.

### B. Agentic Workflows & "Vibe Coding"
The concept of static chat has evolved into continuous agentic execution:
- **Cursor & Claude 3.7/4.0**: Software development has been revolutionized by agentic code editors. Developers use natural language prompts ("vibe coding") to let AI write, test, debug, and refactor whole repositories autonomously.
- **Task Automation Platforms**: Tools like Make and Relay.app now feature natural-language agent builders that connect dozens of APIs into event-driven workflows.

### C. Grounded Document Intelligence (The NotebookLM Effect)
One of the fastest-growing categories in 2026 is grounded AI—tools that strictly bound their responses to a user's uploaded repository to eliminate hallucinations.
- **Google NotebookLM**: Popularized source-grounded note taking, citation tracking, and synthetic "Audio Overviews" (conversational podcast generation from raw PDFs and text).
- Enterprise applications now require 100% verifiable citations, linking generated claims directly to exact paragraph offsets in uploaded compliance and legal documents.

## 3. Future Projections & Recommendations
1. **Hybrid AI Stacks**: Power users no longer rely on a single model. A typical workflow uses Claude for deep code architecture, NotebookLM for research analysis, and Midjourney/Veo 3 for visual asset generation.
2. **Context-Window Dominance**: As models support multi-million token context windows, local document indexing and vector-assisted citation engines are critical for instant retrieval and low-latency interaction.`
  },
  {
    id: 'autonomous-agent-arch',
    title: 'Autonomous AI Agent System Design',
    category: 'Engineering Architecture',
    icon: '⚡',
    filename: 'agent-system-architecture.md',
    content: `# Technical Specification: Autonomous AI Agent Architecture

## 1. Overview
This document outlines the standard 4-tier architecture for production-grade Autonomous AI Agents operating in multi-step software and business workflow environments.

## 2. Core Architectural Pillars

### Tier 1: Perception & Context Management
- **Input Processing**: Normalizes multimodal inputs (Text, Code Snippets, Webhooks, Image Payloads).
- **Context Window Buffer**: Maintains immediate conversational context while delegating historic state to memory indexers.

### Tier 2: Reasoning & Planning Engine
- **ReAct Framework**: Implements Reason-Action cycles. The agent formulates hypotheses, plans execution steps, and re-evaluates goals based on tool feedback.
- **Reflection & Self-Correction**: When execution encounters a terminal error or failing build, the agent analyzes standard error logs, adjusts its approach, and retries up to configured thresholds.

### Tier 3: Tool Registry & Execution Sandboxes
- **Safety Protocol**: All tool invocations (filesystem edits, terminal commands, network fetches) pass through explicit security sandboxes.
- **Atomic Operations**: File writes use safe temp-file swap patterns to prevent accidental data loss during multi-file refactors.

### Tier 4: Long-Term Memory & Knowledge Graphs
- **Graph RAG**: Combines vector similarity search with structured knowledge graphs to understand relational dependencies between code modules and database entities.
- **Session Persistence**: Maintains full conversation trajectories, tool execution logs, and output artifacts for post-mortem analysis and auditability.`
  },
  {
    id: 'quantum-hardware-2026',
    title: 'Quantum & Hybrid Computing Brief',
    category: 'Hardware & Science',
    icon: '🔬',
    filename: 'quantum-computing-2026.md',
    content: `# Briefing Note: Quantum & Classical Hybrid Systems (2026)

## 1. Key Breakthroughs
Recent advances in fault-tolerant quantum computing have demonstrated logical qubit error reduction through real-time error detection codes.

## 2. Practical Applications in AI
- **Quantum-Assisted Optimization**: Hybrid algorithms (QAOA) accelerate hyperparameter tuning for massive neural networks.
- **Molecular Simulation**: Accelerated discovery of battery chemistry and room-temperature superconductors using quantum simulation layers integrated into PyTorch pipelines.

## 3. Post-Quantum Security Requirements
With quantum acceleration advancing rapidly, global software systems are migrating to NIST-standardized Post-Quantum Cryptography (PQC) algorithms like ML-KEM and Dilithium for data encryption and digital signatures.`
  }
];
