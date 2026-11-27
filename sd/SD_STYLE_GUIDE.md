# System design section: style guide

Read this file and the three exemplar pages before you write a page:

- `sd/url-shortener.html`: the HLD question exemplar. Copy its structure for every HLD page.
- `sd/lld-playbook.html`: the LLD exemplar. Its class diagram (drawn with `SD.classBox`), runnable code and tests are the model for LLD pages.
- `sd/hld-playbook.html`: the house style for estimates, scripts (`ul.script`) and rubric tables.

The SD section has its **own layout**. The root `STYLE_GUIDE.md` rules still apply where they make sense (offline, accessible, both themes, no outside links, correct numbers), but the ML/DL page skeleton (analogy, viz, "maths, gently", Go deeper) does **not** apply here.

---

## 0. Hard rules

1. **Offline from `file://`.** No CDN, no web fonts, no `fetch()`, no ES modules. Head loads exactly these four, in this order, no `defer`:
   `../assets/style.css`, `../assets/sd.css`, `../assets/viz.js`, `../assets/sd.js`.
2. **Do not edit** `assets/style.css`, `assets/viz.js`, `assets/sd.css` or `assets/sd.js`. If a page needs a tiny extra style, add a short `<style>` in that page's `<head>` using CSS variables only. If you think the shared SD files need a change, say so in your report instead.
3. **No hex colours** anywhere in a page. Colours come from classes (section 4) or CSS variables.
4. **One question, one answer per page.** The answer is spoken, first person, in the real order of the round.
5. **Every number is computed, not guessed.** Run the arithmetic in `python3` before you type it. State assumptions (record size, peak factor) in the table caption.
6. **All Python is complete and runnable** with `python3` (3.11+; the machine has 3.13). LLD code: dataclasses, enums, typing, `abc`, `threading` where shared state exists, and a small `if __name__ == "__main__":` demo with `assert`s. Run it before you paste it.
7. **Escape code** when you paste it into HTML: `&` → `&amp;`, `<` → `&lt;`, `>` → `&gt;` (python: `html.escape(src, quote=False)`).
8. **Accessible.** Every `<svg>` has `role="img"` + a full-sentence `aria-label` describing the whole diagram (decorative icons: `aria-hidden="true"`). Wide diagrams sit in `.sd-canvas` with `tabindex="0" role="region" aria-label="…, scrollable"`.
9. **Both themes, phone width.** Check at 390 px: the page must not scroll sideways (diagrams scroll inside `.sd-canvas`).
10. **No personal info, no company names as employers, no "this was asked at X".** Real products and techniques (Kafka, Redis, DynamoDB, Snowflake IDs, Raft) are fine and expected. Use `example` domains (`sho.example`, `shop.example`).
11. **Links stay inside the site** (`grep -n 'href="http' PAGE.html` prints nothing).

---

## 1. Page order, kickers, prev/next

Kicker format: `System design · GROUP N of M`. Breadcrumb last item = a short name (e.g. "URL shortener"). Pager titles = the "title" column exactly. First page has no `a.prev`; last page has no `a.next` (keep `a.next` in column 2 when there is no prev).

