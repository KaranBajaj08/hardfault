---
title: "Software timers"
description: "Several software deadlines can share one hardware timer programmed for the next deadline."
---

A **hardware timer** counts clock ticks and can generate an interrupt at a selected count. A **software timer** is a record in memory describing when some action should occur. Several software timers can use the same hardware counter as their time source.

## Deadlines and periods

A **delay** is a duration. A **deadline** is the point on the clock when the delay expires. If the clock reads 100 ms and the requested delay is 30 ms, the deadline is 130 ms.

- A **one-shot timer** expires once and is removed.
- A **periodic timer** receives a new deadline after each expiration.
- A **callback** is the function associated with the expiration.

## Timer service

Only the earliest pending deadline needs a hardware alarm. Store the others in a collection. When the alarm fires, check the current time and remove every timer already due. The worker may start late, so testing for exact equality can lose expirations.

Inserting an earlier timer or cancelling the earliest one also changes when the next alarm should fire. Those operations must notify whichever code owns the hardware compare register.

## Timer queue and worker

At time 100 ms, A is due at 130, B at 110 and C at 130. Store absolute deadlines on a monotonic time base. Program the compare for 110. If D arrives at 105 with a deadline of 108, wake the timer worker to reprogram the compare.

```text
timer ISR:
    acknowledge compare
    post persistent wakeup to worker

worker loop:
    wait for notification (insert, cancel or compare)
    lock timer set
    move every deadline <= now into a local due list
    rearm for earliest remaining deadline or disable compare
    if deadline passed while arming, post another wakeup
    unlock timer set
    dispatch due callbacks
```

At 108 the worker takes D and arms B. At 110 it takes B and arms 130. At 130 it removes both A and C before dispatching either. A counting notification or semaphore preserves a wakeup arriving before the next wait. Keep callbacks bounded or hand them to a separate executor.

An array scan costs O(n) per search and works well for a small fixed limit. A min-heap exposes the earliest deadline in O(1) and inserts in O(log n). Use extended timestamps or a wrap-aware comparison with a bounded horizon.

## Practice

How do you prevent a periodic timer from drifting?

<details>
<summary>Show answer</summary>

Advance from the previous deadline. For a 10 ms period due at 130 but handled at 133, schedule 140. Define whether missed periods are skipped or replayed.

</details>

**Related** · [Hardware timers](/hardware/hw-timer/) · [FreeRTOS tasks & scheduling](/concurrency/tasks/) · [Topic map](/#mind-map)
