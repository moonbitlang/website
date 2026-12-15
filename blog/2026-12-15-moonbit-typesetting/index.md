---
description: "How the MoonBit team ported Typst to MoonBit with coding agents, verified the results, and added a native PPTX backend."
slug: moonbit-typesetting
image: /img/blogs/2026-12-15-moonbit-typesetting/cover.jpg
tags: [MoonBit]
---

# Building Large-Scale Software with MoonBit, Part 1: A Typesetting System

![Building Large-Scale Software with MoonBit, Part 1: A Typesetting System](./cover.jpg)

## Introduction

In the months following the release of frontier models like Claude Opus 5.5, a wave of software rewrites swept through the developer community. Backed by more than a decade of ecosystem growth alongside its strengths in performance and safety, Rust quickly became the default choice for these rewrites.

Beneath the momentum, however, real pain points soon surfaced. In long-horizon coding workflows—where multiple agents work concurrently across separate worktrees—Rust's slow compile times and heavy disk footprint are dramatically amplified. While the community has come up with workarounds for disk usage, such as leveraging filesystem Reflink/CoW or modifying Rust's build system directly as in [huacnlee/cargo](https://huacnlee.github.io/cargo/), these approaches come with clear limitations, and the community has found few viable answers to compile-time latency itself.

It was long assumed that no language design could simultaneously deliver fast compile times, strong runtime performance, and compact build artifacts—optimizing for one inevitably meant sacrificing another. As an emerging programming language approaching stabilization, MoonBit takes a different path outside conventional trade-offs, achieving impressive results across all three dimensions. Using the [typst](https://github.com/typst/typst) typesetting system as a case study, this post explores how MoonBit and large language models play to each other's strengths in the era of agentic coding to lower the cost of porting, extending, and maintaining large-scale software.

<!--truncate-->

## Background

Languages like C++ and Rust rely heavily on templates or generic monomorphization. To deliver zero-cost abstractions and peak runtime performance, their compilers instantiate and expand vast amounts of duplicated intermediate code for every combination of concrete types. Combined with fine-grained incremental compilation caches and full debug symbols, build artifacts for a single project routinely balloon to several—or even tens of—gigabytes.

The modern typesetting system typst is a prime example of a large Rust codebase. Initiated in 2019 by German developers Laurenz Mädje and Martin Haug, typst is an open-source, markup-based typesetting system written in Rust under the Apache-2.0 license. It aims to match the publication-grade quality of systems like LaTeX while offering cleaner, more consistent syntax, built-in scripting, and incremental compilation fast enough for live preview.

Combining sophisticated incremental strategies with an embedded scripting engine, typst exceeds 100,000 lines of code on its own and pulls in hundreds of direct and transitive community crate dependencies. In real-world development, compilation waits stretching from tens of seconds to several minutes—paired with a rapidly multiplying `target` directory—significantly drag down both local debugging cycles and agent iteration speed.

On an Apple M3 Max, a cold `cargo check` on `typst-cli` takes 45 seconds. On the MoonBit port, a cold `moon check` completes in just 6 seconds. The gap in build artifact size is equally stark: after an initial `cargo build`, the `target` directory reaches 8 GB, whereas MoonBit's `_build` directory comes in at 1.9 GB after `moon build` and just 631 MB with `moon build --target wasm`. For the Wasm backend, the recently introduced separate compilation flag (`MOON_SEPARATE_COMPILATION=1`) cuts Wasm build times down even further, and separate compilation for the Native backend is already on the roadmap.

For readers unfamiliar with MoonBit, it is worth pointing out that the Wasm backend offers full feature parity with the Native backend along with closely comparable performance. You can cache the Wasm build of typst locally via `moonx moonbitlang/typst/cli` and try the following example:

```bash
moonx moonbitlang/typst/cli -- c - o.pdf <<< '
  #import "@preview/tdtr:0.6.1": *
  #content-tree-graph[$"Gal"(overline(K)\/K)$]
'
```

This produces a file named `o.pdf` in the current directory, visualizing a typst content tree using the community package `tdtr`. Note that because the current port only reads from local directories and does not automatically download packages, `tdtr` and its dependencies need to be cached locally beforehand.

As a result, even when the final deliverable is a native binary, MoonBit developers can target the Wasm backend during day-to-day development—bypassing expensive native linking overhead and bulky build outputs. In an era of ever-faster software iteration and stubbornly high storage costs, the friction caused by Native-only toolchains is hard to ignore.

## Porting Strategy and Key Differences

For clarity, we refer to the MoonBit port of typst as typst-mbt. Once the `pdflite` module in [office.mbt](https://github.com/moonbitlang/office.mbt) stabilized, the MoonBit community gained a reasonably reliable foundation for reading and writing PDFs. Leveraging this, typst-mbt adopts `pdflite` as a direct counterpart to [krilla](https://github.com/LaurenzV/krilla), the PDF generation library used by upstream typst. The bet paid off: given identical drawing instructions, `pdflite` produces PDF output matching `krilla`. This decouples the problem neatly, allowing typst-mbt to focus solely on ensuring that the layout engine emits the exact same drawing instructions as upstream typst.

For live preview, typst-mbt did not port Rust's [notify](https://github.com/notify-rs/notify) crate; instead, it builds directly on `@fs.Watcher` from the standard library's `async` package. Cross-platform file watching has long been a notoriously tricky problem across language ecosystems, and `@fs.Watcher` is a rare implementation that stays accurate and consistent across Linux, macOS, and Windows. Building on top of it, typst-mbt required only a thin layer of glue code to support `watch` mode on both the Native and Wasm backends—with even more accurate change detection than `notify`.

At this stage, rather than porting upstream's many third-party crates wholesale, typst-mbt only implements the subsets of functionality that typst actually depends on. For instance, our port of [vello_cpu](https://github.com/linebender/vello) for PDF rasterization omits filter layers and depth buffers unused by [hayro](https://github.com/LaurenzV/hayro); likewise, lower-level libraries such as [read-fonts](https://github.com/googlefonts/fontations/tree/main/read-fonts), [skrifa](https://github.com/googlefonts/fontations/tree/main/skrifa), and [moxcms](https://github.com/awxkee/moxcms) retain only the parsing and conversion logic required for layout, font subsetting, and color conversion. While this on-demand porting strategy dramatically cuts down the codebase size, it can also create some friction for future cleanup and modularization.

Furthermore, as a Rust project, typst relies heavily on procedural macros—for example, `typst-macros` uses `#[elem]` and `#[func]` to expand element definitions, argument parsing, and scope registration at compile time. Because MoonBit does not currently support Rust-style procedural macros, this design could not be replicated verbatim. Early on, typst-mbt opted for external code generation instead: generating `*_gen.mbt` source files upfront and having humans or agents fill in the concrete function bodies. While this trade-off adds a generation step and splits declarations from implementations, it avoids paying procedural-macro expansion and evaluation costs on every typecheck—and the resulting plain source files participate directly in `moon check`'s fast static analysis.

In its current state, typst-mbt is not de-slopped yet. Upstream typst continues to evolve actively, with every update introducing new features and behavioral changes, whereas typst-mbt tracks upstream commit `e58a63af0`—several months behind as of this writing—so some divergence already exists. Still, porting was not the end of the story: once the core layout engine was in place, the foundation from `office.mbt` and MoonBit's fast iteration cycle enabled us to add a native PPTX export backend that upstream does not yet provide.

## Native PPTX Backend

Authoring slide decks in typst with community packages like [Touying](https://github.com/touying-typ/touying) has become quite common, yet upstream typst currently only exports to PDF, SVG, PNG, and experimental HTML—with no native PPTX output. When slides need to be handed off to collaborators for further editing in PowerPoint, teams typically resort to external PDF-to-PPTX converters. Most of these tools either rasterize entire slides into bitmaps or break text and shapes down into vector outlines: visually close, perhaps, but painful to edit afterward.

Built on `moonbitlang/pptx` (also part of `office.mbt`), typst-mbt's PPTX backend aims to export presentations as directly editable PowerPoint files whose structure closely resembles hand-crafted decks. By design, it never falls back to rasterization or vector outlines: only `image(...)` calls explicitly inserted by the author are emitted as images. When encountering features that lack a native PowerPoint equivalent (such as conic gradients or tiled patterns), the backend degrades gracefully to the closest native object, emits a warning with the source location, and guarantees deterministic output. Invoking it is identical to exporting a PDF:

```bash
moonx moonbitlang/typst/cli -- c slide.typ slide.pptx
```

![Native PPTX export result opened in PowerPoint](./pptx-example.png)

The example in the figure comes from https://github.com/moonbit-community/article-attachment/blob/main/typst/pptx-slide.typ

Reconstructing editable structure from render-oriented layout frames (`Frame`) is non-trivial: shapes and containers carry no semantic tags, paragraph column widths and page margins have to be inferred backwards from line positions, and multi-page tables or floating content are frequently detached from their labels. To tackle this, the backend splits export into three stages—`walk`, `plan`, and `emit`. The first two operate purely on an independent block tree and slide model before handing off to `office.mbt` to emit DrawingML in the final stage. For details that cannot be reliably recovered from frames and glyphs alone—such as equation numbering, line breaks in multi-page equations, and `#hide` placeholder dimensions—the layout pass attaches lightweight `@library.Mark` annotations to the frame. These marks are excluded from rendering, fingerprinting, and incremental caching, preserving upstream parity across existing pipeline stages while giving the exporter exact structural cues.

On the output side, body text, title placeholders, theme font slots, multi-level lists, tables with merged cells, and common geometric shapes are preserved as native PowerPoint objects wherever possible. Math equations are not converted to images either; instead, they map directly to OMML so they can be double-clicked and edited in PowerPoint's equation editor (with a readable plain-text fallback retained for LibreOffice and Keynote). Embedded vector graphics, color-preserving hyperlinks, speaker notes, slide sections, and optional `#pause` subslide animations are all supported as well. API gaps and serialization issues uncovered during implementation were fed straight back into `office.mbt`, allowing upstream and downstream libraries to improve together within the same language stack.

## Verification and Cleanup

When porting a 100,000-line codebase, keeping agents from drifting away from upstream behavior over long-running tasks is another decisive factor for quality. Here, typst-mbt takes a fairly conventional approach: an `oracle` exports ground-truth reference outputs from upstream, and `tests/runner` breaks the entire compilation and layout pipeline into independent stages—`syntax`, `ast`, `eval`, `realize`, `paged`, `svg`, and `render`—performing differential checks layer by layer. Code generation spares agents from error-prone interface and boilerplate authoring, differential tests pinpoint behavioral discrepancies down to the exact pipeline stage, and second-level feedback from `moon check` and incremental tests keeps the fix loop tight. The model handles the heavy lifting of cross-language translation, while code generation and differential testing constrain the interfaces and verify the outcomes—a division of labor that keeps a large-scale port moving quickly without drifting off course.

Because upstream has no PPTX backend, however, this oracle-based differential test suite could not be reused directly—and since PowerPoint performs its own line breaking and equation layout, pixel-by-pixel comparison is impractical as well. To cover PPTX, we added three complementary layers of verification: running unpacked content checks in CI on exported files across all 2,299 paged test cases, integrating the official OpenXML SDK for strict schema validation, and driving PowerPoint directly on macOS to run layout regression tests on representative features and real-world Touying decks—verifying text completeness, structural validity, and actual visual presentation.

Of course, even with differential tests and validation suites as a safety net, frontier models still produce subpar code—code that noticeably degrades performance, introduces tight coupling that hampers analysis, or rests on flawed assumptions about requirements. To address these issues, the MoonBit toolchain provides multiple tiers of automated and semi-automated tooling:

- Once an agent declares a port complete, human developers can use `moon tree` to inspect the project's dependency graph at a glance and catch unverified or risky dependencies. For agents and programmatic tooling, `moon tree` also supports `--json` to return structured JSON output.
- The MoonBit toolchain generates a `.mbti` interface file for every package, allowing both developers and agents to review all exposed `pub` types, methods, and function signatures without wading through lengthy implementation files—making it easy to audit public API design and hide internal details that should not be exposed.
- The recently added experimental `moon fix` command automatically resolves a subset of warnings reported by `moon check`. Its transformations are intentionally conservative, making it well-suited to run before bringing in an agent.
- For performance-sensitive paths, MoonBit provides `moon run --profile` for hotspot profiling, enabling agents to pinpoint bottlenecks from real sampling data and optimize them autonomously.
- MoonBit365's `/simplify` command spawns multiple subagents to identify code worth simplifying across the project, refactor it, and review the changes. `/ultrareview` dispatches multiple subagents to inspect the same set of changes from different angles; whenever an anomaly is flagged, an independent subagent attempts to refute it before compiling the final report.

After passing through these tools in sequence, most issues around dependencies, public APIs, compiler warnings, and common performance pitfalls are already resolved before a human ever steps in—freeing developers to focus their attention on subtle behavioral discrepancies and code architecture that genuinely require human judgment.

## Looking Ahead

For typst-mbt itself, several clear milestones lie ahead. First, catching up with upstream updates to add newer features and close existing behavioral gaps. Second, fleshing out and extracting the on-demand ported modules mentioned earlier into standalone packages, so their graphics, font, and PDF parsing capabilities can serve more MoonBit projects. Third, continuing to mature the PPTX backend—such as adding font embedding, named master layouts, and support for more presentation packages—while advancing the `doc` package so users can author documents directly in MoonBit code and export to PDF or PPTX, offering a different way of using this typesetting engine than upstream.

As MoonBit's tooling continues to mature, the barrier for developers and agents to co-develop and maintain large-scale projects will drop even further. As the opening installment of this series, this post examined how MoonBit performs across compile speed, artifact size, ecosystem reuse, and engineering tooling through the lens of a typesetting system. Future installments will continue putting these capabilities to the test across other large-scale software domains.

Finally, we would like to thank Laurenz Mädje and Martin Haug for their ongoing contributions to the open-source ecosystem—it is their high-quality work that made typst-mbt possible.

## Related Links

- huacnlee/cargo - https://huacnlee.github.io/cargo/
- typst - https://github.com/typst/typst
- office.mbt - https://github.com/moonbitlang/office.mbt
- krilla - https://github.com/LaurenzV/krilla
- notify - https://github.com/notify-rs/notify
- vello_cpu - https://github.com/linebender/vello
- hayro - https://github.com/LaurenzV/hayro
- read-fonts - https://github.com/googlefonts/fontations/tree/main/read-fonts
- skrifa - https://github.com/googlefonts/fontations/tree/main/skrifa
- moxcms - https://github.com/awxkee/moxcms
- Touying - https://github.com/touying-typ/touying