| # | file | title (pager / crumb) | kicker | prev | next |
|---|---|---|---|---|---|
| 1 | `hld-playbook.html` | How to run a system design (HLD) interview | System design · Start here 1 of 2 | — | lld-playbook.html |
| 2 | `lld-playbook.html` | How to run an LLD / machine coding round | System design · Start here 2 of 2 | hld-playbook.html | scaling-basics.html |
| 3 | `scaling-basics.html` | Scaling basics | System design · Fundamentals 1 of 10 | lld-playbook.html | back-of-envelope.html |
| 4 | `back-of-envelope.html` | Back-of-envelope estimation | System design · Fundamentals 2 of 10 | scaling-basics.html | caching.html |
| 5 | `caching.html` | Caching | System design · Fundamentals 3 of 10 | back-of-envelope.html | databases.html |
| 6 | `databases.html` | Databases: SQL vs NoSQL | System design · Fundamentals 4 of 10 | caching.html | replication.html |
| 7 | `replication.html` | Replication | System design · Fundamentals 5 of 10 | databases.html | sharding.html |
| 8 | `sharding.html` | Partitioning and sharding | System design · Fundamentals 6 of 10 | replication.html | cap-consistency.html |
| 9 | `cap-consistency.html` | CAP, PACELC and consistency | System design · Fundamentals 7 of 10 | sharding.html | messaging.html |
| 10 | `messaging.html` | Message queues and streams | System design · Fundamentals 8 of 10 | cap-consistency.html | distributed-transactions.html |
| 11 | `distributed-transactions.html` | Distributed transactions | System design · Fundamentals 9 of 10 | messaging.html | reliability.html |
| 12 | `reliability.html` | Reliability patterns | System design · Fundamentals 10 of 10 | distributed-transactions.html | url-shortener.html |
| 13 | `url-shortener.html` | Design a URL shortener | System design · HLD question 1 of 16 | reliability.html | rate-limiter.html |
| 14 | `rate-limiter.html` | Design a distributed rate limiter | System design · HLD question 2 of 16 | url-shortener.html | unique-id.html |
| 15 | `unique-id.html` | Design a distributed unique ID generator | System design · HLD question 3 of 16 | rate-limiter.html | kv-store.html |
| 16 | `kv-store.html` | Design a distributed key-value store | System design · HLD question 4 of 16 | unique-id.html | notification.html |
| 17 | `notification.html` | Design a notification system | System design · HLD question 5 of 16 | kv-store.html | news-feed.html |
| 18 | `news-feed.html` | Design a social news feed | System design · HLD question 6 of 16 | notification.html | chat.html |
| 19 | `chat.html` | Design a chat / messaging app | System design · HLD question 7 of 16 | news-feed.html | autocomplete.html |
| 20 | `autocomplete.html` | Design search autocomplete | System design · HLD question 8 of 16 | chat.html | video-streaming.html |
| 21 | `video-streaming.html` | Design a video streaming platform | System design · HLD question 9 of 16 | autocomplete.html | file-sync.html |
| 22 | `file-sync.html` | Design cloud file storage and sync | System design · HLD question 10 of 16 | video-streaming.html | ride-hailing.html |
| 23 | `ride-hailing.html` | Design a ride-hailing service | System design · HLD question 11 of 16 | file-sync.html | ticket-booking.html |
| 24 | `ticket-booking.html` | Design a ticket booking system | System design · HLD question 12 of 16 | ride-hailing.html | payment.html |
| 25 | `payment.html` | Design a payment system | System design · HLD question 13 of 16 | ticket-booking.html | web-crawler.html |
| 26 | `web-crawler.html` | Design a web crawler | System design · HLD question 14 of 16 | payment.html | proximity.html |
| 27 | `proximity.html` | Design a nearby places service | System design · HLD question 15 of 16 | web-crawler.html | collab-editor.html |
| 28 | `collab-editor.html` | Design a collaborative document editor | System design · HLD question 16 of 16 | proximity.html | solid.html |
| 29 | `solid.html` | SOLID principles | System design · LLD foundations 1 of 7 | collab-editor.html | oop-uml.html |
| 30 | `oop-uml.html` | OOP and class diagrams | System design · LLD foundations 2 of 7 | solid.html | creational.html |
| 31 | `creational.html` | Creational patterns | System design · LLD foundations 3 of 7 | oop-uml.html | structural.html |
| 32 | `structural.html` | Structural patterns | System design · LLD foundations 4 of 7 | creational.html | behavioral.html |
| 33 | `behavioral.html` | Behavioral patterns | System design · LLD foundations 5 of 7 | structural.html | concurrency.html |
| 34 | `concurrency.html` | Concurrency for LLD | System design · LLD foundations 6 of 7 | behavioral.html | lru-cache.html |
| 35 | `lru-cache.html` | Design an LRU cache | System design · LLD foundations 7 of 7 | concurrency.html | parking-lot.html |
| 36 | `parking-lot.html` | Design a parking lot | System design · LLD question 1 of 14 | lru-cache.html | elevator.html |
| 37 | `elevator.html` | Design an elevator system | System design · LLD question 2 of 14 | parking-lot.html | vending-machine.html |
| 38 | `vending-machine.html` | Design a vending machine | System design · LLD question 3 of 14 | elevator.html | splitwise.html |
| 39 | `splitwise.html` | Design an expense-sharing app | System design · LLD question 4 of 14 | vending-machine.html | movie-booking-lld.html |
| 40 | `movie-booking-lld.html` | Design movie ticket booking (LLD) | System design · LLD question 5 of 14 | splitwise.html | rate-limiter-lld.html |
| 41 | `rate-limiter-lld.html` | Implement rate limiters | System design · LLD question 6 of 14 | movie-booking-lld.html | snake-ladder.html |
| 42 | `snake-ladder.html` | Machine coding: snake and ladder / tic-tac-toe | System design · LLD question 7 of 14 | rate-limiter-lld.html | logger.html |
| 43 | `logger.html` | Design a logging framework | System design · LLD question 8 of 14 | snake-ladder.html | pub-sub.html |
| 44 | `pub-sub.html` | Design an in-memory pub-sub / message queue | System design · LLD question 9 of 14 | logger.html | kv-store-lld.html |
| 45 | `kv-store-lld.html` | Design an in-memory key-value store | System design · LLD question 10 of 14 | pub-sub.html | library.html |
| 46 | `library.html` | Design a library management system | System design · LLD question 11 of 14 | kv-store-lld.html | atm.html |
| 47 | `atm.html` | Design an ATM | System design · LLD question 12 of 14 | library.html | cab-booking-lld.html |
| 48 | `cab-booking-lld.html` | Design a cab booking app (LLD) | System design · LLD question 13 of 14 | atm.html | task-scheduler.html |
| 49 | `task-scheduler.html` | Design a task / job scheduler | System design · LLD question 14 of 14 | cab-booking-lld.html | llm-chat-service.html |
| 50 | `llm-chat-service.html` | Design a ChatGPT-style LLM chat service | System design · AI-era design 1 of 16 | task-scheduler.html | llm-inference-platform.html |
| 51 | `llm-inference-platform.html` | Design an LLM inference / model-serving platform | System design · AI-era design 2 of 16 | llm-chat-service.html | rag-system.html |
| 52 | `rag-system.html` | Design an enterprise RAG / document Q&amp;A system | System design · AI-era design 3 of 16 | llm-inference-platform.html | vector-database.html |
| 53 | `vector-database.html` | Design a vector database / similarity search at billion scale | System design · AI-era design 4 of 16 | rag-system.html | ai-agent-platform.html |
| 54 | `ai-agent-platform.html` | Design an AI agent platform | System design · AI-era design 5 of 16 | vector-database.html | llm-gateway.html |
| 55 | `llm-gateway.html` | Design an LLM gateway | System design · AI-era design 6 of 16 | ai-agent-platform.html | code-assistant.html |
| 56 | `code-assistant.html` | Design an AI code completion assistant | System design · AI-era design 7 of 16 | llm-gateway.html | recommendation-system.html |
| 57 | `recommendation-system.html` | Design a recommendation system | System design · AI-era design 8 of 16 | code-assistant.html | ml-platform.html |
| 58 | `ml-platform.html` | Design an ML training and deployment platform | System design · AI-era design 9 of 16 | recommendation-system.html | llm-evals-observability.html |
| 59 | `llm-evals-observability.html` | Design LLM evaluation and observability | System design · AI-era design 10 of 16 | ml-platform.html | content-moderation.html |
| 60 | `content-moderation.html` | Design an AI content moderation system | System design · AI-era design 11 of 16 | llm-evals-observability.html | image-generation-service.html |
| 61 | `image-generation-service.html` | Design a text-to-image / video generation service | System design · AI-era design 12 of 16 | content-moderation.html | llm-client-lld.html |
| 62 | `llm-client-lld.html` | Build a resilient LLM client SDK | System design · AI-era design 13 of 16 | image-generation-service.html | agent-framework-lld.html |
| 63 | `agent-framework-lld.html` | Build a minimal agent framework | System design · AI-era design 14 of 16 | llm-client-lld.html | semantic-cache-lld.html |
| 64 | `semantic-cache-lld.html` | Build a semantic cache for LLM responses | System design · AI-era design 15 of 16 | agent-framework-lld.html | rag-pipeline-lld.html |
| 65 | `rag-pipeline-lld.html` | Build a pluggable RAG pipeline | System design · AI-era design 16 of 16 | semantic-cache-lld.html | — |

