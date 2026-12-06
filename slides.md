---
theme: seriph
fonts:
  sans: Inter
  serif: PT Serif
  mono: JetBrains Mono
title: How Loose Are the Bounds?
class: text-center
layout: cover
background: "#ffffff"
colorSchema: light
transition: fade
mdc: true
---

# How Loose Are the Bounds?

<div class="text-xl opacity-80 italic">Exact bug finding probabilities for concurrency testing a virtio virtqueue</div>

<div class="mt-12">Jacob Deinum</div>

---
clicks: 5
---

# Why Care?

<div v-click="1"><CounterBug :step="Math.max(0, $clicks - 1)" /></div>

---
clicks: 4
---

# Why Care?

<div v-click="1"><CounterBug mode="required" :step="Math.max(0, $clicks - 1)" /></div>

---

# Background: Concurrency Bugs

<div class="flex flex-col gap-10 mt-8">

<div v-click>

### Atomicity violation

A sequence of accesses one thread assumes runs uninterrupted is interleaved with a conflicting access from another thread

</div>

<div v-click>

### Order violation

One access is assumed to happen before another, but nothing enforces that order

</div>

<div class="text-center" v-click>

97% of non-deadlock bugs are one of these two

</div>

</div>

<div class="absolute bottom-6 left-14 text-xs opacity-60" v-click="1">
Definitions and data: Lu et al., <i>Learning from Mistakes</i>, 2008
</div>

---
clicks: 3
---

# Background: Scheduling as a Tree

<div v-click="1"><SchedTree :step="Math.max(0, $clicks - 1)" /></div>

---

# Problem Statement

<div class="text-center text-lg mt-6" v-click>

Given a set of **hand-planted, real-world bugs** in a simplified virtqueue model:

</div>

<div class="mt-10">
<v-clicks>

1. **Which scheduling algorithms are best** at finding these bugs?
2. If an algorithm gives a **lower bound** on finding a bug, **how loose** is it?

</v-clicks>
</div>

---

# Prior Work

<table v-click="1" class="tight">
<thead><tr><th>Work</th><th>What it gives</th><th>Missing</th></tr></thead>
<tbody>
<tr v-click="2"><td><b>PCT</b> <span class="opacity-60">Burckhardt et al., 2010</span></td><td>randomized scheduler, worst case lower bound on p<sub>b</sub></td><td>how far a real bug sits above the bound</td></tr>
<tr v-click="3"><td><b>CHESS</b> <span class="opacity-60">Musuvathi et al., 2008</span></td><td>controls every scheduling decision, pausing only at synchronization</td><td>how likely a random schedule hits the bug</td></tr>
<tr v-click="4"><td><b>Learning from Mistakes</b> <span class="opacity-60">Lu et al., 2008</span></td><td>105 real bugs: 97% atomicity or order violations, 96% need ≤ 2 threads</td><td>a way to test for them; it justifies small bounds</td></tr>
<tr v-click="5"><td><b>Deterministic simulation testing</b> <span class="opacity-60">FoundationDB, 2021</span></td><td>the whole system on one seeded scheduler, so any failure replays</td><td>how likely a run is to hit the bug</td></tr>
</tbody>
</table>

---
clicks: 9
---

# The Base Model

<div v-click="1"><BaseModel :step="Math.max(0, $clicks - 1)" /></div>

---
clicks: 9
---

# The Problem

<div v-click="1"><Explosion :step="Math.max(0, $clicks - 1)" /></div>

---

# Scoping the Problem

