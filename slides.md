---
theme: seriph
fonts:
  sans: Inter
  serif: PT Serif
  mono: JetBrains Mono
title: How loose are the bounds?
class: text-center text-white
layout: cover
background: "#2a2a2e"
colorSchema: dark
transition: fade
mdc: true
---

# Exact Bug Finding Probabilities as Ground Truth for Concurrency Testing of Virtio Devices

Jacob Deinum

<!--
-->

---
clicks: 3
---

# Why Care?

<div v-click="1"><CounterBug :step="Math.max(0, $clicks - 1)" /></div>

<!--
Facts: report Algorithm 1. A typical coin flip schedule keeps C small, since
every T1 step resets it.
-->

---
clicks: 3
---

# Why Care?

<CounterBug mode="required" :step="$clicks" />

<!--
Facts: starting from C = 1, T2 has to double C ten times in a row:
(1/2)^10 = 1/1024 ≈ 0.001. Once C reaches 1024 the abort is certain, since
doubling never lowers C and the next T1 step aborts.
-->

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

<div class="absolute bottom-6 left-14 text-xs opacity-60">
Definitions and data: Lu et al., <i>Learning from Mistakes</i>, 2008
</div>

<!--
Facts: Lu et al. 105 bugs from MySQL, Apache, Mozilla, OpenOffice. 92% manifest
once a partial order over at most 4 accesses is enforced. This is why two
parties and a few requests is enough.
-->

---
clicks: 3
---

# Background: Scheduling as a Tree

<div v-click="1"><SchedTree :step="Math.max(0, $clicks - 1)" /></div>

<!--
Facts: the scheduler picks an enabled thread at each step. Blocked threads drop
out, so probabilities depend on which threads are enabled.
-->

---

# Problem Statement

<div class="text-center text-lg mt-6" v-click>

Given a set of **hand planted, real world bugs** in a simplified virtqueue model:

</div>

<v-clicks>

1. **Which scheduling algorithms are best** at finding these bugs?
2. If an algorithm gives a **lower bound** on finding a bug, **how loose** is it?

</v-clicks>

<!--
-->

---

# Prior Work

<table class="text-sm">
<thead><tr><th>Group</th><th>Example</th><th>What it gives</th><th>Missing</th></tr></thead>
<tbody>
<tr v-click><td>Probabilistic guarantees</td><td>PCT (Burckhardt et al., 2010)</td><td>worst case lower bound on p<sub>b</sub></td><td>how far a real bug sits above it</td></tr>
<tr v-click><td>Empirical comparison</td><td>SCTBench (2016), SURW (2025)</td><td>bugs found per run budget</td><td>ground truth to check counts against</td></tr>
<tr v-click><td>Probabilistic model checking</td><td>Storm (2020)</td><td>exact absorption probabilities</td><td>applied to the testing scheduler itself</td></tr>
</tbody>
</table>

<div v-click class="mt-6 text-sm opacity-80">

Adjacent: device fuzzers (Nyx, 2021) vary inputs, not interleavings · DST in industry (FoundationDB, 2021) · harness design from CHESS (2008)

</div>

<!--
Facts: none of these knows the true p_b for the program being tested.
-->

---
clicks: 4
---

# Why Bound the Problem?

<Bounding :step="$clicks" />

<!--
Facts: (nk)!/(k!)^n interleavings for n threads of k steps each. Two threads
of 50 steps already give about 10^29 schedules; if threads loop forever, runs
never end and p_b is not even defined over finite runs. So: fix n = 2 with a
device-driver pair, and bound the steps with a request limit r (the spec gives
each request a fixed script, about 19 steps per request).
-->

---
clicks: 3
---

# Scoping: Why a Paravirtual Device?

<Scoping :step="$clicks" />

<!--
Facts: follows the report's scoping. Two parties (Lu et al.: 96% of bugs need
at most 2 threads). The VIRTIO spec fixes each side's script: 11 program
counters each, so only the interleaving is free. Bounding r bounds every run:
k is about 19 steps per request, and states grow from 50 (r=1) to about 855k
(r=14) for bug 1 at q=2.

Tractable: every reachable state can be enumerated, so p_b is exact, with no
sampling. Interesting: the bugs are real ones from rust-vmm, Firecracker and
Cloud Hypervisor, and every virtio device (net, blk, vsock, ...) uses this
transport.
-->

---
clicks: 9
---

# The Virtio Split Virtqueue

<div class="w-[92%] mx-auto -mt-4"><div v-click="1"><Virtqueue :step="Math.max(0, $clicks - 1)" /></div></div>

<!--
Facts: paravirtualized device. Driver in the guest, device in the VMM. The
spec defines every access, which gives well defined state transitions. Event
index suppression (used_event, avail_event) is where real lost wakeup bugs are.
-->

---

# Approach

<div class="grid grid-cols-4 gap-4 mt-12 text-center">
<div v-click class="p-4 rounded border-2 border-[#7aa2f7]">
<div class="font-bold">1. Harness</div>
<div class="text-sm opacity-70 mt-2">driver + device as state machines, seeded scheduler</div>
</div>
<div v-click class="p-4 rounded border-2 border-[#e0af68]">
<div class="font-bold">2. Plant bugs</div>
<div class="text-sm opacity-70 mt-2">4 real fixes from rust-vmm, Firecracker, Cloud Hypervisor</div>
</div>
<div v-click class="p-4 rounded border-2 border-[#bb9af7]">
<div class="font-bold">3. Solve</div>
<div class="text-sm opacity-70 mt-2">exact p<sub>b</sub> per bug and strategy</div>
</div>
<div v-click class="p-4 rounded border-2 border-[#9ece6a]">
<div class="font-bold">4. Validate</div>
<div class="text-sm opacity-70 mt-2">seeded runs until 1000 failures each</div>
</div>
</div>