`sd/index.html` already lists every page above. Edit it only when you add a new group or page (one `li.sd-item` per page, icon symbol in the sprite at the top).

**AI-era design pages (50-65)** use the HLD or LLD skeleton plus three extra blocks: a `.sd-spine` box near the top (the ~12 lines to say, each tagged with its phase, then a depth marker), a whiteboard version of the code (15-25 non-blank lines) with the full runnable file in a collapsed `<details>`, and a "They push back" section placed just before the follow-ups. Code never calls a real model or API: use deterministic `FakeLLM` / `FakeEmbedder` stubs.

---

## 2. Page skeleton (copy exactly, then fill)

Section order: hero → `.sd-ask` (question + "really testing") → `nav.timebar` → phases (`section.phase`, each with `.beat`s = `.say` + `aside.coach`) → `#follow-ups` → `#say-this` → `#summary` → `nav.pager`.

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>SHORT NAME · System design</title>
<meta name="description" content="ONE SENTENCE: what the page answers and how.">
<link rel="stylesheet" href="../assets/style.css">
<link rel="stylesheet" href="../assets/sd.css">
<script src="../assets/viz.js"></script>
<script src="../assets/sd.js"></script>
</head>
<body class="sd-page">
<a class="skip-link" href="#main">Skip to content</a>

<header class="topbar">
  <a class="brand" href="../index.html" aria-label="Visual notes home">
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M5 15 Q9 6 12 12 T19 9" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="19" cy="9" r="2" class="f-accent"/></svg>
    Visual notes
  </a>
  <nav class="topbar-right" aria-label="Subjects">
    <a href="../ml/index.html" class="hide-sm">Machine learning</a>
    <a href="../dl/index.html" class="hide-sm">Deep learning</a>
    <a href="index.html" aria-current="page">System design</a>
    <button class="theme-toggle" type="button" data-theme-toggle aria-label="Switch theme">
      <svg class="icon-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>
      <svg class="icon-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
    </button>
  </nav>
