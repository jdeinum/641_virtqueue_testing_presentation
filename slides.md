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

<!--
-->

---
clicks: 8
---

# Why Care? A Simplified Example

<div v-click="1"><CounterBug :step="Math.max(0, $clicks - 1)" /></div>

<!--
The story: two threads, one counter. Almost every schedule is fine, and the
abort needs T2 to win ten times in a row. A random scheduler hits that about
once in a thousand runs. So a test suite can pass a thousand times and the bug
is still there.

Why that matters: the real version of this code is virtio, the I/O path of
almost every cloud VM. Firecracker runs AWS Lambda and Fargate, Cloud
Hypervisor and crosvm run other clouds and ChromeOS, and virtio shows up in
car and embedded hypervisors too. When it goes wrong the VM's disk or network
just stops (a deadlock) or reads the wrong data (a stale read).

And "one in a thousand" is not rare at that scale: millions of VMs doing
thousands of requests a second hit a one in a million interleaving every day.
These bugs pass every test and then show up in production, which is exactly
when they are hardest to debug.
-->

---

# Outline

<div v-click="1" class="text-xl mt-6 [&_li]:my-2">

1. Background
2. The problem
3. The system under test
4. Approach
5. Modelling & solving for p<sub>b</sub>
6. Validation
7. Results
8. Wrap up

</div>

<!--
Roadmap. Keep it quick: one sentence per section.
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

<div class="absolute bottom-6 left-14 text-xs opacity-60" v-click="1">
Definitions and data: Lu et al., <i>Learning from Mistakes</i>, 2008
</div>

<!--
Lu et al. 105 bugs from MySQL, Apache, Mozilla, OpenOffice. 

92% manifest once a partial order over at most 4 accesses is enforced. This is
why two parties and a few requests is enough.
-->

---
clicks: 3
---

# Background: Scheduling as a Tree

<div v-click="1"><SchedTree :step="Math.max(0, $clicks - 1)" /></div>

<!--
-->

---

# Problem Statement

<div class="text-center text-lg mt-6" v-click>

Given a set of **hand planted, real world bugs** in a simplified virtqueue model:

</div>

<div class="mt-10">
<v-clicks>

1. **Which scheduling algorithms are best** at finding these bugs?
2. If an algorithm gives a **lower bound** on finding a bug, **how loose** is it?

</v-clicks>
</div>

<!--
"Hand planted" means I put each bug into the model myself, on purpose.

How: I took a real fix from a VMM's git history, worked out the smallest change
that undoes it, and wrote that change into my device model behind a switch.
For example, bug 4's fix was "don't throw away a kick that arrived while the
device was starting up", so the planted version throws it away. A missing
memory barrier is planted as the reordering that barrier was there to stop.

Only one bug is switched on per run, and with all of them off the model is the
correct protocol, which never fails under any schedule. So any failure is
caused by that one bug, and the bugs are real ones, just living in a small
model instead of the original code.
-->

---

# Prior Work

<table v-click="1" class="tight">
<thead><tr><th>Work</th><th>What it gives</th><th>Missing</th></tr></thead>
<tbody>
<tr v-click="2"><td><b>Learning from Mistakes</b> <span class="opacity-60">Lu et al., 2008</span></td><td>105 real bugs: 97% atomicity or order violations, 96% need ≤ 2 threads</td><td>a way to test for them, it justifies small bounds</td></tr>
<tr v-click="3"><td><b>CHESS</b> <span class="opacity-60">Musuvathi et al., 2008</span></td><td>controls every scheduling decision, pausing only at synchronization</td><td>how likely a random schedule hits the bug</td></tr>
<tr v-click="4"><td><b>PCT</b> <span class="opacity-60">Burckhardt et al., 2010</span></td><td>randomized scheduler, worst case lower bound on p<sub>b</sub></td><td>how far a real bug sits above the bound</td></tr>
<tr v-click="5"><td><b>Deterministic simulation testing</b> <span class="opacity-60">FoundationDB, 2021</span></td><td>the whole system on one seeded scheduler, so any failure replays</td><td>how likely a run is to hit the bug</td></tr>
</tbody>
</table>

