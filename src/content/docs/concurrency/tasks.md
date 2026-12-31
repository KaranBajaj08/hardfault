---
title: "FreeRTOS tasks & scheduling"
description: "A blocked task is waiting for an event or timeout. When that wait ends, it becomes ready and can be scheduled."
---

A blocked task is waiting for an event or timeout. When that wait ends, it becomes ready and can be scheduled.

## Who runs after a byte arrives?

Assume single-core FreeRTOS with preemption enabled. A priority-3 decoder waits on an empty queue. A priority-1 logger runs. Larger task priority numbers take precedence.

| Event | Decoder | Logger |
| --- | --- | --- |
| Queue empty | Blocked | Running |
| ISR queues a byte | Ready | Interrupted |
| Requested switch at ISR exit | Running | Ready |
| Decoder waits again | Blocked | Running |

The ISR uses an allowed interrupt priority and a FromISR API. If a higher-priority task wakes, request the port’s context switch before returning. The scheduler then restores the decoder’s saved context.

A high-priority poll loop can starve the logger. Waiting on the queue releases the CPU. For periodic sampling, delaying until an absolute tick target keeps work time from accumulating into the period.

## Interview question

Can taskYIELD guarantee time for the logger?

<details>
<summary>Show answer</summary>

No. If the decoder stays ready and has the highest priority, the scheduler can select it again. Block on an event or a delay when there is no work.

</details>

**Related** · [Queues](/concurrency/queues/) · [Topic map](/#mind-map)