</header>

<nav class="crumbs" aria-label="Breadcrumb">
  <ol>
    <li><a href="../index.html">Home</a></li>
    <li><a href="index.html">System design</a></li>
    <li aria-current="page">SHORT NAME</li>
  </ol>
</nav>

<main id="main">
<div class="sd-wrap">

<header class="hero">
  <p class="kicker">System design · HLD question N of 16</p>
  <h1>Design a …</h1>
  <p class="big-idea">One sentence naming the crux, with <em>the key phrase</em> emphasised.</p>
  <div class="hero-meta"><span>45-minute round</span><span>Level: mid to senior</span><span>Uses: <a href="caching.html">caching</a>, …</span></div>
</header>

<section class="sd-ask" aria-label="The question">
  <div class="sd-q">
    <span class="sd-label">The question</span>
    <p class="sd-q-text">The prompt exactly as an interviewer would say it (no quote marks: CSS adds them).</p>
    <p class="sd-q-meta">One line of context: how often it comes up, what makes it tricky.</p>
  </div>
  <div class="sd-testing">
    <span class="sd-label">What they are really testing</span>
    <ul><li>2-3 bullets.</li></ul>
  </div>
</section>

<!-- --m = minutes for that phase; li widths are proportional. Hrefs point at the phase ids. -->
<nav class="timebar sticky" aria-label="Time budget for a 45-minute round">
  <span class="sd-label"><span>Time budget</span><span>45 min</span></span>
  <ol>
    <li style="--m:5"><a href="#p-clarify"><span class="tb-n">1</span><span class="tb-name">Clarify</span><span class="tb-min">0-5</span></a></li>
    … one li per phase …
  </ol>
</nav>

<section class="phase" id="p-clarify" aria-labelledby="h-clarify">
  <div class="phase-head"><span class="phase-tag">1 · Clarify</span><h2 id="h-clarify">Requirements and scope</h2><span class="phase-time">min 0-5</span></div>
  <div class="beat">
    <div class="say">
      <p>Before I draw anything, let me …</p>
      <ul class="req">
        <li><b>F1</b> Functional requirement.</li>
        <li><b>N1</b> Non-functional requirement with a <strong>number</strong>.</li>
        <li class="out"><b>—</b> Out of scope: …</li>
      </ul>
      <p class="stage">Stage direction: what I do, not what I say (rendered italic, muted, with a pencil).</p>
    </div>
    <aside class="coach" aria-label="Coach note">
      <p class="coach-label">Coach note <span class="coach-time">min 0-5</span></p>
      <ul>
        <li><b>Why say this</b>One or two sentences.</li>
        <li><b>Draw now</b>What goes on the board at this moment.</li>
        <li><b>Seniority signal</b>What a senior answer adds here.</li>
        <li><b>Common mistake</b>The usual trap.</li>
      </ul>
    </aside>
  </div>
</section>

<!-- … more phases … -->

<section class="sd-sec" id="follow-ups" aria-labelledby="h-follow">
  <div class="sd-sec-head"><span class="sd-label">After the main answer</span><h2 id="h-follow">Follow-ups they will ask</h2><p>Short spoken answers. Open one, answer it aloud yourself first, then compare.</p></div>
  <div class="sd-follows">
    <details><summary>Question?</summary><div class="ans"><p>Short spoken answer, first person.</p></div></details>
  </div>
</section>

<section class="sd-sec" id="say-this" aria-labelledby="h-say">
  <div class="sd-sec-head"><span class="sd-label">Phrasing</span><h2 id="h-say">Say this, not that</h2></div>
  <ul class="sd-pairs">
    <li><p class="no">"Weak phrasing."</p><p class="yes">"Strong phrasing, with a number or a named technique."</p></li>
  </ul>
</section>

<section class="sd-sec" id="summary" aria-labelledby="h-sum">
  <div class="sd-sec-head"><span class="sd-label">Rehearse</span><h2 id="h-sum">The 60-second summary</h2><p>Say these five lines aloud, under a minute, without looking.</p></div>
  <div class="sd-summary" data-timer="60">
    <ol><li>Exactly five lines.</li></ol>
  </div>
</section>

<nav class="pager" aria-label="Previous and next page">
  <a class="prev" href="PREV.html"><small>← Previous</small><span class="title">Prev title</span></a>
  <a class="next" href="NEXT.html"><small>Next →</small><span class="title">Next title</span></a>
</nav>

</div>
</main>

