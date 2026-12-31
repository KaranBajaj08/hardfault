---
title: "Synchronization"
description: "Mutexes, semaphores, condition variables, and spinlocks solve different kinds of coordination problems."
---

Mutexes, semaphores, condition variables, and spinlocks solve different kinds of coordination problems.

## Choose what must survive a context switch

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

## Interview question

What if only the most recent temperature matters?

<details>
<summary>Show answer</summary>

Use a synchronized latest-value slot with a wakeup, or a one-item overwrite queue. Document that intermediate readings may be skipped.

</details>

**Related** · [Semaphores](/concurrency/semaphore/) · [Topic map](/#mind-map)
