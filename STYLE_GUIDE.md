# Visual notes: style guide for topic pages

Read this file and the exemplar `ml/gradient-descent.html` before you write a page. Copy the exemplar's structure. Do not invent new page layouts, colours or fonts.

---

## 0. Hard rules (break one and the page is wrong)

1. **Offline from `file://`.** No CDN, no web fonts, no `fetch()`, no ES modules, no `import`. Use classic `<script src="../assets/viz.js"></script>` in `<head>` (no `defer`), then one inline `<script>` at the end of `<body>`.
2. **Only shared assets.** Use `../assets/style.css` and `../assets/viz.js`. Do not edit them. If a page needs a small extra style, put a short `<style>` block in that page's `<head>` and use the existing CSS variables only.
3. **Hand-made graphics.** Inline `<svg>` (preferred) or `<canvas>`. No images, no libraries.
4. **Correct numbers.** Every number in text, tables or readouts must be right. Compute worked examples with `node -e` before you type them. Keep the inline maths in the code identical to the formulas on the page.
5. **Real maths markup.** Use `<sub>` and `<sup>`, never `^` or `_` (for example `x<sup>2</sup>`, `θ<sub>t</sub>`). Use the true minus sign `−` (U+2212) in prose and `V.fmt` / `V.num` for numbers shown by code. Use `×` not `*`, and `≤ ≥ ≈ ≠ √ Σ ∇ ∈` as Unicode. Inside SVG `<text>` you cannot use `<sub>`: use `V.subText(n)` / `V.supText(n)` or Unicode like `θ₁`, `x²`.
6. **No exam material.** No exam tips, no practice-question lists, no "this will be asked", no instructor, course or person names, no "the lecture says".
7. **Beginner tone.** See section 4.
8. **Accessible.** Every `<svg>` has `role="img"` and an `aria-label` (decorative icons: `aria-hidden="true"`). Every control has a `<label>`. Draggable things use `V.drag` (keyboard arrows work). Readouts sit inside `aria-live="polite"`.
9. **Both themes, phone width.** Colour only through CSS classes / variables (section 5). Check at 390 px wide: no horizontal scroll.

---

## 1. File layout and links

```
visual/
  index.html                  home
  ml/index.html               ML topic list
  dl/index.html               DL topic list
  ml/<slug>.html              ML topic pages
  dl/<slug>.html              DL topic pages
  assets/style.css            shared CSS (do not edit)
  assets/viz.js               shared helpers, global V (do not edit)
  sd/                         system design pages (own layout)
```

- **The site is self-contained and open source.** Link only to pages inside `visual/` (relative paths such as `../dl/optimizers.html`). No links to outside notes, files or websites, and no section codes such as "g-1" or "a19".
- If you write a page from your own source material, use it as a content source only: never link to it, quote its file names, or say "the notes/lecture says". Every key term in that material must appear on your page (in the Key terms list at least).

### Page order (for kicker "Topic N of 16" and prev/next)

**ML** (`ml/`):

| # | slug | title | group (kicker) |
|---|------|-------|-------|
| 1 | vectors-projections | Vectors, dot product & projection | Foundations |
| 2 | eigen-covariance | Eigenvectors, PSD & covariance | Foundations |
| 3 | bayes-probability | Probability, conditioning & Bayes | Foundations |
| 4 | mle-convexity | Maximum likelihood & convexity | Foundations |
| 5 | linear-regression | Linear regression, least squares & R² | Regression & model selection |
| 6 | bias-variance | Bias-variance, overfitting & cross-validation | Regression & model selection |
| 7 | ridge-lasso | Ridge & LASSO regularization | Regression & model selection |
| 8 | gradient-descent | Gradient descent, SGD & momentum | Gradient descent & classification |
| 9 | logistic-regression | Logistic regression & GDA | Gradient descent & classification |
| 10 | classifier-metrics | Confusion matrix, precision/recall & ROC | Gradient descent & classification |
| 11 | lagrange-kkt | Constrained optimization, Lagrange & KKT | Constrained optimization & SVMs |
| 12 | svm | Support vector machines & kernels | Constrained optimization & SVMs |
| 13 | decision-trees | Decision trees, impurity & pruning | Trees, ensembles & unsupervised learning |
| 14 | ensembles | Bagging, random forests & AdaBoost | Trees, ensembles & unsupervised learning |
| 15 | kmeans | Clustering & K-means | Trees, ensembles & unsupervised learning |
| 16 | pca | Principal component analysis | Trees, ensembles & unsupervised learning |

**DL** (`dl/`):

