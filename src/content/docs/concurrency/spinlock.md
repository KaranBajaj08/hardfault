---
title: "Spinlocks"
description: "A spinlock waits by repeatedly checking the lock. An ISR must not spin on a lock held by the code it interrupted."
---

A spinlock waits by repeatedly checking the lock. An ISR must not spin on a lock held by the code it interrupted.

## When the lock owner cannot run

On one core, a task takes a spinlock. An interrupt preempts it and tries to acquire the same lock. The handler spins until the task releases it. The task cannot resume until the handler returns. Neither can make progress.

For a short task/ISR update on one core, save the previous interrupt mask, exclude every relevant interrupt, update the state and restore the saved mask. Use the platform’s critical-section API so the compiler also respects the boundary.

Across multiple cores, masking local interrupts still leaves remote writers. A platform lock that combines local interrupt exclusion with inter-core locking can cover both. Keep its scope short and avoid sleeping, allocating or logging inside it.

## Interview question

Would an atomic test-and-set fix the original deadlock?

<details>
<summary>Show answer</summary>

No. It makes claiming the lock indivisible, but the interrupted owner still cannot execute the release. Change which contexts can contend or use a nonblocking handoff.

</details>

**Related** · [Mutexes](/concurrency/mutex/) · [Interrupt race](/concurrency/race/) · [Topic map](/#mind-map)