<div v-click="6" class="mt-8 text-center text-lg">

**This work:** the *exact* p<sub>b</sub> for real bugs in a small real system, to measure how good PCT's bound and other schedulers really are

</div>

<!--
How I differ, row by row:

- Lu et al. tell us what real bugs look like (small, two threads). I use that
  to justify a small model, but they don't test anything.
- CHESS controls every scheduling decision and can explore all of them, but it
  answers "is there a bad schedule?", not "how likely is a random run to find
  it?". I borrow its idea of one scheduling point per shared access.
- PCT gives a probability, but only a lower bound that holds for every
  program. Nobody knew how close that bound is on a real bug. I compute the
  true number and compare.
- DST (FoundationDB, and now TigerBeetle, Antithesis) runs the whole system on
  one seeded scheduler, so any failure replays. It finds bugs, but can't say
  how many runs a bug needs. My harness is a tiny DST, plus an exact answer.

The common gap: none of them knows the true p_b for the program under test.

Why pick one small piece of software: an exact answer needs every reachable
state, which is hopeless for a whole hypervisor. A virtqueue is small enough to
enumerate, has a written spec that fixes every step, and is where real bugs
actually happened. A small system with exact answers is a ruler: it tells you
how good a strategy or a bound really is, and that carries over to the big
systems you can only sample.

My contribution, in one line: exact p_b for real concurrency bugs, used to
measure how loose PCT's bound is and which schedulers actually find bugs.
-->

---
clicks: 9
---

# The Base Model

<div v-click="1"><BaseModel :step="Math.max(0, $clicks - 1)" /></div>

<!--
Two small functions share x (starting at 1). Thread 1 increments it,
thread 2 doubles it, each through a local copy. The scheduler may pause
before any line.
-->

---
clicks: 9
---

# The Problem

<div v-click="1"><Explosion :step="Math.max(0, $clicks - 1)" /></div>

<!--
Real programs have far more than 3 instructions per thread, and more
than 2 threads. 

(nk)!/(k!)^n interleavings for n threads of k steps each.


n = 2, k = 3 is the base model's 20. Two threads of 100 instructions already
give about 10^59, and if threads loop forever runs never end and p_b is not
even defined
-->

---

# Scoping the Problem

<div class="grid grid-cols-3 gap-6 mt-10">
<div v-click class="p-5 rounded border-2 card-border flex flex-col gap-3">
<div class="text-sm opacity-60">shrinks <i>k</i></div>
<div class="text-lg font-bold">1. Fewer scheduling points</div>
<div class="text-sm opacity-80">pause only before synchronization and shared accesses, the local work in between runs atomically</div>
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

<!--
Scheduling points (k): CHESS only lets the scheduler switch threads at
synchronization operations. Local work touches nothing the other thread can see,
so running it atomically loses no outcome, under sequential consistency for a
data race free program. This one is free.

Threads (n): Lu et al. found 96% of the 105 real bugs they studied need at most
two threads. This is a tradeoff: a bug needing three is missed.

Depth: bound the number of steps per run. Without it runs can go forever and p_b
is not defined over finite runs. This one is also a trade off: a bug deeper than
the bound is missed.
-->

---
clicks: 3
---

# Drivers

<div v-click="1" class="mt-8"><Drivers :step="Math.max(0, $clicks - 1)" /></div>

<div v-click="3" class="text-center text-xl mt-6">

a **driver** is the software the operating system uses to talk to a physical device

</div>

<!--
Every device the OS talks to, a keyboard, a disk, a network card, has a
driver. The driver knows the device's protocol, so the rest of the OS doesn't
have to. In a VM, the device on the other side of the driver can itself be a
program.
-->

---
clicks: 3
---