| # | slug | title | group (kicker) |
|---|------|-------|-------|
| 1 | neuron-mlp | Neurons, perceptron & MLP | Neural network basics |
| 2 | activations | Activation functions | Neural network basics |
| 3 | loss-functions | Loss functions | Neural network basics |
| 4 | backprop | Backpropagation & vanishing gradients | Neural network basics |
| 5 | optimizers | Optimizers: SGD, momentum, RMSProp, Adam | Neural network basics |
| 6 | regularization-normalization | Regularization, dropout & normalization | Neural network basics |
| 7 | convolution | Convolution, padding, stride & pooling | Vision: convolutional networks |
| 8 | cnn-architectures | CNN architectures, transfer learning & detection | Vision: convolutional networks |
| 9 | rnn-lstm | RNNs, LSTM & GRU | Sequences |
| 10 | word-embeddings | Word embeddings | Language & Transformers |
| 11 | attention | Attention: queries, keys, values | Language & Transformers |
| 12 | transformer | The Transformer | Language & Transformers |
| 13 | tokenization-decoding | Tokenization & decoding | Language & Transformers |
| 14 | pretraining-finetuning | Pretraining (BERT/GPT/T5), finetuning & LoRA | Large language models in practice |
| 15 | prompting-rag-agents | Prompting, RAG & agents | Large language models in practice |
| 16 | generative-models | Generative AI: VAE, GAN, diffusion | Generative & efficient models |
| 17 | compression-multimodal | Small models, compression & multimodal | Generative & efficient models |

DL has 17 topics: DL kickers say "Deep learning · Topic N of 17 · GROUP". ML kickers say "Machine learning · Topic N of 16 · GROUP".

Prev/next: the first page of a subject has no "Previous" link (omit the `<a class="prev">`, keep the next one in column 2). The last page has no "Next" link. Do not link across subjects.

---

## 2. Page skeleton (copy exactly, then fill)

Sections in this order. Number the story `h2`s 01, 02, 03 … in order of appearance.

1. Top bar + breadcrumb
2. **Hero**: kicker, `h1` title, one-line big idea (`.big-idea`, one `<em>` on the key phrase), `.hero-meta` (time + what it needs)
3. **01 In plain words**: `.callout.analogy` FIRST, then 1-2 short paragraphs and a bullet list mapping the analogy to the proper terms (`<span class="t">term</span>`)
4. **Interactive viz** (`figure.viz`) with controls, readouts, a verdict line, and a **Try this** list of 3-6 guided prompts with "Set it up" buttons
5. **02 What is happening**: `ol.steps`, step-by-step, plus a small worked table if helpful
6. Optional: a second viz and its own short story section (the exemplar does this)
7. **Key terms**: `dl.terms` with every key term from the note sections (bold term + one-line meaning)
8. **The maths, gently**: each formula in `.math`, followed by `dl.where` explaining EVERY symbol. Short worked numbers.
9. **Remember**: `.callout.remember` with a numbered list of 4-6 facts
10. **Go deeper** (self-contained, see section 2b): worked example stepper(s), formula map, common mistakes, where this leads
11. `nav.pager` prev/next
12. Footer, then the inline script

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>SHORT TOPIC NAME · Visual ML notes</title>   <!-- DL pages: "· Visual DL notes" -->
<meta name="description" content="ONE SENTENCE.">
<link rel="stylesheet" href="../assets/style.css">
<script src="../assets/viz.js"></script>
</head>
<body>
<a class="skip-link" href="#main">Skip to content</a>

<header class="topbar">
  <a class="brand" href="../index.html" aria-label="Visual notes home">
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M5 15 Q9 6 12 12 T19 9" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="19" cy="9" r="2" class="f-accent"/></svg>
    Visual notes
  </a>
  <nav class="topbar-right" aria-label="Subjects">
    <!-- put aria-current="page" on the link of YOUR subject -->
    <a href="../ml/index.html" aria-current="page">Machine learning</a>
    <a href="../dl/index.html" class="hide-sm">Deep learning</a>
    <button class="theme-toggle" type="button" data-theme-toggle aria-label="Switch theme">
      <svg class="icon-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>
      <svg class="icon-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
    </button>
  </nav>
</header>

<nav class="crumbs" aria-label="Breadcrumb">
  <ol>
    <li><a href="../index.html">Home</a></li>
    <li><a href="index.html">Machine learning</a></li>          <!-- DL: "Deep learning & generative AI" -->
    <li aria-current="page">SHORT TOPIC NAME</li>
  </ol>
</nav>

<main id="main">

<header class="hero">
  <p class="kicker">Machine learning · Topic N of 16 · GROUP NAME</p>
  <h1>FULL TOPIC TITLE</h1>
  <p class="big-idea">ONE SENTENCE BIG IDEA with <em>the key phrase</em> emphasised.</p>
  <div class="hero-meta"><span>About 15 minutes</span><span>Needs: PREREQUISITE IN PLAIN WORDS</span></div>
</header>

