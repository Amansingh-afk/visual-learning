# Visual notes

Free, picture-first notes that take you from zero to confident on machine learning, deep learning and generative AI. Every topic page starts with an everyday analogy, then lets you drag, slide and play with the idea before any maths appears. Each page ends with a step-by-step worked example, a map of every formula, the common mistakes, and where to go next.

No accounts, no tracking, no internet needed.

**Read it online:** https://amansingh-afk.github.io/visual-learning/

## How to open it

1. Download or clone this folder.
2. Double-click `index.html`. It opens in your browser straight from your disk (`file://`).

That is all. There is no build step, no server and no install. Pages work offline in any recent browser, in light or dark mode, on a phone or a desktop.

## What is inside

| Subject | Where | Topics |
|---|---|---|
| Machine learning | `ml/index.html` | 16 topics, from vectors and probability to SVMs, trees, ensembles, K-means and PCA |
| Deep learning & generative AI | `dl/index.html` | 17 topics, from a single neuron to Transformers, LLM finetuning, RAG, diffusion and model compression |
| System design | `sd/index.html` | 65 pages: playbooks, fundamentals, HLD and LLD questions, and an AI-era group (LLM chat and inference, RAG, vector databases, agents, gateways, evals, moderation, plus four AI LLD rounds) |

Work through a subject in order: each page builds on the ones before it.

## How a topic page is laid out

1. **In plain words**: an everyday picture, then the proper terms.
2. **Interactive figure** with "Try this" prompts that set up the interesting cases for you.
3. **What is happening**: the idea, step by step.
4. **Key terms**: every term with a one-line meaning.
5. **The maths, gently**: each formula with every symbol explained.
6. **Remember**: the 4-6 facts to keep.
7. **Go deeper**: a worked example you reveal one line at a time, a formula map, common mistakes (wrong idea vs right idea), and links to related topics.

## Folder structure

```
index.html            home page
ml/                   machine learning: index.html + one page per topic
dl/                   deep learning & generative AI: index.html + one page per topic
sd/                   system design: index.html + one page per question (rules in sd/SD_STYLE_GUIDE.md)
assets/style.css      the shared stylesheet (colours, layout, light and dark themes)
assets/viz.js         a small helper library (global V): plotting, sliders, dragging, steppers
STYLE_GUIDE.md        how to write a page: skeleton, tone, colours, the V API, checklist
```

Everything is plain HTML, CSS and classic JavaScript. There are no frameworks, no CDNs, no web fonts and no `fetch()`, which is why it runs from a double-click.

## Contributing

Corrections and new pages are welcome.

- **Found a wrong number or a confusing sentence?** Open an issue or a pull request that points at the page and the line. Every number on the site should be reproducible: recompute it (for example with `node -e`) and include the calculation.
- **Writing or rewriting a page?** Read [`STYLE_GUIDE.md`](STYLE_GUIDE.md) first, then copy the structure of the exemplar page `ml/gradient-descent.html`. The guide has the full page skeleton, the "Go deeper" skeleton, the class reference, the `V` helper API, the tone rules and a checklist.
- A few rules that keep the site useful for everyone:
  - It must keep working offline from `file://`: no external scripts, fonts, images or links outside the site.
  - Beginner tone: analogy first, intuition before maths, every symbol explained.
  - Accessible: keyboard works everywhere, every figure has a text description, both themes and phone width are checked.
  - Shared files (`assets/style.css`, `assets/viz.js`) change only in a backward-compatible, additive way, because every page depends on them.
- Before you send a change, run the syntax check from the checklist in `STYLE_GUIDE.md` and open the page in light mode, dark mode and at phone width.

## License

MIT, see [LICENSE](LICENSE).