# What Is a Paravirtual Device?

<Paravirt :step="$clicks" />

<!--
In full emulation the guest thinks it has real hardware, and every
register access traps into the hypervisor. A paravirtual guest knows it is
virtualized and uses a driver written for that: the virtio driver in the guest
kernel. The device side is just a program in the hypervisor process on the host
which serves requests using the host's real disk or NIC.

They share guest memory: the virtqueue rings. The driver kicks the device when
there is new work, and the device interrupts the driver when work is done. Two
programs running at the same time over one shared memory region: a two thread
concurrent program.
-->

---
clicks: 4
---

# Scoping: Why a Paravirtual Device?

<Scoping :step="$clicks" />

<!--
Two parties (Lu et al.: 96% of bugs need at most 2 threads).

The VIRTIO spec fixes each side's script: 11 program counters each. Each program
counter is one atomic step from the previous slide (local work, then one shared
access), so the spec fixes the steps. Bounding r bounds every run: k is about 19
steps per request, and states grow from 50 (r=1) to about 855k (r=14) for bug 1
at q=2.

Tractable: every reachable state can be enumerated, so p_b is exact, with no
sampling. 

Interesting: the bugs are real ones from rust-vmm, Firecracker and Cloud
Hypervisor, and every virtio device (net, blk, vsock, ...) uses this transport.
-->

---
clicks: 9
---

# The Virtio Split Virtqueue

<div class="w-[92%] mx-auto -mt-4"><div v-click="1"><Virtqueue :step="Math.max(0, $clicks - 1)" /></div></div>

<!--
Driver in the guest, device in the VMM. The spec defines every access, which
gives well defined state transitions. Event index suppression (used_event,
avail_event) is where real lost wakeup bugs are.
-->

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

<!--
-->

---
clicks: 4
---

# The Harness

<Harness :step="$clicks" />

<!--
Sans-IO: driver and device are plain state machines. The engine picks who steps
next. Follows CHESS in controlling every scheduling decision, without
intercepting calls. The same step function drives the seeded runs and the exact
analysis, so they can't disagree.

A global state = driver + device program counters , the shared memory, pending
kick/interrupt flags and a fault flag.

Nondeterminism: memory starts zeroed, q and r fixed so every run ends,
sequentially consistent memory, schedules come from a ChaCha8Rng seeded with one
integer, and every choice is recorded for replay.


A run fails on: no task enabled (deadlock / lost wakeup), or a task's own check
(stale descriptor, bad head). The correct protocol never fails under any
schedule.

Harness was checked with bug 4s closed form, and I validated that uniform,
biased, and sticky were all the same under the model as when done by hand.
-->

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
<div class="text-sm opacity-80">keep the bugs that fit the two party model, and undo each fix in the model</div>
</div>
</div>

<!--
Real fixes from production VMMs make the comparison mean something, and planting
them in a small model keeps the state space exact.

Process: searched commit messages for fences, memory ordering, event index,
lost or missed notifications, followed the git history of the virtqueue files
in each project. A missing barrier is planted as the reordering it allows.

Intuition: think of each bug as a switch in the model. Off, the device follows
the spec. On, the device behaves exactly like the buggy commit did, and nothing
else changes. That is what lets the same model measure every bug fairly.
-->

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

<!--
The 5 bugs I found, 4 is the most explainable, so I focus on that one. 

Bug 5 requires our model handles cycles, which it currently doesn't and I'll
mention this in future work.
-->

---
clicks: 11
---

# Example: Bug 4, the Lost Kick

<div v-click="1"><BugKick :step="Math.max(0, $clicks - 1)" /></div>

<!--
A real bug that can be modelled and understood easily!
-->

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

<!--
-->

---
clicks: 6
---

# Solving for $p_b$ – Markov Chains

<div class="absolute top-12 right-14 px-3 py-1 rounded border text-sm opacity-80" style="border-color: var(--c-grid)">bug 4, simplified · uniform</div>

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