<footer class="site-foot">Free, open-source system design notes. Works offline.</footer>
<!-- optional: one inline <script> here for SD.classBox diagrams; nothing else needs JS -->
</body>
</html>
```

### Phases per page type

| Page type | Phases (`phase-tag` text) | Typical 45-min budget |
|---|---|---|
| **HLD question** | `1 · Clarify`, `2 · Estimate`, `3 · API`, `4 · Data model`, `5 · High-level design`, `6 · Deep dives`, `7 · Trade-offs`, `8 · Wrap-up` | 0-5, 5-10, 10-13, 13-16, 16-25, 25-38, 38-42, 42-45 |
| **LLD / machine coding question** | `1 · Clarify`, `2 · Entities`, `3 · Class diagram`, `4 · Patterns`, `5 · Code`, `6 · Concurrency + extensibility`, `7 · Tests`, `8 · Wrap-up` | 60-min: 0-5, 5-10, 10-20, 20-25, 25-45, 45-52, 52-57, 57-60 |
| **Fundamentals** and **LLD foundations** | `1 · The answer` (crisp spoken answer to the concept question), `2 · How it works` (diagram + mechanics, numbers), `3 · When I'd use it in a design`, `4 · Compare` (`table.sd-compare`), optional `5 · In code` | No real clock: put a realistic "how long you'd talk" in `phase-time`, e.g. "≈ 2 min". The timebar is optional: omit it, or use it with `--m` as minutes of talk. |

For a fundamentals page the question is the concept question as asked ("What's the difference between a cache-aside and a write-through cache, and when would you use each?"). Deep dives in HLD: 2-3, each with its own `h3` inside `.say` ("Deep dive A: …") and its own coach note with a sub-range of minutes.

`.beat.full` = a beat with no coach note (the spoken text spans the column). Put a wide figure (`.sd-fig`) or table directly in the `section.phase` between beats when it needs the full width.

---

## 3. Class reference (`assets/sd.css`)

**Shell**: `body.sd-page`, `.sd-wrap` (68rem column), `.sd-label` (small caps label), `.sd-sec` + `.sd-sec-head` (non-phase sections), `.sd-intro` (index intro).

**Question**: `.sd-ask > .sd-q (.sd-label, p.sd-q-text, p.sd-q-meta) + .sd-testing (.sd-label, ul)`.

**Time budget**: `nav.timebar[.sticky] > span.sd-label > span + span` then `ol > li[style="--m:N"] > a[href="#phase-id"] > span.tb-n + span.tb-name + span.tb-min`. sd.js marks the phase you are reading with `aria-current`. On phones only the numbers show.

**Phases**: `section.phase#p-… > .phase-head > span.phase-tag + h2 + span.phase-time`, then `.beat` (or `.beat.full`) `> .say + aside.coach`.

**Spoken answer** (`.say`): normal `p`, `ul`, `ol`, `h3` (sub-parts such as "Deep dive A: …"); `ul.req > li > b:first-child` (numbered requirement chips; `li.out` = out of scope); `ul.script > li` (verbatim line to say, quoted serif box: use for the 1-3 lines worth memorising); `.stage` (stage direction: `p.stage` or `span.stage`); `.hl` (the one phrase that matters; at most one or two per page); `strong`.

**Coach notes**: `aside.coach[aria-label="Coach note"] > p.coach-label (text + span.coach-time) + ul > li > b:first-child + text`. Labels used: **Why say this**, **Draw now**, **Seniority signal**, **Common mistake**; optionally **If told to skip**, **If short on time**, **Also mention**. 2-4 items each. On wide screens the note sits beside the answer and sticks while you scroll; on phones it stacks below.

**Figures**: `figure.sd-fig > p.sd-fig-title + .sd-canvas > svg.sd-diagram` + optional `figcaption` / `ol.sd-steptext` / `ul.sd-legend`. Stepper: add `data-stepper` and an `id` to the figure (section 5).

**Code**: `figure.sd-code[data-lang] > figcaption + pre > code` (section 6).

**Tables**: wrap in `.table-wrap`. `table.sd-compare` (comparison: first column `th scope="row"`; `tr.pick` = the chosen option, accent tint; `span.mark.good|bad|meh` for verdict words). `table.sd-calc` (estimates: Quantity | Working | Result, `tr.total` for the line under a rule; put assumptions in `<caption>`). `dl.sd-kv` (two-column key/value list).

**Ending**: `.sd-follows > details > summary + div.ans` (JS adds "Expand all"), `ul.sd-pairs > li > p.no + p.yes` (labels "Not that" / "Say this" come from CSS), `.sd-summary[data-timer="60"] > ol` (JS adds a 60-second rehearsal timer).

From `style.css` you may also use: `.callout.warn` / `.callout.term` (sparingly), `ol.steps`, `code`, `.t`, `details.more`, `.btn`.

---

## 4. Diagram conventions (hand-written inline SVG)

Look: clean editorial. Hairline strokes, no shadows or gradients, rounded corners `rx="6"`, labels inside boxes, short labels on arrows. Left-to-right in request order. **One accent** per diagram: mark the hot path / focal component with `focal`. All colours come from these classes; never `fill="#…"`.

