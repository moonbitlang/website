---
description: "用 MoonBit 移植 Typst 排版系统，介绍移植方案、原生 PPTX 后端和验证方法。"
slug: moonbit-typesetting
image: /img/blogs/zh/2026-12-15-moonbit-typesetting/cover.jpg
tags: [MoonBit]
---

# MoonBit 构建大型软件系列一：排版系统

![用 MoonBit 移植 Typst](./cover.jpg)

## 前言

在 Claude Opus 5.5 等前沿模型发布后的数月，软件社区掀起了一股重写风潮。Rust 语言得益于十多年来积累的生态，加之性能和安全方面的优势，很快成为了这股重写风潮中的首选。

风潮之下，问题逐渐暴露。长时程编码场景中，往往有若干 Agent 在多个工作树内同时推进任务，此时 Rust 编译速度慢、构建费磁盘的缺陷被急剧放大。磁盘空间占用虽有一些社区的解决方案，如借助文件系统的 Reflink/CoW 或直接修改 Rust 构建系统的 [huacnlee/cargo](https://huacnlee.github.io/cargo/)，但局限性也显见，且社区方案对于编译速度问题近乎束手无策。

过去有人认为，同时兼顾编译时间、运行性能和构建产物尺寸的设计不可能存在，追求一侧难免牺牲另一侧。MoonBit 作为一门即将稳定的新兴编程语言，另辟蹊径，找到了既有路线之外的新方案，在三个方面都展现出了可观的水平。本文将以排版系统 [typst](https://github.com/typst/typst) 为例，介绍 Agentic Coding 时代，MoonBit 语言如何与大语言模型各展其长，降低大型软件的移植、扩展和维护成本。

<!--truncate-->

## 回顾

C++ 与 Rust 等语言在设计上高度依赖模板或泛型单态化，为追求低成本抽象与极致运行性能，编译器会在实例化阶段按类型组合展开生成海量重复的中间代码，加之细粒度的增量编译缓存与完整的调试符号信息，往往导致单个项目的构建产物膨胀至数 GB 乃至数十 GB。

现代排版系统 typst 正是使用 Rust 编写的典型代表。typst 是由德国开发者 Laurenz Mädje 与 Martin Haug 于 2019 年发起、采用 Rust 编写并以 Apache-2.0 协议开源的现代标记语言排版系统。typst 旨在保持与 LaTeX 等系统相当的专业排版质量的同时，提供更简洁一致的语法、集成化的脚本能力以及支持实时预览的增量编译性能。

作为一款兼具复杂增量策略与脚本求值能力的现代排版工具，typst 仅自身代码规模已超过 10 万行，还直接或间接引入了数百个社区 crates 依赖。在真实开发场景下，动辄数十秒甚至数分钟的编译等待，以及成倍增长的 `target` 目录体积，都会显著拖慢本地调试节奏与 Agent 的迭代效率。

于 Apple M3 Max 上对 `typst-cli` 进行静态检查 `cargo check`，首次执行耗费 45 秒。在移植的 MoonBit 版本上，首次执行 `moon check` 仅需 6 秒。构建产物尺寸方面，首次 `cargo build` 后 `target` 目录体积达 8GB，`moon build` 后的 `_build` 目录体积为 1.9GB，`moon build --target wasm` 时为 631MB。对 Wasm 后端，近期加入的分离编译特性 `MOON_SEPARATE_COMPILATION=1` 还可再次缩短 Wasm 构建时间，Native 后端的分离编译支持也已在日程中。

对于不甚了解的读者，我们有必要指出：此处提到的 Wasm 后端具备和 Native 一致的功能和较为接近的性能。读者可以通过 `moonx moonbitlang/typst/cli` 先将 Wasm 版 typst 缓存至本地，然后执行下例：

```bash
moonx moonbitlang/typst/cli -- c - o.pdf <<< '
  #import "@preview/tdtr:0.6.1": *
  #content-tree-graph[$"Gal"(overline(K)\/K)$]
'
```

其将在当前目录输出一个名为 `o.pdf` 的 PDF 文件，并借助 typst 社区工具 `tdtr` 可视化一棵 typst 内容树。另需注意，由于当前移植版只读取本地目录，无自动下载行为，执行此例时应提前缓存 `tdtr` 及其依赖。

因此，在真实的 MoonBit 项目开发流程中，即使最终希望构建 Native 程序，也可以在开发期间选择 Wasm 后端，跳过昂贵的 Native 链接时间开销和巨大构建产物。现如今，软件迭代速度日益加快，存储价格亦居高不下，单 Native 后端工具链所引发的种种问题很难被忽视。

## 移植方案和差异

为便于区分，我们将 typst 的 MoonBit 移植版称为 typst-mbt。自 [office.mbt](https://github.com/moonbitlang/office.mbt) 项目的 pdflite 模块稳定后，MoonBit 社区有了一套相对可靠的 PDF 读写设施。鉴于此，typst-mbt 选择使用 pdflite 作为 typst 使用的 [krilla](https://github.com/LaurenzV/krilla) 库的平行替代。从结果上看，这确实是成功的策略：对于相同绘制指令，pdflite 能够生成和 krilla 一致的 PDF 文件。这就使得 typst-mbt 本身只需要关心作为排版引擎生成的绘制指令是否与 typst 相同。

在实时预览功能上，typst-mbt 并未移植 Rust 生态的 [notify](https://github.com/notify-rs/notify) 库，因为此类需求可直接选用标准库 `async` 包提供的 `@fs.Watcher` 作为底层实现。跨平台文件监听向来是各语言生态中的难点，`@fs.Watcher` 能够在 Linux、macOS 与 Windows 之间少见地保持行为正确且一致的实现。基于这项工作，typst-mbt 仅以少量桥接代码便使 `watch` 模式同时支持了 Native 与 Wasm 后端，且监听行为比 notify 更为准确。

就目前的实现情况而言，面对上游引入的诸多第三方 crates，typst-mbt 仅实现了 typst 项目实际依赖的功能部分。例如，负责 PDF 光栅化的 [vello_cpu](https://github.com/linebender/vello) 省略了 [hayro](https://github.com/LaurenzV/hayro) 并未使用的滤镜层与深度缓冲；[read-fonts](https://github.com/googlefonts/fontations/tree/main/read-fonts)、[skrifa](https://github.com/googlefonts/fontations/tree/main/skrifa) 及 [moxcms](https://github.com/awxkee/moxcms) 等底层库也仅保留了排版、字体子集化与色彩转换所需的解析与转换逻辑。这种按需移植的策略一方面大幅减少了代码量，但也可能给后续的整理与拆分带来一定阻碍。

此外，作为 Rust 项目的 typst 大量依赖过程宏机制，如 `typst-macros` 通过 `#[elem]` 与 `#[func]` 在编译期自动展开元素定义、参数解析和作用域注册。由于 MoonBit 目前尚不支持 Rust 式的过程宏，这一设计无法在移植中按原样复刻。为此，typst-mbt 在前期方案中决定采用外部代码生成策略，提前生成 `*_gen.mbt` 源码，再由人工或 Agent 补全各函数的具体实现。这一折中方案固然多出了一道生成工序，也让声明与实现分处两处，但它省去了过程宏在每次编译检查时展开与求值的开销，生成的普通源码也能直接参与 `moon check` 的快速静态检查。

目前的 typst-mbt 尚未做代码清理。typst 上游本身还处于积极演化阶段，每次更新都可能有行为变动和特性增加，而 typst-mbt 选取的上游参考为 `e58a63af0`，截至本文撰写时已过去数月，已然存在一定差异。不过，移植并非这项工作的全部：在完成核心排版引擎后，得益于 `office.mbt` 的积累与较快的迭代节奏，typst-mbt 还加入了上游尚未提供的原生 PPTX 导出后端。

## 原生 PPTX 后端

借助 [Touying](https://github.com/touying-typ/touying) 等社区包使用 typst 编写演示文稿已颇为常见，但 typst 上游目前仅支持导出 PDF、SVG、PNG 以及实验性的 HTML，尚未提供原生的 PPTX 输出。若文稿需交由协作者在 PowerPoint 中继续编辑，常见做法是借外部工具将 PDF 转为 PPTX；此类转换大多将整页光栅化为位图，或把文字与图形拆解为矢量轮廓，外观尚且相近，却难以二次编辑。

typst-mbt 的 PPTX 后端基于同属 `office.mbt` 的 `moonbitlang/pptx` 实现，目标是将演示文稿导出为结构接近人工编排、可直接编辑的 PowerPoint 文件。设计上不以光栅化或矢量轮廓兜底，文档中仅有作者显式插入的 `image(...)` 会作为图片输出；遇到 PowerPoint 缺乏原生对应物的特性（如锥形渐变、平铺图案），则退化为最接近的原生对象并附带源码位置警告，同时保证确定性输出。其调用方式与导出 PDF 无异：

```bash
moonx moonbitlang/typst/cli -- c slide.typ slide.pptx
```

![PowerPoint 中打开原生 PPTX 后端导出结果的示意图](./pptx-example.png)

图中例子来自 https://github.com/moonbit-community/article-attachment/blob/main/typst/pptx-slide.typ

从面向渲染的排版帧（`Frame`）中还原可编辑结构并非易事：形状与容器没有标签，段落栏宽与页边距需由行位置反推，跨页表格与浮动内容也常与其标签分离。为此，后端将导出流程拆分为 `walk`、`plan`、`emit` 三个阶段，前两阶段仅操作独立的块树与幻灯片模型，末阶段再交由 `office.mbt` 输出 DrawingML。对于仅凭帧与字形难以可靠还原的信息（如公式编号、跨页公式的行划分与 `#hide` 占位尺寸），排版阶段会在帧中附着轻量的 `@library.Mark`；这类标记不参与渲染、指纹计算与增量缓存，既不影响原有阶段与上游的对齐，又为导出器提供了确切的结构依据。

在具体呈现上，正文、标题占位符、主题字体槽位、多级列表、合并单元格表格以及常见几何图形均尽量保留为 PowerPoint 原生对象；数学公式亦未转为图片，而是直接映射为可在公式编辑器中双击修改的 OMML（同时为 LibreOffice 与 Keynote 保留可读文本回退）。此外，矢量插图嵌入、保留原有配色的超链接、演讲者备注、幻灯片分节与可选的 `#pause` 子页动画也已一并支持。实现过程中暴露出的接口缺口与序列化问题亦顺势回馈至 `office.mbt`，在同语言栈内完成了上下游的协同完善。

## 验证与清理工作

在十万行规模的移植过程中，如何防止 Agent 在长程任务中偏离上游行为，是决定移植质量的另一关键。typst-mbt 于此处的做法偏向常规，即借助 `oracle` 导出上游标准，再由 `tests/runner` 将整条编译与排版流水线拆分为 `syntax`、`ast`、`eval`、`realize`、`paged`、`svg`、`render` 等独立阶段，逐层进行差分比对。代码生成先为 Agent 省去了易错的接口与样板编写，差分测试又将行为差异精确到具体阶段，加之 `moon check` 与增量测试的秒级反馈，Agent 得以在很短的改错周期内及时修正。模型负责处理大量繁复的跨语言改写，代码生成与差分测试则负责约束接口并核对结果，二者配合，使大规模移植在保持推进速度的同时，不至于偏离预期。

不过，上游并不存在 PPTX 后端，这套依托上游标准的差分测试便无法直接沿用；且 PowerPoint 会自行断行与排布公式，逐像素比对亦难以适用。为此，项目为 PPTX 补充了三类验证：在 CI 中对全部 2299 个分页用例执行导出后的解包内容核对，接入官方 OpenXML SDK 进行严格的 Schema 校验，并在 macOS 上直接驱动 PowerPoint 对典型特性与真实 Touying 演示文稿开展版面回归测试，借此验证文本完整性、结构合法性与实际呈现效果。

诚然，即便有差分测试和这些校验兜底，前沿模型也同样会写出品质不佳的代码。这些代码或对性能有明显影响，或高耦合以至难于分析，或错误假设了需求。对于此类问题，MoonBit 官方提供了多个层级的自动或半自动工具：

- 在 Agent 宣称移植完成后，人类开发者可借助 `moon tree` 直观地分析项目使用的依赖项，避免 Agent 使用未经验证的风险依赖。对于 Agent 或程序处理用途，`moon tree` 也提供 `--json` 选项用于返回结构化的 JSON 格式数据。
- MoonBit 工具链会为每个包生成 `.mbti` 接口文件，开发者和 Agent 无需通读冗长的实现源码，即可一览该包向外暴露的全部 `pub` 类型、方法与函数签名，从而快速审视公共 API 设计是否合理，及时隐藏不宜公开的内部实现。
- 近期加入的实验性功能 `moon fix` 将自动修复 `moon check` 检出的部分警告，其修复策略倾向稳妥保守，适合在 Agent 介入前先行执行。
- 针对性能敏感的部分，MoonBit 提供 `moon run --profile` 用于对项目进行热点分析，使 Agent 能够依据实际采样数据定位瓶颈并自动优化性能。
- MoonBit365 的 `/simplify` 指令会启动多个子 Agent 寻找项目中值得简化的代码，并做出修改和审查。`/ultrareview` 则安排多个子 Agent 从不同角度审查同一批改动，若发现异常情况，还会让独立的子 Agent 尝试反驳，最后汇总报告。

经由上述工具依次筛选与修正，依赖、公开接口、编译警告与常见性能问题大都已在人工介入前处理妥当，开发者只需将精力集中在真正需要判断的逻辑差异与代码结构上。

## 展望

对这个项目本身而言，后续仍有几项明确的工作有待推进。其一是跟进上游更新，补齐新增特性并修补现有差异；其二是将前文提到的按需移植模块逐步补全并独立拆分，使图形、字体与 PDF 解析能力能够服务于更多 MoonBit 项目；其三是继续完善 PPTX 后端（如字体嵌入、具名母版版式与更多演示文稿包的适配），并推进通过 `doc` 包直接以 MoonBit 代码编写文档并导出 PDF、PPTX 的工作，为这套排版引擎提供与上游不同的使用方式。

随着 MoonBit 工具的持续完善，开发者与 Agent 协作开发和维护大型项目的门槛还将进一步降低。作为本系列的开篇，本文通过排版系统验证了 MoonBit 在编译速度、产物尺寸、生态复用与工程辅助方面的表现，后续文章也将继续在其他大型软件领域展开实践。

最后，感谢 Laurenz Mädje 与 Martin Haug 对开源软件生态的持续贡献，正是他们的高质量工作才使 typst-mbt 成为可能。

## 相关链接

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