<!--
Solve backwards. h(s) is the chance of reaching the bug from s. The ends are
known: h = 1 at the bug, 0 at a clean end. Every other state takes the
probability weighted average of its successors: a and c have one successor
each (h = 1 and 0), then b (h = 0), then the start:
h(s0) = 1/2 · 1 + 1/2 · 0 = 1/2 = p_b.

In the harness: enumerate every reachable state from the start, merging equal
states. States that can't reach the bug are set to 0 first. Acyclic graphs
solve in one backwards pass, a linear solve is the fallback for cycles.
Biased and sticky work the same way (sticky adds "who ran last" to the state).

The chain is bug 4 cut down to the steps that race: kick against clear. The
driver's earlier steps never touch pending, so they only add states that lead
to the same place. The real bug 4 graph has about 56,000 states.
-->

---
clicks: 3
---

# PCT: Bug Depth

<div v-click="1" class="text-center text-lg mb-2">

depth $d$ = the fewest orderings between threads needed to trigger the bug

</div>

<div v-click="1"><PctDepth :step="Math.max(0, $clicks - 1)" /></div>

<!--
Depth is the minimum number of ordering constraints, each "step a of
one thread before step b of another", that are enough to make the bug happen.
Ordering bugs are depth 1, atomicity violations depth 2. Most real bugs are
shallow, which is the bet PCT makes.
-->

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

<!--
Burckhardt et al. 2010.

At the start of a run: give the n threads a random priority order, and pick d -
1 change points uniformly among the k steps. Then run deterministically: always
step the highest priority enabled thread, at change point i, the running thread
drops to priority i (below everyone). The priority order handles the first
ordering constraint, each extra one needs a priority change, so a depth d bug
takes d - 1 change points.
-->

---
clicks: 3
---

# PCT: An Example

<div v-click="1"><PctDemo :step="Math.max(0, $clicks - 1)" /></div>

<!--
Facts: n = 2, d = 2: one change point, at step 4. k is the longest run.
-->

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

<!--
For a bug of depth d, PCT finds it in one run with probability at least
1 / (n k^(d-1)): 1/n for the right priority order, and 1/k for each change
point to land where it is needed. This holds for every program, so it is a
worst case.

If you overshoot d, you still find the bug as often or more. The problem is that
the bound decreases by a factor of k with each change point, and so the real p_b
stays the same, and the bound gets much smaller.

Undershooting d is the dangerous direction, as p_b = 0 exactly. PCT at d = 1
never finds bugs 1-3.

Takeaway: pick d a little high, not low. You lose almost nothing in p_b, but
the guarantee stops telling you anything useful about how many runs you need.
-->

---
clicks: 3
---

# Why PCT Isn't a Markov Chain

<div v-click="1"><PctNotMarkov :step="Math.max(0, $clicks - 1)" /></div>

<div v-click="3" class="text-center text-lg mt-2">

same state, different next step: the choice depends on hidden priorities, not just the state

</div>

<!--
PCT draws its randomness up front (a priority order and d - 1 change
points), then runs deterministically.

Two runs in the same global state can pick differently, because their hidden
priorities or step counts differ. So the state graph with fixed edge
probabilities doesn't exist for PCT. Adding the priorities and step count into
the state would work, but multiplies every state by n! k^(d-1) copies, it's
simpler to enumerate the runs directly.
-->

---
clicks: 8
---

# Solving for $p_b$ – PCT

<div class="absolute top-12 right-14 px-3 py-1 rounded border text-sm opacity-80" style="border-color: var(--c-grid)">bug 4, simplified · PCT, d = 2</div>

<div v-if="$clicks <= 2" v-click="1"><RaceSteps :step="Math.max(0, $clicks - 1)" /></div>

<div v-else>

<div v-click="3" class="text-center text-lg">

the randomness is finite: $n! \times k^{d-1}$ runs, each equally likely · here $2! \times 3 = 6$