- `viewBox` width **880** for architecture (heights 300-460), 720 for sequence diagrams. Keep coordinates on a 4 px grid. Text: `sd-t` 13px bold name, `sd-ts` 10.5px muted sub-label (≤ 20 characters for a 120-wide box).
- On phones `svg.sd-diagram` keeps `min-width: 600px` and scrolls inside `.sd-canvas`. Add class `fit` to a small diagram that should shrink instead.

### Shapes (a `<g>` placed with `transform="translate(x y)"`, children at local coordinates)

```html
<!-- service (stateless box) -->
<g class="sd-svc" transform="translate(336 96)"><rect width="144" height="52" rx="6"/><text class="sd-t" x="72" y="23">Shorten service</text><text class="sd-ts" x="72" y="40">stateless · ×4</text></g>
<!-- variants: sd-lb (load balancer / gateway), sd-client (client), sd-ext (external / third party, dashed),
     sd-cache (violet), sd-queue (gold), sd-svc focal (accent), sd-svc fail (red dashed: the failed part), add class dim to fade -->
<!-- datastore cylinder (width W, body height H): path + top ellipse -->
<g class="sd-store" transform="translate(744 150)"><path d="M0 12 V84 A60 12 0 0 0 120 84 V12"/><ellipse cx="60" cy="12" rx="60" ry="12"/><text class="sd-t" x="60" y="50">URL store</text><text class="sd-ts" x="60" y="66">Cassandra</text></g>
<!-- queue / log: box with three bars at the right end -->
<g class="sd-queue" transform="translate(560 392)"><rect width="140" height="44" rx="6"/><line x1="112" y1="8" x2="112" y2="36"/><line x1="122" y1="8" x2="122" y2="36"/><line x1="132" y1="8" x2="132" y2="36"/><text class="sd-t" x="56" y="20">Kafka</text><text class="sd-ts" x="56" y="35">clicks · by key</text></g>
<!-- zone / region / boundary: dashed frame with a label -->
<g class="sd-zone" transform="translate(300 10)"><rect width="400" height="300" rx="8"/><text x="10" y="18">Region A</text></g>
```

### Arrows, labels, numbered steps

```html
<path class="sd-arrow" d="M120 226 H160"/>                 <!-- sync call; arrowhead added by sd.js at the END point -->
<path class="sd-arrow async" d="M408 356 V414 H560"/>       <!-- async / event: dashed -->
<path class="sd-arrow reply" d="M336 348 H68 V252"/>        <!-- response: dashed -->
<path class="sd-arrow focal" d="M480 330 H560"/>            <!-- hot path: accent -->
<!-- also: .bad (red), .muted (grey), .both (heads at both ends), .nohead -->
<text class="sd-elabel mid" x="600" y="120">insert key → URL</text>   <!-- edge label: start | mid | end anchor; it has a paper-coloured halo -->
<g class="sd-num" transform="translate(140 212)"><circle r="9"/><text>1</text></g>   <!-- numbered request-flow badge -->
<text class="sd-ann" x="…" y="…">italic annotation</text>
```

- Draw arrows as orthogonal paths (`H`/`V`), ending exactly on the target's edge. Number the main request flow 1, 2, 3 … and repeat the numbers in the step text or the spoken walk-through.
- Legend (optional): `<ul class="sd-legend" aria-hidden="true"><li><i></i>sync call</li><li><i class="async"></i>async / reply</li><li><i class="focal"></i>hot path</li></ul>`.

### Sequence diagrams

Participants as shapes along the top (`sd-client`, `sd-svc`, `sd-cache`, `sd-store`, `sd-queue`, height 34), then `<line class="sd-lifeline" x1 y1 x2 y2/>` down from each centre, optional activation bars `<rect class="sd-act" …/>`, messages as horizontal `sd-arrow` paths (reply dashed), labels `sd-elabel mid` 6 px above, notes `<g class="sd-note" transform="…"><rect …/><text x="8" y="15">…</text></g>`. See the sequence diagram in `url-shortener.html`.

### Class diagrams (LLD): draw them with `SD.classBox` / `SD.relate`

Put an empty `<svg class="sd-diagram" id="uml-svg" viewBox="0 0 880 H" role="img" aria-label="…">` in the figure and draw in one inline script at the end of `<body>` (copy from `lld-playbook.html`):

```js
(function () {
  'use strict';
  var svg = document.getElementById('uml-svg');
  var room = SD.classBox(svg, { x: 20, y: 20, w: 220, name: 'Room', fields: ['room_id: str', 'capacity: int'], step: 1 });
  var svc  = SD.classBox(svg, { x: 300, y: 20, w: 260, name: 'BookingService', focal: true,
                                fields: ['-calendars: dict[str, RoomCalendar]'], methods: ['+book(who, slot, n) Booking'], step: 2 });
  var strat = SD.classBox(svg, { x: 620, y: 20, w: 240, name: 'RoomSelectionStrategy', kind: 'interface', methods: ['+choose(rooms, n) Room'], step: 3 });
  SD.relate(svg, svc, strat, { kind: 'assoc', from: 'right', to: 'left', step: 3 });
})();
```

