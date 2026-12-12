# 10 BILLION PAPERS · 百亿论文馆

**10 Billion Papers** (`百亿论文馆`) is a bilingual (**EN / 简体中文**) 16-bit pixel-art AI research agent management and human-history publication gacha game inspired by [`strata-game`](https://github.com/zhangth-c/strata-game).

## Features

- **10,000,000,000 Bijective Publications + 2,787 Real Historical Canon Works:** Maps every integer `paperId ∈ [1, 10,000,000,000]` bijectively across **12 intellectual eras** (`3000 BCE` clay tablets & papyri through `2026+` autonomous preprints) and **90 academic disciplines** across **8 branches**, paired with **2,787 curated real landmark papers, books, and patents** (`1,844` papers, `710` books, `233` patents).
- **Level-Gated Q-Version Frontier Agents:** Manage **GPT** (`Lv.1`), **DeepSeek** (`Lv.6`), **Grok** (`Lv.18`), **Muse** (`Lv.35`), **Claude** (`Lv.60`), and **Gemini** (`Lv.100`), each with custom 16-bit portraits and animated pixel sprites (`typing`, `ultrathink`, `panic`, `eureka`).
- **Citation × Impact × Time Progression:** Publications start at `0` citations and compound citations over **Academic Time Ticks** (`+1` per desk interaction, `+5` per grant opened), calibrated via Monte-Carlo simulation to match `strata-game` progression difficulty from `Lv.1` to `Lv.200`.
- **100 Grants, 82 World Prizes & Trophies, and 35 Pixel Publication Plates:** Unlock **66 real-world field prizes** (Nobel, Turing, Fields, Abel, Pritzker, Compasso d'Oro, Lasker, World Food Prize, Berggruen, and more) alongside **16 career & lab trophy tracks**, plus **125-bit Base32 DOI Seals** to share or verify any publication out of 10 billion.
- **Agent Management Skills vs. Pathologies:** Counter *Sycophancy*, *Reward Hacking*, *Context Rot*, *Hallucinated Citations*, *Loop Drift*, and *Overthinking* using `/grill-me`, `/compact`, `AGENTS.md`, `MCP`, `Subagents`, `5× Worktree Swarms`, and the `Ralph Loop`.

## Local Development

Requires **Node.js ≥ 22.6** (for native TypeScript verification scripts).

```bash
npm install
npm run test:stats    # Run 2,787-work canon, zero-anachronism & Strata difficulty smoke suite
npm run dev           # Start Vite dev server
npm run build:pages   # Build relative-path GitHub Pages bundle into ./dist
```

## Deploying to GitHub Pages

All asset, stylesheet, chunk, and image paths are relative (`./`), so the build works out-of-the-box at any repository subpath (`https://<username>.github.io/<repo-name>/`), root user site (`https://<username>.github.io/`), or custom domain:

1. Push this repository to GitHub (`main` branch):
   ```bash
   git init -b main
   git add .
   git commit -m "Initial commit: 10 Billion Papers"
   git remote add origin https://github.com/<username>/<repo-name>.git
   git push -u origin main
   ```
2. In your GitHub repository, open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**.
3. The included workflow ([`.github/workflows/deploy-pages.yml`](./.github/workflows/deploy-pages.yml)) automatically runs `npm ci`, `npm run test:stats`, and `npm run build:pages`, then publishes `./dist` (including `.nojekyll` and `404.html`) to GitHub Pages on every push to `main`.

## Contact & License

- **Feedback, Bugs & Suggestions:** Open an issue at [github.com/zhangth-c/ten-billion-papers/issues](https://github.com/zhangth-c/ten-billion-papers/issues).
- **License:** Released under the [MIT License](./LICENSE).