</div>

<div v-click="4" class="text-center text-sm opacity-80 mt-3">

only the steps that race: <span class="t1">T1</span> (driver) kicks · <span class="t2">T2</span> (device) clears, then serves if kicked · each cell is one whole run

</div>

<table class="text-sm mt-2 pct-grid">
<thead v-click="4"><tr><th>on top first</th><th>change point at step 1</th><th>change point at step 2</th><th>change point at step 3</th></tr></thead>
<tbody>
<tr v-click="5"><td><span class="t1">T1</span> on top</td><td><span class="t2">clear</span> → <span class="t1">kick</span> → <span class="t2">serve</span> <b class="ok">✓</b></td><td><span class="t1">kick</span> → <span class="t2">clear</span> <b class="bug">✗ deadlock</b></td><td><span class="t1">kick</span> → <span class="t2">clear</span> <b class="bug">✗ deadlock</b></td></tr>
<tr v-click="6"><td><span class="t2">T2</span> on top</td><td><span class="t1">kick</span> → <span class="t2">clear</span> <b class="bug">✗ deadlock</b></td><td><span class="t2">clear</span> → <span class="t1">kick</span> → <span class="t2">serve</span> <b class="ok">✓</b></td><td><span class="t2">clear</span> → <span class="t1">kick</span> → <span class="t2">serve</span> <b class="ok">✓</b></td></tr>
</tbody>
</table>

<div v-click="7" class="text-center text-xl mt-4">

$p_b = \frac{\text{runs that hit the bug}}{\text{all runs}} = \frac{3}{6} = \frac12$

</div>

<div v-click="8" class="text-center text-sm opacity-70 mt-3">

run every combination, count the bugs · e.g. $d = 4$, $k = 294$: 2 × 294³ ≈ 51M runs

</div>

</div>

<style>
.pct-grid td, .pct-grid th { white-space: nowrap; }
.pct-grid .ok { color: var(--c-ok); }
.pct-grid .bug { color: var(--c-bug); }
.slidev-layout .t1 { color: var(--c-driver); font-weight: 700; }
.slidev-layout .t2 { color: var(--c-device); font-weight: 700; }
</style>

<!--
This is the same lost kick as the Markov chain slide, under PCT with n = 2, d =
2, k = 3. It is bug 4 cut down to the steps that race: the driver's earlier
steps (write desc, write ring, publish idx, read event) never touch pending, so
they can't change the outcome and are left out. That keeps k = 3 and the table
to 6 runs; the real model has k = 118 and every step. Every run is fixed by the priority order and the change point, so
there are 2! x 3 = 6 runs, each with probability 1/6. Run all six, count the
deadlocks: 3, so p_b = 1/2 exactly.
-->

---
clicks: 3
---

# Validation

<div v-click="1"><ValidationPlot :step="Math.max(0, $clicks - 1)" /></div>

<div v-click="3" class="text-center mt-1 [&_p]:my-1">
<div>

132 configurations, run until 1000 failures each: every estimate within about 7% of the exact $p_b$

</div>
<div class="text-sm opacity-70">

the 12 with $p_b = 0$: no failure in 1M runs

</div>
</div>

<!--

Configurations are is a set of queue size, request count, bug, and schedule

Some configurations had p_b = 0, namely the pct schedulers on bugs 1-3 which had
depth = 2.

The 7% error is around 2 standard deviations above the mean, which are both
calculated using negative binomial dist. The mean is 3.2%.
-->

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

<!--
- Bug 4 under uniform is exactly 1/32 for every queue size and request count
  we tried: the lost kick only depends on the first few steps.
- PCT at the bug's own depth sits close to its bound here: ratio 5, 10, 1
  and 1. The bound gets much looser at higher d (next slide).
- Uniform beats PCT on bugs 1–3, PCT wins big on bug 4 (0.50 vs 0.031).
-->

---
clicks: 4
---

# Biased & Sticky