- `classBox(svg, o)`: `o = { x, y, w, name, kind: 'interface'|'abstract'|'enum', stereo: '«value object»', fields: [], methods: [] (omit = no methods compartment), focal, step, parent, lineH }`. Returns `{ g, x, y, w, h, cx, cy, anchor(side, t) }`. Height = header (26, or 38 with a stereotype) + 16 per field + 12 + 16 per method + 12 (empty compartment = 10). Check that the lowest box fits the viewBox.
- `relate(svg, a, b, o)`: `o = { kind, from, to ('top'|'bottom'|'left'|'right', auto if omitted), ft, tt (0..1 along that side), elbow: 'h'|'v', via: [[x,y],…], label, m1, m2 (multiplicity text at a / b), step, parent }`.
  - `inherit` / `implement` (dashed): a = child, b = parent, hollow triangle at b.
  - `compose` (filled diamond) / `aggregate` (hollow diamond): a = owner, diamond at a, b = part.
  - `assoc` (open arrow at b), `depend` (dashed, open arrow).
  - For a straight line between boxes, compute `ft`/`tt` so both ends sit at the same x (or y), e.g. `tt: (665 - 620) / 240`.
- Members: `+public`, `-private`, `#protected`; method as `+name(args) ReturnType`; fields as `name: Type`. Public methods only; 3-7 lines per box; 6-10 boxes per diagram.

### Build-up stepper (reveal the diagram as the answer progresses)

```html
<figure class="sd-fig" data-stepper id="arch" aria-labelledby="arch-title">
  <p class="sd-fig-title" id="arch-title">Title</p>
  <div class="sd-canvas" tabindex="0" role="region" aria-label="Architecture diagram, scrollable">
    <svg class="sd-diagram" viewBox="0 0 880 456" role="img" aria-label="Whole-diagram description">
      <g data-step="1">…shapes + arrows first shown at step 1…</g>
      <g data-step="2">…</g>
      <g data-only="3">…shown ONLY at step 3 (e.g. a failure overlay); "2,3" = at steps 2 and 3…</g>
    </svg>
  </div>
  <ol class="sd-steptext">
    <li data-title="Entry point"><b>Entry point.</b> One or two sentences per step.</li>
    …one li per step…
  </ol>
</figure>
```

- `data-step="n"`: visible from step n on. `data-start="n"` on the figure: first step shown (default 1). Steps = max(li count, highest step). The bar (Back, Next, Show all, "Step k of n: title", numbered dots) is built by sd.js; ← / → keys work when focus is inside the figure. Without JS everything is visible.
- A button anywhere with `data-goto="arch:4"` jumps that stepper to step 4 (use it inside `.say`: "Let me add the cache <button class="btn small" type="button" data-goto="arch:3">show step 3</button>").
- 4-6 steps. Step 1 = client + entry; then the write path, the read path, async parts, and finally the scale/failure parts.

---

## 5. `sd.js` API (global `SD`, auto-runs on DOMContentLoaded)

Automatic, no page code needed:

- `figure.sd-code`: highlight, Copy button (Clipboard API with `execCommand` fallback, works on `file://`), optional collapse.
- `svg.sd-diagram`: arrowheads for `.sd-arrow`, UML heads for `.sd-rel`.
- `[data-stepper]`: build-up stepper. `[data-goto="figId:n"]`: jump buttons.
- `nav.timebar`: highlights the phase being read.
- `.sd-follows`: "Expand all / Collapse all".
- `.sd-summary[data-timer]`: rehearsal timer.

Callable:

| function | what it does |
|---|---|
| `SD.classBox(svg, o)` / `SD.relate(svg, a, b, o)` | UML boxes and relations (section 4) |
| `SD.stepper(figure)` | returns `{ count, current, go(n), next(), prev(), all() }` (idempotent; returns the existing one) |
| `SD.highlight(codeEl, lang)` / `SD.highlightString(src, lang)` | highlighter: `python`/`py`, `sql`, `json`, `http`, `bash`/`shell`, anything else = plain |
| `SD.markers(svg)` / `SD.decorate(svg)` | marker set / add heads to new `.sd-arrow`/`.sd-rel` paths drawn by script |
| `SD.copyText(text, done(ok))` | copy helper |
| `SD.init(scope)` | re-run auto-init on content you inserted |
| `SD.svgEl(tag, attrs, parent)`, `SD.uid(prefix)`, `SD.ready(fn)` | small helpers (`V.*` from viz.js is also available) |