<div class="grid grid-cols-3 gap-6 mt-10">
<div v-click class="p-5 rounded border-2 card-border flex flex-col gap-3">
<div class="text-sm opacity-60">shrinks <i>k</i></div>
<div class="text-lg font-bold">1. Fewer scheduling points</div>
<div class="text-sm opacity-80">pause only before synchronization and shared accesses; the local work in between runs atomically</div>
<div class="text-xs opacity-60 mt-auto">CHESS (Musuvathi et al., 2008)</div>
</div>
<div v-click class="p-5 rounded border-2 card-border flex flex-col gap-3">
<div class="text-sm opacity-60">shrinks <i>n</i></div>
<div class="text-lg font-bold">2. Fewer threads</div>
<div class="text-sm opacity-80">test two threads at a time: 96% of real concurrency bugs need at most two</div>
<div class="text-xs opacity-60 mt-auto">Lu et al., 2008</div>
</div>
<div v-click class="p-5 rounded border-2 card-border flex flex-col gap-3">
<div class="text-sm opacity-60">makes <i>k</i> finite</div>
<div class="text-lg font-bold">3. Bounded runs</div>
<div class="text-sm opacity-80">cap how many steps a run may take, so every run ends and p<sub>b</sub> is defined</div>
<div class="text-xs opacity-60 mt-auto">here: a limit on requests</div>
</div>
</div>

---
clicks: 3
---

# What Is a Paravirtual Device?

<Paravirt :step="$clicks" />

---
clicks: 4
---

# Scoping: Why a Paravirtual Device?

<Scoping :step="$clicks" />

---
clicks: 9
---

# The Virtio Split Virtqueue

<div class="w-[92%] mx-auto -mt-4"><div v-click="1"><Virtqueue :step="Math.max(0, $clicks - 1)" /></div></div>

---

# Approach

<div class="grid grid-cols-4 gap-4 mt-12 text-center">
<div v-click class="p-4 rounded border-2 card-border">
<div class="font-bold">1. Harness</div>
<div class="text-sm opacity-70 mt-2">driver + device as state machines, seeded scheduler</div>
</div>
<div v-click class="p-4 rounded border-2 card-border">
<div class="font-bold">2. Plant bugs</div>
<div class="text-sm opacity-70 mt-2">4 real fixes from rust-vmm, Firecracker, Cloud Hypervisor</div>
</div>
<div v-click class="p-4 rounded border-2 card-border">
<div class="font-bold">3. Solve</div>
<div class="text-sm opacity-70 mt-2">exact p<sub>b</sub> per bug and strategy</div>
</div>
<div v-click class="p-4 rounded border-2 card-border">
<div class="font-bold">4. Validate</div>
<div class="text-sm opacity-70 mt-2">seeded runs until 1000 failures each</div>
</div>
</div>

---
clicks: 4
---

# The Harness

<Harness :step="$clicks" />

---

# Finding the Bugs

<div class="text-center text-lg mt-6" v-click="1">

To see which strategy finds bugs best, we need **real bugs** to look for

</div>

<div class="grid grid-cols-3 gap-5 mt-10">
<div v-click="2" class="p-4 rounded border-2 card-border flex flex-col gap-2">
<div class="font-bold">1. Search commit messages</div>
<div class="text-sm opacity-80">in rust-vmm, Firecracker and Cloud Hypervisor, for keywords like <i>fence</i>, <i>memory ordering</i>, <i>event index</i>, <i>lost</i> or <i>missed notification</i></div>
</div>
<div v-click="3" class="p-4 rounded border-2 card-border flex flex-col gap-2">
<div class="font-bold">2. Walk file histories</div>
<div class="text-sm opacity-80">read the git history of each project's virtqueue files, fix by fix</div>
</div>
<div v-click="4" class="p-4 rounded border-2 card-border flex flex-col gap-2">
<div class="font-bold">3. Plant the fix in reverse</div>
<div class="text-sm opacity-80">keep the bugs that fit the two-party model, and undo each fix in the model</div>
</div>
</div>

---

# The Bugs

<table v-click="1" class="text-sm bugs">
<thead><tr><th>#</th><th>Bug</th><th>From</th><th>Result</th></tr></thead>
<tbody>
<tr v-click="2"><td>1</td><td>store→load reorder arming <code>avail_event</code></td><td>Cloud Hypervisor <code>72b73615</code></td><td>deadlock</td></tr>
<tr v-click="3"><td>2</td><td><code>avail_event</code> armed from a fresh <code>avail.idx</code></td><td>rust-vmm <code>6be66cd</code></td><td>deadlock</td></tr>
<tr v-click="4"><td>3</td><td>ring entry read before <code>avail.idx</code></td><td>Firecracker <code>1782e9ce</code></td><td>stale read</td></tr>
<tr v-click="5"><td>4</td><td>kick dropped while the device activates</td><td>Firecracker <code>0899ee51</code></td><td>deadlock</td></tr>
<tr v-click="6" class="opacity-50"><td>5</td><td>drain loop never advances <code>next_avail</code></td><td>rust-vmm <code>842abb0</code></td><td>livelock</td></tr>
</tbody>
</table>