<div class="absolute top-12 right-[300px] px-3 py-1 rounded border text-sm opacity-80" style="border-color: var(--c-grid)">queue size 2 · 6 requests</div>

<div v-click="1"><PolicySweep :step="$clicks" /></div>

<div v-click="4" class="text-center mt-2">

up to 6 orders of magnitude apart · every bug peaks at a high $p$ or $s$ (0.75–0.95)

</div>

<!--
Biased and sticky swept from 0.05 to 0.95 in steps of 0.05, each point an exact
solve. The dots at 0.5 are uniform: biased(0.5) and sticky(0.5) are exactly
uniform.

Every bug does best with a high setting here: biased peaks at p = 0.8, 0.9,
0.8, 0.95 and sticky at s = 0.75, 0.8, 0.8, 0.95 (bugs 1-4). That's the
driver running more often, or long time slices. At the low end p_b drops to
1e-7 (bug 3 under sticky(0.05), bug 4 under biased(0.05)). At queue size 4 some
bugs peak at p = 0.25-0.35 instead.
-->

---
clicks: 4
---

# How Loose Is the Bound?

<div class="absolute top-12 right-[300px] px-3 py-1 rounded border text-sm opacity-80" style="border-color: var(--c-grid)">PCT · queue size 2</div>

<div v-click="1"><BoundLoose :step="$clicks" /></div>

<div v-click="4" class="text-center mt-1">

exact $p_b$ ÷ bound $\frac{1}{n k^{d-1}}$: within 10× at a bug's own depth, up to 19 million× at $d = 4$

</div>

<!--

Increasing d beyond a bugs real depth decreases the bound by k without actually
making the real p_b any lower, making the ratio higher.

-->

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

**Lopsided schedules beat uniform.** Some bias wins in every configuration (2–25×), usually favouring the driver, sticky(0.8) beats uniform in all 24.

</div>
<div v-click="4">

**PCT's guarantee doesn't make it the best choice.** At the right depth it trails uniform on bugs 1–3, and only wins on the lost kick.

</div>
</div>

<!--
Bound is only close at a bugs exact depth, and decreases heavily when
overshooting depth, which you dont actuall know.
-->

---
clicks: 6
---

# Limitations

<div class="text-xl mt-8 [&_li]:my-4">

<v-clicks>

- sequentially consistent memory, missing barriers planted as the reorderings they allow
- small instances: queue size 2 and 4, at most 14 requests
- bounded runs: the endless device loop is unrolled, so the real system's cycles are out of scope
- indices never get near the 16 bit wrap, so bugs at the wrapping boundary are missed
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

### Index wrap

Runs start at index 0 and stop after 14 requests, so the 16 bit indices **never wrap**.

- start every index at an offset like 65,533: the state an idle queue reaches after 65,533 requests
- then a 6 request run crosses the wrap in the same number of steps
- sweep the offset so the wrap lands at every point in the run
- plant real wrap bugs (an index compared without wrapping) and solve their exact $p_b$

</div>
</div>

<!--
Bug 5 (the drain loop that never advances next_avail) is a livelock: the state
graph has a cycle, so the single backwards pass doesn't apply as is. Tarjan's
algorithm finds the strongly connected components in linear time, a closed one
(no edge out) that completes no request is a livelock, and collapsing it to one
terminal bug state removes that cycle. Cycles a run can still leave (transient
SCCs) would need a small linear solve within each SCC, or the existing fallback.

Index wrap: the indices are u16 and start at 0, with at most 14 requests,
so a wrap never happens. Starting every index (avail.idx, used.idx, the
event fields and both sides' copies) at 65,533 is a legal state: an idle
queue after 65,533 completed requests. The state count is unchanged, since
it is only a relabelling. Correct code must give the same p_b at every
offset, which doubles as a sanity check, and a planted wrap bug (a plain
comparison instead of wrapping arithmetic) would only show up near the
boundary.
-->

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
