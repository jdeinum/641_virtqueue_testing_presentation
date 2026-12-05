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
transition: fade
mdc: true
---

# Exact Bug Finding Probabilities as Ground Truth for Concurrency Testing of Virtio Devices

Jacob Deinum

---

# Why Care

To start, I'd like to demonstrate why testing concurrent programs is hard. I
want to start with 3 threads: threads 1 and 2 each increment their own counter,
and thread 3 checks if the two counters are equal to each other and their sum
equals 10, and if so, panics. Once the sum is greater than 10, thread 3
successfully exits the program.

It's not hard to see that this requires a very specific set of interleavings,
although not unique, its challenging to reproduce.

---

# Background

In the background section, I want to highlight a few things:

0. Concurrency bugs: Ordering bugs vs atomicity bugs
1. Sequential consistency - very high level
2. Deterministic simulation testing (DST): run the system under a seeded,
   controlled scheduler so any failure can be replayed exactly from its seed
3. Representing the execution as a graph, using thread PC plus any global state
4. Model Checking, how check every interleaving exhaustively, don't mention all
   the techniques on reducing the state space. But just explain that this
   isn't always feasible. Maybe mention loom :)
5. Virtio, maybe the basic structure of a virtqueue, and why I picked it

---

# Prior Work: Scheduling & Guarantees

- CHESS: _Finding and Reproducing Heisenbugs in Concurrent Programs_
  (Musuvathi et al., 2008)
- PCT: _A Randomized Scheduler with Probabilistic Guarantees of Finding Bugs_
  (Burckhardt et al., 2010)
- POS: _Partial Order Aware Concurrency Sampling_ (Yuan et al., 2018)
- SURW: _Selectively Uniform Concurrency Testing_ (Zhao et al., 2025)
- SCTBench: _Concurrency Testing Using Controlled Schedulers: An Empirical
  Study_ (Thomson et al., 2016)

---

# Prior Work: Residual Risk, Model Checking & Adjacent

- STADS: _Software Testing as Species Discovery_ (Böhme, 2018)
- Storm: _The Probabilistic Model Checker Storm_ (Hensel et al., 2020)
- Nyx: _Greybox Hypervisor Fuzzing Using Fast Snapshots and Affine Types_
  (Schumilo et al., 2021)
- FoundationDB: _A Distributed Unbundled Transactional Key Value Store_
  (Zhou et al., 2021)

---

# Problem Statement

Determine how effective different scheduling strategies are at finding hand
planted bugs, compared to the _exact_ probability of finding the bug (which is
found by enumerating all possible interleavings that result in the bug). Then,
we'll compare the approaches, see which of them are the best at finding bugs in
virtqueues. 

Side quest 1: PCT gives lower bounds, how tight is the lower bound?

Side quest 2: Assuming no bugs are found in our implementation, how confident
should we be that there's no bugs (STADS)

Technically the sidequests are the the main points in my plan. Unsure where I'll
put each of them now.

---

# The Bugs

Explain the bugs, where I got them from (repos, etc)

---

# The different scheduling strategies

1. Random Walk
2. POS (partial order sampling)
3. PCT
4. Uniform Random Walk


---

# The Harness

Explain why I chose sans IO model over stack based coroutines, and what the
design allows us to do. Also outline the rough architecture.

---

# Finding P

Explain how I find the exact probability of each bug


---

# Running the Experiment

Explain how I ran each of the strategies, and any other parameters like the
number of runs.

---

# Primary Results 

Show which approaches found the bug, and if so how many runs it took. The number
of runs compared to the number of times the bug was hit gives us an empirical
probability of hitting the bug.


---

# PCT Bounds Check

For PCT specifically, how does the exact P compare to the lower bounds
guaranteed by PCT for each bug?


---

# Out of Sample Prediction

Fit how the exact P changes with virtqueue size and request count on
configurations small enough to solve exactly. Use the fit to predict P for
larger configurations, then run those through the harness and compare the
empirical hit rate against the prediction.


---

# STADS 

Explain STADS, and what it says about my longest fuzzing run that didn't find
any bugs. Explain what the result tells me about how confident I should feel
that my implementation doesn't have any bugs.

---

# Limitations

Some limitations of my approach, for example needing to be sequentially
consistent

Also not being easily extendable, because it requires configuring the code in an
easy way.

Exact enumeration only scales to small virtqueue sizes and request counts, since
the state space grows quickly.

Missing barriers can't be discovered, only planted by hand as the reordered
program they permit (a consequence of assuming sequential consistency).

Only scheduling nondeterminism is modeled, no injected faults.

---

# Future Work

Stackful coroutine approach

Webassembly modules that use interfaces to interact with a defined shadow
memory?

Rebuild the model for the rust-vmm `virtio-queue` crate, and compare the cost of
randomized testing (shuttle) against exhaustive search (loom) and proof (Verus)

Fault injection (dropped/duplicated notifications, device errors, vCPU stalls,
reset mid request) as extra transitions in the same Markov chain: how does p
depend on fault rates?

Real guest driver under a deterministic hypervisor, packed ring, other device
types

---

# Sources

- Agache et al. (2020). _Firecracker: Lightweight Virtualization for Serverless
  Applications_
- Böhme (2018). _STADS: Software Testing as Species Discovery_
- Burckhardt et al. (2010). _A Randomized Scheduler with Probabilistic
  Guarantees of Finding Bugs_
- Grinstead & Snell (1997). _Introduction to Probability_
- Hensel et al. (2020). _The Probabilistic Model Checker Storm_
- Lattuada et al. (2024). _Verus: A Practical Foundation for Systems
  Verification_
- Musuvathi et al. (2008). _Finding and Reproducing Heisenbugs in Concurrent
  Programs_
- Schumilo et al. (2021). _Nyx: Greybox Hypervisor Fuzzing Using Fast Snapshots
  and Affine Types_
- Thomson et al. (2016). _Concurrency Testing Using Controlled Schedulers: An
  Empirical Study_
- Yuan et al. (2018). _Partial Order Aware Concurrency Sampling_
- Zhao et al. (2025). _Selectively Uniform Concurrency Testing_
- Zhou et al. (2021). _FoundationDB: A Distributed Unbundled Transactional Key
  Value Store_
- rust-vmm, shuttle (AWS), loom (tokio)



