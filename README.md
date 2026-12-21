# LLM Research Journal

The public progress site for **Capability-Aware Compression of Large Language Models for Resource-Constrained Local Inference**, a three-month research project on shrinking LLMs to run on a laptop CPU.

Live site: https://saiswaroopiitbhu.github.io/llm-research-journal/

The experiment code and raw results live in [capability-aware-compression](https://github.com/SaiSwaroopIITBHU/capability-aware-compression); this repository holds only the website. Numbers on the site must come from that repository's results files.

## Structure

Plain static HTML served by GitHub Pages from the root of `main`. There is no build step (`.nojekyll` turns Jekyll off).

| File | What it holds |
|---|---|
| `index.html` | Overview: research question, current status cards, roadmap with phase status, hardware |
| `journal.html` | Dated log, newest first. One `<article class="entry" id="YYYY-MM-DD">` per day |
| `results.html` | One `<section>` per experiment: setup card, results table, charts, interpretation |
| `concepts.html` | Study guide. One `<section class="concept" id="slug">` per concept, plus the contents list |
| `assets/style.css` | All styling, light and dark |
| `assets/site.js` | Renders math (KaTeX, from jsDelivr) and draws bar charts from results tables |

## How to update (notes for future maintainers, including Claude threads)

A typical update touches four places:

1. **Journal**: add a new `<article>` at the top of `journal.html` (below the `NEW ENTRIES GO HERE` comment). Keep the sections: Prediction, What happened, Caveats, Next, and the "Concepts used" links.
2. **Results**: add rows to an existing table, or copy a whole `<section>` for a new experiment. Give the table a unique `id`. Charts are generated from the table:
   ```html
   <div class="chart" data-table="TABLE_ID" data-key="decode" data-unit="tok/s"
        data-title="Decode speed" data-sub="Higher is better."></div>
   ```
   `data-key` must match a `<th data-key="...">`; the label column must have `data-key="config"`. Cells may contain `mean ± std`; the chart uses the mean. Add `data-chart="skip"` to a `<tr>` to leave it out of the charts. One measure per chart: never two units on one axis.
3. **Concepts**: copy the template comment in `concepts.html`. Every concept has four parts: *In plain words*, *The math*, *Where it showed up* (link to the result), *Read more*. Add it to the contents list too.
4. **Overview**: update the status cards and the roadmap status (`status done` / `status wip` / `status todo`), and the "Last updated" date in the footer of every page.

Math: inline `\( ... \)`, display `\[ ... \]`.

## Rules for content

- Only report numbers that come from real, logged runs. Say how many runs, and give mean ± std.
- State caveats plainly (for example, runs not tied to a git commit).
- Cite only papers and pages that have been checked to exist, with authors, year, venue and a working link. Prefer arXiv abstract pages, ACL Anthology, or DOI links.
- Keep established results separate from our own hypotheses.
- Plain, clear sentences. The site may be shared publicly.
