---
title: "Synchronization"
description: "Mutexes, semaphores, condition variables, and spinlocks solve different kinds of coordination problems."
---

**Synchronization** coordinates access to shared data and the order in which work happens. Two tasks can interfere even on a single core because the scheduler can interrupt an operation partway through.

## Shared data

Suppose two tasks each execute `count++` once, starting from 5. A simple implementation reads, adds and writes. One possible sequence at the instruction level is shown below.

| Step | Task A | Task B | Stored count |
| --- | --- | --- | --- |
| 1 | Reads 5 | | 5 |
| 2 | | Reads 5 | 5 |
| 3 | Writes 6 | | 6 |
| 4 | | Writes 6 | 6 |

One increment is lost. In C, unsynchronized conflicting non-atomic thread accesses also constitute a data race with undefined behavior. Use an atomic increment for a standalone counter or protect the whole update with a lock.

## Mutual exclusion and signaling

**Mutual exclusion** limits who may enter a critical section. **Signaling** lets one activity wait for progress in another. A worker waiting for a completed transfer needs a signal. Two workers changing the same device settings need a rule for exclusive access.

## Synchronization primitives

A sensor driver has three requirements. Only one task may change the bus configuration at a time. A worker must learn that a transfer finished. Each captured sample must reach the logger. Each requirement preserves different information.

| Requirement | Primitive | What survives |
| --- | --- | --- |
| Exclusive bus use | Mutex | Ownership until unlock |
| One outstanding completion | Binary semaphore | One pending token |
| Count free buffers | Counting semaphore | Bounded count |
| Preserve each sample | Queue | Ordered items up to capacity |
| Wait until space exists | Condition variable plus mutex | Predicate in shared state |
| Protect a few instructions across CPUs | Spinlock | Exclusive access while held |

Walk through two completions before the worker runs. A binary semaphore can merge them. A counting semaphore can preserve two tokens but loses the sample identities. A queue of buffer indices keeps both identities if space remains.

## Practice

What if only the most recent temperature matters?

<details>
<summary>Show answer</summary>

Use a synchronized latest-value slot with a wakeup, or a one-item overwrite queue. Document that intermediate readings may be skipped.

</details>

**Related** · [Semaphores](/concurrency/semaphore/) · [Topic map](/#mind-map)
