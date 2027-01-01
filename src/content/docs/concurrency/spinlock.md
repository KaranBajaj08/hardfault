---
title: "Spinlocks"
description: "A spinlock waits by repeatedly checking the lock. An ISR must not spin on a lock held by the code it interrupted."
---

A **spinlock** protects a critical section by making a contender repeatedly try to acquire the lock. This is **busy waiting**. The waiting CPU continues to execute instructions, consuming time and power.

## Acquisition and release

A simple spinlock uses an atomic operation that checks the previous lock state and marks it taken in one indivisible step. A separate read followed by a write would allow two CPUs to observe an unlocked state and both enter.

```text
while atomic_test_and_set(lock, acquire) reports already set:
    pause
update shared state
atomic_clear(lock, release)
```

Acquire and release ordering makes protected updates visible to the next owner. Real firmware should use the platform’s lock implementation, including its rules for preemption and interrupts.

A short spin can be useful when another CPU is currently executing a very small critical section. Waiting for I/O or a scheduler tick while holding a spinlock can keep other CPUs busy for a long time. A blocking mutex is generally preferable in task context when the wait can be long.

## Interrupt deadlock

On one core, a task takes a spinlock. An interrupt preempts it and tries to acquire the same lock. The handler spins until the task releases it. The task cannot resume until the handler returns. Neither can make progress.

For a short task/ISR update on one core, save the previous interrupt mask, exclude every relevant interrupt, update the state and restore the saved mask. Use the platform’s critical-section API so the compiler also respects the boundary.

Across multiple cores, masking local interrupts still leaves remote writers. A platform lock that combines local interrupt exclusion with inter-core locking can cover both. Keep its scope short and avoid sleeping, allocating or logging inside it.

## Practice

Would an atomic test-and-set fix the original deadlock?

<details>
<summary>Show answer</summary>

No. It makes claiming the lock indivisible, but the interrupted owner still cannot execute the release. Change which contexts can contend or use a nonblocking handoff.

</details>

**Related** · [Mutexes](/concurrency/mutex/) · [Interrupt race conditions](/concurrency/race/) · [Topic map](/#mind-map)