<section class="story" aria-labelledby="s-plain">
  <h2 id="s-plain"><span class="num">01</span>In plain words</h2>
  <div class="callout analogy">
    <span class="callout-label">Picture this</span>
    <p>EVERYDAY ANALOGY. Short sentences.</p>
  </div>
  <p>Bridge from the analogy to the real thing.</p>
  <ul>
    <li>The <strong>everyday thing</strong> is the <span class="t">technical term</span>: one-line meaning.</li>
  </ul>
</section>

<figure class="viz" id="viz1" aria-labelledby="viz1-title">
  <div class="viz-head">
    <h3 id="viz1-title">Imperative title: what to do</h3>
    <p>One or two sentences: what the picture shows and what you can drag.</p>
  </div>
  <div class="viz-stage">
    <svg id="v1-svg" role="img" aria-label="DESCRIBE THE PICTURE"></svg>
  </div>
  <ul class="legend" aria-hidden="true">
    <li class="c-blue"><span class="swatch"></span><span class="c-muted">data</span></li>
    <li class="c-accent"><span class="swatch dot"></span><span class="c-muted">the focal thing</span></li>
  </ul>
  <div class="controls">
    <div class="control">
      <span class="label" id="v1-mode-label">Mode</span>
      <div class="seg" role="radiogroup" aria-labelledby="v1-mode-label">
        <input type="radio" name="v1-mode" id="v1-mode-a" value="a" checked><label for="v1-mode-a">Option A</label>
        <input type="radio" name="v1-mode" id="v1-mode-b" value="b"><label for="v1-mode-b">Option B</label>
      </div>
    </div>
    <div class="control grow">
      <label for="v1-k">Name <span class="m"><i>k</i></span></label>
      <input type="range" id="v1-k" min="0" max="1" step="0.01" value="0.5">
      <output id="v1-k-out" for="v1-k"></output>
    </div>
    <label class="switch"><input type="checkbox" id="v1-show"> Show something</label>
    <div class="btn-row">
      <button class="btn" type="button" id="v1-step">Step</button>
      <button class="btn primary" type="button" id="v1-run">Run</button>
      <button class="btn" type="button" id="v1-reset">Reset</button>
    </div>
  </div>
  <div class="readouts" aria-live="polite">
    <div class="readout"><span class="k">Name</span><span class="v" id="v1-r1">0</span></div>
    <div class="readout accent"><span class="k">Main result</span><span class="v" id="v1-r2">0</span></div>
  </div>
  <p class="verdict" id="v1-verdict" aria-live="polite"></p>   <!-- add class good / bad from code -->

  <p class="try-title">Try this</p>
  <ul class="try">
    <li><span><strong>Short name.</strong> What to set and what you will see.</span><button class="btn small" type="button" data-try="key1">Set it up</button></li>
  </ul>
  <figcaption><strong>Setup:</strong> the exact function / data used, so the numbers can be checked.</figcaption>
</figure>

<section class="story" aria-labelledby="s-what">
  <h2 id="s-what"><span class="num">02</span>What is happening</h2>
  <ol class="steps">
    <li><strong>Step name.</strong> One to three short sentences.</li>
  </ol>
</section>

<section class="story" aria-labelledby="s-terms">
  <h2 id="s-terms"><span class="num">03</span>Key terms</h2>
  <dl class="terms">
    <div><dt>Term</dt><dd>One-line plain meaning.</dd></div>
  </dl>
</section>

<section class="story" aria-labelledby="s-maths">
  <h2 id="s-maths"><span class="num">04</span>The maths, gently</h2>
  <h3>Sub-idea</h3>
  <p>One sentence of why.</p>
  <div class="math"><i>y</i> = <i>w</i><sup>T</sup><i>x</i> + <i>b</i></div>
  <dl class="where">
    <div><dt><i>w</i></dt><dd>meaning of every symbol, in words</dd></div>
  </dl>
  <!-- multi-line: <div class="math left">line 1<br>line 2</div> ; inline maths: <span class="m">…</span> -->
  <div class="callout warn"><span class="callout-label">Watch out</span><p>Common confusion.</p></div>
</section>

<section class="story" aria-labelledby="s-remember">
  <h2 id="s-remember"><span class="num">05</span>Remember</h2>
  <div class="callout remember">
    <span class="callout-label">Remember</span>
    <ol><li>Fact.</li></ol>
  </div>
</section>

<!-- GO DEEPER: copy the full skeleton from section 2b -->
<section class="story go-deeper" aria-labelledby="s-deeper">
  <h2 id="s-deeper"><span class="num">06</span>Go deeper</h2>
  …
</section>

<nav class="pager" aria-label="Previous and next topic">
  <a class="prev" href="PREV.html"><small>← Previous</small><span class="title">Prev title</span></a>
  <a class="next" href="NEXT.html"><small>Next →</small><span class="title">Next title</span></a>
</nav>
</main>

<footer class="site-foot">Free, open-source visual notes. Works offline.</footer>