<!--
Facts (the harness, kept out of the slides):
- Sans-IO: driver and device are plain state machines. Each step yields one
  effect (Read, Write, Notify, Clear, Wait, Halt), i.e. one shared memory
  access, which is one scheduling point. The engine picks who steps next.
  Follows CHESS in controlling every scheduling decision, without intercepting
  calls. The same step function drives the seeded runs and the exact analysis,
  so they can't disagree.
- A global state = driver + device program counters and counters, the shared
  memory (descriptor table, rings, event indices), pending kick/interrupt flags
  and a fault flag. It is Clone + Eq + Hash, so equal states merge into one node.
- Nondeterminism: memory starts zeroed, q and r fixed so every run ends,
  sequentially consistent memory; schedules come from a ChaCha8Rng seed and
  every choice is recorded for replay.
- A run fails on: no task enabled (deadlock / lost wakeup), or a task's own
  check (stale descriptor, bad head). The correct protocol never fails under
  any schedule.
-->

---

# The Bugs

<table class="text-sm">
<thead><tr><th>#</th><th>Bug</th><th>From</th><th>Shows up as</th><th>Depth</th></tr></thead>
<tbody>
<tr v-click><td>1</td><td>store→load reorder arming <code>avail_event</code></td><td>Cloud Hypervisor <code>72b73615</code></td><td>deadlock</td><td>2</td></tr>
<tr v-click><td>2</td><td>arm <code>avail_event</code> from a fresh <code>avail.idx</code></td><td>rust-vmm <code>vm-virtio</code> <code>6be66cd</code></td><td>deadlock</td><td>2</td></tr>
<tr v-click><td>3</td><td>load→load reorder: ring entry before <code>avail.idx</code></td><td>Firecracker <code>1782e9ce</code></td><td>stale read</td><td>2</td></tr>
<tr v-click><td>4</td><td>kick discarded while device activates</td><td>Firecracker <code>0899ee51</code>, rust-vmm <code>vhost</code> <code>8c00b88</code></td><td>deadlock</td><td>1</td></tr>
<tr v-click class="opacity-50"><td>5</td><td>drain loop never advances <code>next_avail</code></td><td>rust-vmm <code>vhost-device</code> <code>842abb0</code></td><td>livelock</td><td>–</td></tr>
</tbody>
</table>

<div v-click class="mt-4 text-sm opacity-80">

Missing barriers are planted as the reordering they allow · depth estimated by hand, then confirmed: smallest PCT depth with $p_b > 0$ matches every bug

</div>

<!--
Facts: found by searching commit messages for fences, memory ordering, event
index, lost or missed notifications. Bug 5 is not planted yet (it makes the
graph cyclic).
-->

---
clicks: 4
---

# Example: Bug 4, the Lost Kick

<div v-click="1"><BugKick :step="Math.max(0, $clicks - 1)" /></div>

<!--
Facts: Firecracker and rust-vmm vhost fixed this independently. The closed
forms are checked against the solver in tests/closed_form.rs to 1e-12.
-->

---

# Scheduling Strategies

<table class="text-sm">
<thead><tr><th>Strategy</th><th>Picks next</th><th>Models</th></tr></thead>
<tbody>
<tr v-click><td>uniform</td><td>each enabled task with prob. ½</td><td>plain random walk</td></tr>
<tr v-click><td>biased(<i>p</i>)</td><td>driver with prob. <i>p</i></td><td>one side running faster</td></tr>
<tr v-click><td>sticky(<i>s</i>)</td><td>last task again with prob. <i>s</i></td><td>long time slices</td></tr>
<tr v-click><td>PCT(<i>d</i>)</td><td>highest priority enabled task, <i>d</i> − 1 random priority drops</td><td>Burckhardt et al., Fig. 7</td></tr>
</tbody>
</table>

<div v-click class="mt-6 text-sm opacity-80">
uniform, biased, sticky only look at which tasks are enabled (and who ran last) → a Markov chain
</div>

<!--
-->

---
clicks: 4
---

# PCT: Probabilistic Concurrency Testing

<div v-click="1"><PctDemo :step="Math.max(0, $clicks - 1)" /></div>

<!--
Facts: priorities d..d+n-1 assigned at random, d-1 change points uniform in
[1,k]. n = 2 here, k is the longest run.
-->

---
clicks: 5
---

# Finding $p_b$ Exactly

<div class="w-[86%] mx-auto -mt-4"><div v-click="1"><Absorption :step="Math.max(0, $clicks - 1)" /></div></div>

<div v-click="5" class="text-center text-sm opacity-80 -mt-2">

same as $p_b = e_{s_0}^T (I - Q)^{-1} R_b$ for an absorbing chain · up to 5.8M states per graph

</div>

<!--
Facts: enumerate every reachable state from the start, merging equal states.
States that can't reach the bug are set to 0 first. Acyclic graphs solve in one
backwards pass; a linear solve is the fallback for cycles.
-->

---

# Finding $p_b$ Exactly: PCT

<div class="text-center mt-8 text-lg">

PCT is **not** Markov in the global state, but its randomness is finite

</div>

<div class="text-center mt-6 text-2xl" v-click>

$n! \times k^{d-1}$ possible runs

</div>

<div class="text-center mt-6" v-click>

run every combination of priority order and change points, count the ones that hit the bug

</div>

<div class="text-center mt-4 text-sm opacity-70" v-click>

e.g. $d = 4$, $k = 294$: 2 × 294³ ≈ 51M runs

</div>

<!--
-->