Page scripts run **before** DOMContentLoaded (inline at the end of `<body>`), so shapes they draw with `step:` are picked up by the stepper automatically.

---

## 6. Code blocks

```html
<figure class="sd-code" data-lang="python" data-collapse="40">
  <figcaption>parking_lot.py · runnable: <code>python3 parking_lot.py</code></figcaption>
  <pre><code>ESCAPED SOURCE, no leading blank line</code></pre>
</figure>
```

- `data-lang`: `python`, `sql`, `http` (API contracts: request line, headers, JSON body, `// comment`), `json`, `bash`, `text` (file trees).
- `data-collapse="N"`: if the code has more than N lines it is clipped with a "Show all n lines" button. Use 40-60 for full LLD programs.
- Caption = file name + what it is. Say "runnable" only if it runs as is.
- HLD pages: key snippets only (API contract, schema, the core algorithm: base62, token bucket, geohash, consistent hashing ring, fan-out worker), each short and correct; Python snippets should still run where practical.
- LLD pages: one complete program (typically 120-250 lines) in dependency order: errors and enums → value objects → entities → interfaces (ABC) → implementations → service → `__main__` demo with asserts, including a small multi-thread race check where concurrency matters. Optionally a `unittest` file. Test both: `python3 file.py` and `python3 -m unittest test_file`.

---

## 7. Tone rules for the spoken answer

- **First person, present tense, out loud.** "Before I draw anything, let me clarify…", "I'll take counter ranges because…", "Let me walk one request through it." Contractions are fine. No "the candidate should".
- **Clear, simple language, full depth.** Short sentences (aim under 25 words). Name every real technique precisely (request coalescing, negative caching, lightweight transactions, Feistel permutation, consistent hashing with virtual nodes, outbox pattern) and say what it costs.
- **Numbers, not adjectives.** "p99 under 50 ms", "3,500 writes a second at peak", "a block lasts 19 minutes". Show working in `table.sd-calc`. Round like a person at a whiteboard (≈ 1,160 /s), with exact inputs.
- **Decide, then justify.** Every option comparison ends with "I'll take X because Y; it costs Z."
- **Signpost.** Each phase starts with one sentence of where we are. Offer the interviewer a choice of deep dives.
- **Raise failures yourself** in phase 7, as effect + mitigation.
- Coach notes are **not spoken**: imperative, terse, practical ("Draw a number line…").
- Follow-up answers: 2-5 sentences, spoken, with one number or named technique each.
- "Say this, not that": 4-6 pairs; the "not that" is a realistic weak answer, the "say this" is specific.
- 60-second summary: exactly 5 lines, each a full sentence with the key number or decision.
- No emojis, no exam talk ("this will be asked"), no people or company-as-employer names, no hype words ("robust", "seamless", "blazing").

---

## 8. Checklist before you finish a page

- [ ] Head loads style.css, sd.css, viz.js, sd.js (in that order, no defer). No other external resource. No hex colours.
- [ ] Kicker, crumb, pager titles and prev/next match the table in section 1.
- [ ] Question + "really testing" (2-3 bullets) → timebar → phases in the right order for the page type → follow-ups (5-8) → say this / not that → 5-line summary → pager.
- [ ] Every phase has a coach note with time budget (except `.beat.full`). Timebar `--m` values add up to the round length and hrefs hit real ids.
- [ ] At least one hand-drawn diagram; HLD pages: an architecture stepper (4-6 steps) with a numbered request flow; LLD pages: a class diagram via `SD.classBox` with a stepper.
- [ ] Every number recomputed in python3; assumptions in captions.
- [ ] Every Python block runs (`python3 file.py`, plus tests if shown). Code is HTML-escaped. Captions say how to run it.
- [ ] SVGs: `role="img"` + full aria-label; wide ones inside `.sd-canvas` with tabindex/role/label; one accent.
- [ ] No link leaves the site; no personal info.
- [ ] Syntax-check any inline script:
  `python3 -c "import re,sys;s=open(sys.argv[1]).read();open('/tmp/x.js','w').write('\n'.join(re.findall(r'<script>(.*?)</script>',s,re.S)))" PAGE.html && node --check /tmp/x.js` (use your scratchpad dir).
- [ ] Render check, light, dark and phone (headless Chromium):
  `~/.cache/ms-playwright/chromium_headless_shell-1254/chrome-headless-shell-linux64/chrome-headless-shell --no-sandbox --hide-scrollbars --window-size=1280,6000 --virtual-time-budget=3000 --screenshot=OUT.png file:///ABS/PATH/PAGE.html`
  Add `--blink-settings=preferredColorScheme=0` for dark, `--window-size=390,5000` for phone. To see a stepper's last step in a screenshot, render a temporary copy with `data-start="N"` on the figure (delete the copy after).
- [ ] No horizontal page scroll at 390 px (the diagram scrolls inside its own box).