<style>
table.bugs td, table.bugs th { white-space: nowrap; }
</style>

---
clicks: 11
---

# Example: Bug 4, the Lost Kick

<div v-click="1"><BugKick :step="Math.max(0, $clicks - 1)" /></div>

---

# Scheduling Strategies

<table v-click="1" class="text-sm">
<thead><tr><th>Strategy</th><th>Picks next</th><th>Models</th></tr></thead>
<tbody>
<tr v-click="2" :class="{ markov: $clicks >= 6 }"><td>uniform</td><td>each enabled thread with prob. ½</td><td>plain random walk</td></tr>
<tr v-click="3" :class="{ markov: $clicks >= 6 }"><td>biased(<i>p</i>)</td><td>driver with prob. <i>p</i></td><td>one side running faster</td></tr>
<tr v-click="4" :class="{ markov: $clicks >= 6 }"><td>sticky(<i>s</i>)</td><td>last thread again with prob. <i>s</i></td><td>long time slices</td></tr>
<tr v-click="5"><td>PCT</td><td>highest priority enabled thread, with random priority drops</td><td>a few badly timed preemptions</td></tr>
</tbody>
</table>

<div v-click="7" class="mt-6 text-center text-lg">
scheduling decisions based only on where you are and what's enabled → <span style="color: var(--c-accent)">Markov chain</span>
</div>

<style>
tr.markov td { background: var(--c-accent-soft); transition: background 0.4s ease; }
tr.markov td:first-child { box-shadow: inset 3px 0 0 var(--c-accent); }
</style>

---
clicks: 6
---

# Solving for $p_b$ – Markov Chains

<div class="absolute top-12 right-14 px-3 py-1 rounded border text-sm opacity-80" style="border-color: var(--c-grid)">uniform strategy</div>

<div v-click="1"><MarkovChain :step="2" :solve="Math.max(0, $clicks - 1)" /></div>

<div class="text-center -mt-2 min-h-[3.5em]">
<div v-if="$clicks >= 2 && $clicks <= 4" class="text-lg">

$h$ = the probability of reaching the bug from that state

</div>
<div v-if="$clicks >= 2 && $clicks <= 4" class="text-base opacity-80 mt-1">

work backwards from the ends: each $h$ is the weighted average of the next states' $h$

</div>
<div v-if="$clicks === 5" class="text-lg">

$h(\text{start}) = \tfrac12 \cdot 1 + \tfrac12 \cdot 0 = \tfrac12 = p_b$

</div>
<div v-if="$clicks >= 6">
<div class="text-lg">

solve the chain → the exact $p_b$ of a single run

</div>
</div>
</div>

---
clicks: 3
---

# PCT: Bug Depth

<div v-click="1" class="text-center text-lg mb-2">

depth $d$ = the fewest orderings between threads needed to trigger the bug

</div>

<div v-click="1"><PctDepth :step="Math.max(0, $clicks - 1)" /></div>

<div v-click="3" class="text-center text-lg">

e.g. the lost kick: kick before clear → $d = 1$

</div>

---
clicks: 5
---

# PCT: Probabilistic Concurrency Testing

<div class="text-sm opacity-70 -mt-2 mb-6">Burckhardt et al., 2010: a randomized scheduler with a guarantee</div>

<div class="flex flex-col gap-5 text-lg">
<div v-click="1">

**1.** give the $n$ threads a random priority order

</div>
<div v-click="2">

**2.** pick $d - 1$ change points at random among the $k$ steps, for a depth $d$ bug

</div>
<div v-click="3">

**3.** always run the highest priority enabled thread

</div>
<div v-click="4">

**4.** at a change point, the running thread drops to the lowest priority

</div>
</div>