<script>
(function () {
  'use strict';
  // page code: use V.* helpers, no globals
})();
</script>
</body>
</html>
```

---

## 2b. The Go deeper section (copy, then fill)

It replaces the old link list. It sits after Remember and before the pager, and it must make sense on its own: a reader who never saw any other material should be able to learn from it. Four parts, as `h3`s, in this order. Live exemplar: `ml/gradient-descent.html`.

1. **Worked example, step by step**: the 1-2 most important worked examples of the topic, as steppers. One line of working per step (`.step-work`) plus a plain-English line (`.step-why`, the CSS adds "What just happened:"). 4-8 steps each. Add a small figure (`.stepper-fig`, viewBox about 320 × 230) that redraws per step when a picture helps. Compute every number with node first, and compute the figure from the same formulas in the script so it cannot disagree with the text.
2. **Formula map**: every formula on the page, one `li.formula-card` each: a short name, the formula (`.math`, `.math.left` for several lines), a `dl.where` naming each symbol, and a `p.use-when` (the CSS adds "Use it when"). Write the use-when as the end of that sentence.
3. **Common mistakes**: 3-5 traps, each a wrong idea vs the right idea, side by side (they stack on phones). Not quiz questions: state the trap, then the fix. Add a tiny `figure.mistake-pic` (viewBox about 420 × 150-180) where a picture makes the trap obvious.
4. **Where this leads**: 2-3 `a.lead-card` links to other topic pages in this site, each with a one-line reason. Kicker examples: "Next topic", "Look back", "Deep learning", "Uses this".

```html
<!-- ============ GO DEEPER ============ -->
<section class="story go-deeper" aria-labelledby="s-deeper">
  <h2 id="s-deeper"><span class="num">06</span>Go deeper</h2>
  <p>One sentence: what this section gives you.</p>

  <h3 id="s-worked">Worked example, step by step</h3>
  <p>Press <strong>Next step</strong> to reveal one line of working at a time.</p>

  <!-- with a figure: give it an id and call V.stepper in the page script -->
  <div class="stepper" role="group" id="ws1" aria-labelledby="ws1-title">
    <div class="stepper-head">
      <h4 id="ws1-title">Example 1: SHORT NAME</h4>
      <p>The setup: data, formula, starting values.</p>
    </div>
    <div class="stepper-body">
      <figure class="stepper-fig">                    <!-- optional; omit the whole figure if no picture -->
        <svg id="ws1-svg" role="img" aria-label="WHAT THE PICTURE SHOWS"></svg>
        <figcaption id="ws1-cap" aria-hidden="true"></figcaption>
      </figure>
      <ol class="stepper-steps">
        <li><div class="step-work">One line of working, with <i>x</i><sup>2</sup> = 4.</div>
            <p class="step-why">What this line did, in plain words.</p></li>
        <li><div class="step-work">…</div><p class="step-why">…</p></li>
      </ol>
    </div>
  </div>

  <!-- no figure: data-auto sets it up, no script needed -->
  <div class="stepper" role="group" data-auto aria-labelledby="ws2-title"> … same inside, without .stepper-fig … </div>

  <h3 id="s-formulas">Formula map</h3>
  <p>Every formula on this page, with each symbol named and when to reach for it.</p>
  <ul class="formula-map">
    <li class="formula-card">
      <h4>Formula name</h4>
      <div class="math"><i>y</i> = <i>w</i><sup>T</sup><i>x</i> + <i>b</i></div>
      <dl class="where">
        <div><dt><i>w</i></dt><dd>meaning</dd></div>
      </dl>
      <p class="use-when">you want to … (finishes the sentence "Use it when …").</p>
    </li>
  </ul>

  <h3 id="s-mistakes">Common mistakes</h3>
  <ul class="mistakes">
    <li class="mistake">
      <h4>"The trap, as people say it"</h4>
      <div class="mistake-pair">
        <div class="mistake-wrong"><p>The wrong idea.</p></div>
        <div class="mistake-right"><p>The right idea, with a concrete number if possible.</p></div>
      </div>
      <figure class="mistake-pic">                     <!-- optional -->
        <svg id="mk1-svg" role="img" aria-label="DESCRIBE"></svg>
        <figcaption>One line.</figcaption>
      </figure>
    </li>
  </ul>

  <h3 id="s-leads">Where this leads</h3>
  <ul class="leads">
    <li><a class="lead-card" href="OTHER.html"><span class="lead-kicker">Next topic</span><span class="lead-title">Exact page title</span><span class="lead-why">Why go there next, one line.</span></a></li>
  </ul>
