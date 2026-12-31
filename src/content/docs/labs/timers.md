---
title: "Many software timers, one hardware timer"
description: "Several software deadlines can share one hardware timer programmed for the next deadline."
---

Several software deadlines can share one hardware timer programmed for the next deadline.

## Drive three deadlines from one compare register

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

## Interview question

How do you prevent a periodic timer from drifting?

<details>
<summary>Show answer</summary>

Advance from the previous deadline. For a 10 ms period due at 130 but handled at 133, schedule 140. Define whether missed periods are skipped or replayed.

</details>

**Related** · [Hardware timers](/hardware/hw-timer/) · [FreeRTOS tasks & scheduling](/concurrency/tasks/) · [Topic map](/#mind-map)