<div v-click="5" class="text-center mt-8 text-lg" style="color: var(--c-accent)">

all the randomness is drawn up front, then the run is deterministic

</div>

---
clicks: 3
---

# PCT: An Example

<div v-click="1"><PctDemo :step="Math.max(0, $clicks - 1)" /></div>

---
clicks: 3
---

# PCT: The Guarantee

<div class="flex flex-col items-center gap-6 mt-10 text-lg">
<div v-click="1">

the right thread starts on top: probability $\frac{1}{n}$

</div>
<div v-click="2">

each of the $d - 1$ change points lands on the right step: probability $\frac{1}{k}$

</div>
<div v-click="3" class="text-2xl mt-4" style="color: var(--c-accent)">

$p_b \ \ge\ \dfrac{1}{n \cdot k^{d-1}}$

</div>
</div>

---
clicks: 3
---

# Why PCT Isn't a Markov Chain

<div v-click="1"><PctNotMarkov :step="Math.max(0, $clicks - 1)" /></div>

<div v-click="3" class="text-center text-lg mt-2">

same state, different next step: the choice depends on hidden priorities, not just the state

</div>

---
clicks: 6
---

# Solving for $p_b$ – PCT

<div class="absolute top-12 right-14 px-3 py-1 rounded border text-sm opacity-80" style="border-color: var(--c-grid)">PCT, d = 2</div>

<div v-click="1" class="text-center text-lg">

the randomness is finite: $n! \times k^{d-1}$ runs, each equally likely · here $2! \times 3 = 6$

</div>

<table class="text-sm mt-4 pct-grid">
<thead v-click="2"><tr><th>priority order</th><th>change point 1</th><th>change point 2</th><th>change point 3</th></tr></thead>
<tbody>
<tr v-click="3"><td>T1 &gt; T2</td><td class="ok">clear · kick · serve</td><td class="bug">kick · clear → deadlock</td><td class="bug">kick · clear → deadlock</td></tr>
<tr v-click="4"><td>T2 &gt; T1</td><td class="bug">kick · clear → deadlock</td><td class="ok">clear · kick · serve</td><td class="ok">clear · kick · serve</td></tr>
</tbody>
</table>

<div v-click="5" class="text-center text-xl mt-4">

$p_b = \frac{\text{runs that hit the bug}}{\text{all runs}} = \frac{3}{6} = \frac12$

</div>

<div v-click="6" class="text-center text-sm opacity-70 mt-3">

run every combination, count the bugs · e.g. $d = 4$, $k = 294$: 2 × 294³ ≈ 51M runs

</div>

<style>
.pct-grid td, .pct-grid th { white-space: nowrap; }
.pct-grid td.ok { color: var(--c-ok); }
.pct-grid td.bug { color: var(--c-bug); }
</style>

---
clicks: 3
---

# Validation

<div v-click="1"><ValidationPlot :step="Math.max(0, $clicks - 1)" /></div>

<div v-click="3" class="text-center mt-1 [&_p]:my-1">
<div>

132 configurations, run until 1000 failures each: every estimate within 7% of the exact $p_b$

</div>
<div class="text-sm opacity-70">

the 12 with $p_b = 0$: no failure in 1M runs

</div>
</div>

---
clicks: 5
---

# Exact Results

<div class="absolute top-12 right-14 px-3 py-1 rounded border text-sm opacity-80" style="border-color: var(--c-grid)">queue size 2 · 6 requests</div>

<table v-click="1" class="text-sm exact">
<thead><tr><th>#</th><th>Bug</th><th>Depth</th><th>States</th><th>k</th><th>Uniform <i>p<sub>b</sub></i></th><th>PCT <i>p<sub>b</sub></i></th><th>PCT bound</th></tr></thead>
<tbody>
<tr v-click="2"><td>1</td><td>store→load reorder arming <code>avail_event</code></td><td>2</td><td>32,839</td><td>117</td><td>0.10</td><td>0.021</td><td>0.0043</td></tr>
<tr v-click="3"><td>2</td><td><code>avail_event</code> armed from a fresh <code>avail.idx</code></td><td>2</td><td>39,547</td><td>117</td><td>0.16</td><td>0.043</td><td>0.0043</td></tr>
<tr v-click="4"><td>3</td><td>ring entry read before <code>avail.idx</code></td><td>2</td><td>61,720</td><td>126</td><td>0.012</td><td>0.0040</td><td>0.0040</td></tr>
<tr v-click="5"><td>4</td><td>kick dropped while the device activates</td><td>1</td><td>56,538</td><td>118</td><td>0.031</td><td>0.50</td><td>0.50</td></tr>
</tbody>
</table>