</section>
```

**Stepper API** (`assets/viz.js`):

```js
// root: element or selector. steps: optional [{work, why}] HTML strings (omit to use the <li>s in the markup).
// opts.onStep(i, api): i = 0-based index of the newest visible step; runs at start and after every change.
var st = V.stepper('#ws1', { onStep: function (i) { drawFigure(i); } });
// returns { next(), back(), all(), reset(), go(n), shown(), count, el }   (shown() = visible steps, 1..count)
// also accepted: V.stepper(root, opts) and V.stepper(root, stepsArray, opts); opts.start (default 1), opts.hint (false hides the keyboard tip)
```

- It builds the bar: "Step k of n", ← Back, Next step →, Show all, Reset (disabled at the ends), and a visually hidden `aria-live` line that reads out the new step.
- Keyboard: Tab to the buttons; with focus inside the stepper, ← / → step, Home resets, End shows all.
- With JavaScript off, every step is visible (steps are hidden only after `V.stepper` runs).
- For the figure, keep a table of per-step states (`STATE[i]`) and redraw from it in `onStep`, as in the exemplar. Small figures are not text-boosted on phones (section 13 boost applies to 640-wide charts only).

### Upgrading an older page

Older pages still carry leftovers from before the site went open source. When you add Go deeper to one, also:

- Delete the old Go deeper block: its intro paragraph ("The full notes have every derivation…", including any sentence explaining codes such as a1 or b3) and the whole `ul.deeper` list.
- Delete every inline link into outside notes anywhere in the page (some sit mid-paragraph, for example "(see t-6)"), and rewrite sentences such as "as in the notes" or "the full formula is in the notes (f-7)" so they stand alone: give the fact or formula on the page instead.
- Replace the footer text with `Free, open-source visual notes. Works offline.`
- Delete any inline `<style>` copy of `details.more` (it is in style.css now).
- Renumber the `h2` numbers if Go deeper changes the count.

## 3. Class reference (all defined in `assets/style.css`)

**Layout**: `.topbar`, `.brand`, `.topbar-right`, `.theme-toggle` (needs `data-theme-toggle`), `.crumbs`, `main`, `.hero`, `.kicker`, `.big-idea`, `.hero-meta`, `.story` (reading column, 44rem), `.page` (wide column, 60rem), `.prose`, `.lead`, `.site-foot`, `.visually-hidden`.

**Story parts**: `h2 > .num` (section number), `ol.steps` (numbered circles; start each item with `<strong>`), `.t` (inline technical term, first use), `.m` (inline maths), `.math` / `.math.left` (display maths; `.eq-note` inside for a small note), `dl.where` (symbol explanations, needs `<div><dt><dd>` rows), `.table-wrap > table` (`td.num` right-aligns numbers, `<caption>` explains), `.chips > .chip` (glossary chips, optional).

**Callouts**: `.callout` + one of `.analogy` (gold, "Picture this"), `.term` (blue, a definition box), `.remember` (green), `.warn` (red, "Watch out"). First child is `<span class="callout-label">`.

**Key terms**: `dl.terms > div > dt + dd`.

**Viz**: `figure.viz`, `.viz-head` (h3 + p), `.viz-stage` (holds svg/canvas; sets `touch-action:none`), `.viz-grid` (two columns 3:2) / `.viz-grid.even` (1:1), stacks on phones, `.legend > li.c-COLOR > .swatch[.dot|.dash]`, `.controls`, `.control` / `.control.grow` (label + range + output), `.btn`, `.btn.primary`, `.btn.small`, `.btn-row`, `.seg` (radio group pill toggle: input then label, input is visually hidden), `.switch` (checkbox), `.readouts > .readout[.accent] > .k + .v`, `.verdict[.good|.bad]`, `.try-title`, `ul.try > li > span + button.btn.small`, `figcaption`. Static diagram: `figure.fig > svg + figcaption`.

**Navigation**: `nav.pager > a.prev / a.next > small + span.title`. (`ul.deeper` is legacy: do not use it on new pages.)

**Go deeper** (section 2b): `section.story.go-deeper`, `.stepper` (+ `.stepper-head`, `.stepper-body`, `.stepper-fig`, `ol.stepper-steps > li > .step-work + p.step-why`; the bar `.stepper-bar` / `.stepper-count` / `.stepper-hint` is built by `V.stepper`), `ul.formula-map > li.formula-card > h4 + .math + dl.where + p.use-when`, `ul.mistakes > li.mistake > h4 + .mistake-pair > .mistake-wrong + .mistake-right` (+ optional `figure.mistake-pic > svg + figcaption`), `ul.leads > li > a.lead-card > span.lead-kicker + span.lead-title + span.lead-why`. Collapsible: `details.more > summary` (now in style.css: delete any inline copy of its `<style>` from your page).

**Index pages** (already built): `.tiles/.tile`, `.group/.group-head`, `.cards/.card/.thumb/.card-num/.card-title/.card-desc`.

**Do not** put `text-transform: uppercase` on anything containing Greek letters (η becomes H). `.readout .k` is already not uppercase.

### SVG classes (use inside every `<svg>`; they follow the theme automatically)

| class | use |
|---|---|
| `grid` | background grid lines (hairline, `--line`) |
| `ax` | axis lines (`--line-strong`) |
| `tick` | tick numbers, 11px muted |
| `lbl` / `lbl-sm` / `lbl-muted` | labels 13px ink / 11px ink-2 / 12px muted |
| `lbl-math` | italic serif maths label, 15px (θ, x, w) |
| `lbl-mono` | monospace technical sublabel (shapes, sizes) |
| `ann` + `leader` | annotation: italic serif note + dashed leader line |
| `node` / `node focal` / `node soft` | boxes and circles in diagrams (surface + hairline; focal = accent tint) |
| `edge` | connector lines in diagrams |
| `curve` (+ `thin`, `dashed`, `dotted`) | data lines, 2.25px (thin 1.25px); combine with a colour `s-*` |
| `handle`, `ring`, `halo` | draggable groups: put a `<circle class="ring" r="16">` (focus ring and bigger touch target) + the visible shape in a `<g>`, then `V.drag(g, …)` |
| `s-X` / `f-X` / `fs-X` | stroke / fill / soft fill in colour X: `ink`, `ink2`, `muted`, `line`, `accent`, `blue`, `green`, `red`, `violet`, `gold`; also `f-surface`, `f-paper`, `f-none`, `s-none` |
| `c-X` (HTML) | text colour X for legends and inline highlights |

Never write a hex colour or `fill="#..."` in a page. Use classes (SVG) or `V.colors()` (canvas).

---

## 4. Tone and writing rules

- Reader: a total beginner who knows basic probability and almost nothing else. Talk to them ("you").
- **Analogy first, then the term.** Everyday picture → bold proper term → one-line definition. Example: "Your stride length is the **learning rate**: how big each step is."
- **Intuition before maths.** No formula before the reader has seen the picture move.
- Short sentences (aim under 20 words). One idea per sentence. Active voice. No filler ("basically", "simply", "just", "obviously", "it is easy to see").
- Every symbol is explained the first time it appears, in a `dl.where` right under the formula.
- Mark the first use of a technical word with `<span class="t">…</span>` and make sure it is in Key terms.
- Cover every key term of the topic: check your source material's bold words and summary boxes.
- Worked numbers: small, round, and checked with node. Show at most 3-5 rows of iterations.
- No exam talk, no question lists, no names of people, courses or lectures. Named methods (Adam, ResNet, BERT, LoRA) are fine.
- British or American spelling: the site uses "optimisation"/"standardise" in prose and "optimization", "regularization" in titles. Be consistent within a page.

---

## 5. Colour usage

Palette (CSS variables, light and dark defined in style.css): paper/surface/sunk backgrounds, `ink`, `ink-2`, `muted`, `line`, `line-strong`, and six hues each with a `-soft` tint.

| colour | meaning (keep it consistent across all pages) |
|---|---|
| `accent` (tangerine) | **the focal thing**: the current point, the ball, the chosen answer, the moving threshold. 1-2 elements per figure, no more. |
| `blue` | data, inputs, the main curve, class A / class 0 / negatives |
| `red` | errors, residuals, loss, wrong answers, class B / class 1 / positives, warnings |
| `green` | correct, the optimum / target region, "good" |
| `violet` | maths objects: gradients, tangents, eigenvectors, second vector, projections |
| `gold` | analogies and highlights only (rare in charts) |
| `muted` / `line` | ghosts, previous runs, guides, contours, inactive things |

For heatmaps on canvas, blend between `V.colors().surface` and a hue with `V.mix(a, b, t)` (sequential), or between `blue` and `red` through `surface` (diverging). Redraw canvases in `V.onTheme(redraw)`.

---

## 6. Diagram rules (clean editorial look)

- Hairline strokes (1px) for structure, 2.25px only for the curve or path that matters. No shadows, no gradients, no glows, no 3D.
- One accent per figure. Everything else neutral or in the meaning colours above.
- Corner radius at most 8 (`rx="3"`–`rx="8"`). Coordinates and gaps on a 4px grid where practical.
- Labels sit next to the thing they name (direct labelling) instead of a far-away legend when possible. Use `ann` + `leader` for a note that points at something.
- Default chart viewBox width 640 (heights 300-420). Use `V.plot` so margins and clip paths are consistent. Keep axes on the edges (`origin:false`) unless the zero lines matter (vectors, 2D parameter spaces: `origin:true`).
- Equal axis scales when geometry matters (angles, circles, projections, contours): compute the y-range from the x-range and plot size as the exemplar's ravine does.
- Every figure must still make sense in dark mode and at 390 px wide.
- If a diagram is just a list, use a list. Every node must earn its place.
- Motion: step-based animations with `V.ticker`. If `V.reducedMotion()` is true, Run jumps straight to the end state.

---

## 7. The `V` helper API (`assets/viz.js`, global `window.V`)

DOM
- `V.ready(fn)`: run after DOM is ready.
- `V.$(sel, parent?)`, `V.$$(sel, parent?)`: query one / all (array).
- `V.el(tag, attrs, parent?)`: create HTML element. `V.svg(tag, attrs, parent?)`: create SVG element. Attrs: any attribute; `text` sets textContent, `html` sets innerHTML; `null/false` removes. Write `'class'` with quotes.
- `V.attr(el, attrs)`: update attributes. `V.clear(el)`: remove children. `V.text(elOrSel, s)`: set text if changed.

Maths
- `V.clamp(x, lo, hi)`, `V.lerp(a, b, t)`, `V.range(n)`, `V.linspace(a, b, n)`, `V.sum(arr)`, `V.mean(arr)`, `V.variance(arr, sample?)`.
- `V.sigmoid(z)`, `V.softmax(arr, T=1)`, `V.rad(deg)`, `V.deg(rad)`.
- `V.normalPdf(x, mu, sigma)`.

Formatting (true minus sign, no "−0.00")
- `V.fmt(x, d=2)`: fixed decimals. `V.num(x, sig=3)`: significant digits, trims zeros, ×10ⁿ for huge/tiny. `V.pct(x, d=0)`: "12%".
- `V.supText(n)`, `V.subText(n)`: Unicode super/subscript strings for SVG text.

Scales and plotting
- `V.scale([d0,d1], [r0,r1])` → `s(x)`, `s.invert(px)`, `s.ticks(n)`, `s.domain`, `s.range`.
- `V.ticks(a, b, n)`: nice tick values.
- `V.plot(svg, {w, h, m:{t,r,b,l}, x:[min,max], y:[min,max]})` → `{svg, g, xs, ys, iw, ih, x0, x1, y0, y1, w, h, clipId, layer(name, unclipped?)}`. Sets the viewBox. `layer(name)` returns a `<g>` clipped to the plot area (created on first call, so call them in back-to-front order).
- `V.axes(g, xs, ys, {xTicks, yTicks, grid, xLabel, yLabel, fmtX, fmtY, origin})`: clears g and draws grid, axes, ticks, labels.
- `V.path([[x,y],…])`: path `d` from pixel points. `V.fnPath(f, xs, ys, a, b, n=200, yLo?, yHi?)`: path `d` for y = f(x), broken where f is not finite or far off-chart.
- `V.uid(prefix)`, `V.defs(svg)`, `V.arrowMarker(svg, color='ink2', size=7)` → `"url(#id)"` for `marker-end` (color is a palette name like `'accent'`, `'violet'`).
- `V.svgPoint(svg, evt)` → `{x, y}` in viewBox units.

Interaction
- `V.drag(el, {svg, onStart, onMove(p, e), onEnd, getPos() → {x,y}, keyStep=4, label})`: pointer drag (mouse, touch, pen) plus arrow keys (Shift = ×5). Makes el focusable with an aria-label. `p` is in viewBox units; convert with `xs.invert(p.x)`.
- `V.bindSlider(inputOrSel, {out, fmt, onInput(v)})` → `{el, get(), set(v, silent?)}`: keeps the `<output>` text, `aria-valuetext` and the filled track in sync.
- `V.bindRadios(name, onChange(value), scope?)` → `{get(), set(value, silent?)}`.
- `V.bindCheck(inputOrSel, onChange(bool))` → `{get(), set(bool, silent?)}`.

Random (seeded: same picture on every load)
- `V.rng(seed)` → function returning floats in [0, 1) (mulberry32).
- `V.gauss(rng, mu=0, sigma=1)`: normal sample (Box-Muller). `V.randint(rng, lo, hi)`. `V.shuffle(arr, rng)` (copy).

Vectors and matrices (plain arrays; matrix = array of rows)
- `V.vec.add, sub, scale(a,k), dot, norm, dist, unit, angle (radians), proj(a onto b), rot(a, radians), cos`.
- `V.mat.zeros(r,c), identity(n), T(A), mul(A,B), mulVec(A,v), det2(A), inv2(A), eig2(A)` (→ `{real:true, values:[l1≥l2], vectors:[v1,v2]}` or `{real:false, re, im}`), `solve(A,b)`, `lstsq(X,y)`, `cov2(points, sample=true)`.
- **Watch out:** `cov2` divides by *n* − 1 by default. The eigen/PCA pages divide by *n*, so pass `false`: `V.mat.cov2(pts, false)`.

Colour and theme
- `V.colors()` → current palette as hex strings: `paper, surface, sunk, ink, ink2, muted, line, lineStrong, accent, accentSoft, blue, blueSoft, green, greenSoft, red, redSoft, violet, violetSoft, gold, goldSoft`. Cached; refreshed on theme change.
- `V.onTheme(cb)`: run cb after any theme change (redraw canvases here; SVG classes update by themselves).
- `V.isDark()`, `V.mix(hexA, hexB, t)`, `V.alpha(hex, a)`, `V.hexToRgb(hex)`.
- `V.initTheme()`: wires `[data-theme-toggle]` buttons. Runs automatically; you do not call it. Saved in localStorage inside try/catch.

Canvas
- `V.canvas(cv, w, h)` → 2D context scaled for HiDPI, with `ctx.W`, `ctx.H`. `V.canvasPoint(cv, evt, w, h)`.

Animation
- `V.loop(fn(dt, total))` → `{start, stop, toggle, running, onStop(cb)}`; return `false` from fn to stop.
- `V.ticker(step, intervalSeconds)` → same API; calls `step()` every interval; `step()` returns false to stop. Use for Run buttons (see exemplar: label flips Run/Pause, `onStop` resets it).
- `V.reducedMotion()`, `V.debounce(fn, ms)`.

### Script pattern (from the exemplar)

```js
(function () {
  'use strict';
  var svg = V.$('#v1-svg');
  var P = V.plot(svg, { w: 640, h: 340, m: { t: 16, r: 16, b: 36, l: 44 }, x: [-3, 9], y: [-2, 40] });
  V.axes(P.layer('axes', true), P.xs, P.ys, { xLabel: 'parameter θ', yLabel: 'loss L(θ)' });
  var curve = V.svg('path', { 'class': 'curve s-blue' }, P.layer('curve'));
  var state = { k: 0.5 };
  function draw() {
    curve.setAttribute('d', V.fnPath(function (x) { return state.k * x * x; }, P.xs, P.ys, -3, 9));
    V.text('#v1-r1', V.fmt(state.k, 2));
  }
  var k = V.bindSlider('#v1-k', { out: '#v1-k-out', fmt: function (v) { return V.fmt(v, 2); }, onInput: function (v) { state.k = v; draw(); } });
  var TRY = { key1: { k: 0.2 } };
  V.$$('[data-try]').forEach(function (b) {
    b.addEventListener('click', function () { var p = TRY[b.getAttribute('data-try')]; k.set(p.k); });
  });
  state.k = k.get();
  draw();
})();
```

Use `var` and plain functions in page scripts (no arrow-function requirement either way, but keep one style). Prefix ids per viz (`v1-…`, `v2-…`). Use `data-try`, `data-try2` … per viz.

---

## 8. Checklist before you finish a page

- [ ] Opens by double-click (file://) with no console errors, in light and dark, and at 390 px wide without sideways scroll.
- [ ] Head has `../assets/style.css` and `../assets/viz.js` (no defer); no other external resource anywhere.
- [ ] Sections in order: hero → 01 In plain words (analogy first) → viz with Try this → What is happening → Key terms → The maths, gently → Remember → Go deeper (stepper, formula map, mistakes, leads) → pager.
- [ ] Every key term of the topic appears in Key terms with a one-line meaning.
- [ ] Every formula has a `dl.where` that explains every symbol. `<sub>/<sup>` only, never `^`/`_` in visible text.
- [ ] Every number on the page verified with `node -e`. Viz readouts agree with the static text for the same settings (test a "Try this" preset and compare).
- [ ] Controls: labels, `aria-live` readouts, keyboard works (Tab to sliders, buttons, radios; arrow keys move drag handles).
- [ ] SVGs have `role="img"` + `aria-label`. Only class-based colours; one accent per figure.
- [ ] No exam/practice-question content, no person/course names, no "the lecture says".
- [ ] Go deeper: stepper Next/Back/Show all/Reset work by mouse and keyboard; every stepper number checked with node; every formula on the page is in the formula map; 3-5 mistakes; 2-3 "where this leads" links, all inside the site.
- [ ] No link leaves the site (`grep -n 'href="\.\./\.\./\|href="http' PAGE.html` prints nothing), no section codes, no "the notes say". Prev/next match the order tables above.
- [ ] Syntax check: extract the inline script and run `node --check`:
  `python3 -c "import re,sys;s=open(sys.argv[1]).read();open('/tmp/x.js','w').write('\n'.join(re.findall(r'<script>(.*?)</script>',s,re.S)))" PAGE.html && node --check /tmp/x.js`
  (use your scratchpad directory instead of /tmp if you have one).
- [ ] Optional render check (headless Chromium is installed):
  `~/.cache/ms-playwright/chromium_headless_shell-1254/chrome-headless-shell-linux64/chrome-headless-shell --no-sandbox --window-size=1100,3000 --virtual-time-budget=3000 --screenshot=OUT.png file:///ABS/PATH/PAGE.html`
  Add `--blink-settings=preferredColorScheme=0` for dark mode, `--window-size=390,2600` for phone width.