<style>
table.exact td, table.exact th { white-space: nowrap; }
table.exact td:nth-child(n+3), table.exact th:nth-child(n+3) { text-align: right; }
</style>

---
clicks: 4
---

# Biased & Sticky

<div class="absolute top-12 right-[300px] px-3 py-1 rounded border text-sm opacity-80" style="border-color: var(--c-grid)">queue size 2 · 6 requests</div>

<div v-click="1"><PolicySweep :step="$clicks" /></div>

<div v-click="4" class="text-center mt-2">

up to 6 orders of magnitude apart · every bug peaks at a high $p$ or $s$ (0.75–0.95)

</div>

---
clicks: 4
---

# How Loose Is the Bound?

<div class="absolute top-12 right-[300px] px-3 py-1 rounded border text-sm opacity-80" style="border-color: var(--c-grid)">PCT · queue size 2</div>

<div v-click="1"><BoundLoose :step="$clicks" /></div>

<div v-click="4" class="text-center mt-1">

exact $p_b$ ÷ bound $\frac{1}{n k^{d-1}}$: within 10× at a bug's own depth, up to 19 million× at $d = 4$

</div>

---
clicks: 4
---

# Takeaways

<div class="flex flex-col gap-6 mt-6">
<div v-click="1">

**The bound is only close at a bug's exact depth.** Each extra change point costs about a factor of $k$: overshooting by one is already 114–1,763× at $k \approx 120$, and it grows with $k$.

</div>
<div v-click="2">

**Real bugs are shallow, but you don't know $d$.** Most need ≤ 4 memory accesses (Lu et al.), so $d$ = 2–3 is the sensible pick, and that's still enough to overshoot.

</div>
<div v-click="3">

**Lopsided schedules beat uniform.** Some bias wins in every configuration (2–25×), usually favouring the driver; sticky(0.8) beats uniform in all 24.

</div>
<div v-click="4">

**PCT's guarantee doesn't make it the best choice.** At the right depth it trails uniform on bugs 1–3, and only wins on the lost kick.

</div>
</div>

---
clicks: 4
---

# Limitations

<div class="text-xl mt-10 [&_li]:my-6">

<v-clicks>

- sequentially consistent memory; missing barriers planted as the reorderings they allow
- small instances: queue size 2 and 4, at most 14 requests
- bugs planted in a model, not run in the real code
- only part of the virtio spec: one split virtqueue and its notifications

</v-clicks>

</div>

---
clicks: 2
---

# Future Work

<div class="grid grid-cols-2 gap-8 mt-6">
<div v-click="1" class="p-5 rounded border-2 text-base [&_li]:my-1" style="border-color: var(--c-grid)">

### Livelock

Bug 5's drain loop never ends, so its state graph has **cycles** and a run never reaches a bug state.

- find the closed SCCs (no edge leaves them) with Tarjan's algorithm
- compress each closed SCC that completes no request into one terminal bug state
- the backwards pass then runs as before
- validate by sampling with a cap on run length

</div>
<div v-click="2" class="p-5 rounded border-2 text-base [&_li]:my-1" style="border-color: var(--c-grid)">

### Weaker memory models

Today each missing barrier is **planted** as the one reordering it allows.

- give each thread a store buffer (x86-TSO); every flush becomes one more scheduling choice
- then Arm: let loads pass loads and stores too
- remove the barriers one at a time and let the solver report which ones matter, and their exact $p_b$

</div>
</div>

---
layout: cover
class: text-center
background: "#ffffff"
---

# Thank You

---
layout: cover
class: text-center
background: "#ffffff"
---

# Questions?
