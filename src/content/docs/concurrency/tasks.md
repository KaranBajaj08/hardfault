---
title: "FreeRTOS tasks & scheduling"
description: "A blocked task is waiting for an event or timeout. When that wait ends, it becomes ready and can be scheduled."
---

FreeRTOS is a real-time operating system for embedded devices. A **task** is a function with its own execution state. In FreeRTOS each task has a stack and a task control block (TCB). The kernel uses the TCB to track information such as the task’s priority and saved stack position.

On a single core, only one task executes at a time. The **scheduler** chooses which ready task runs. A **context switch** saves enough of the current task’s state to resume it later and restores the next task’s state.

## Task states

| State | Meaning | Example |
| --- | --- | --- |
| Running | Currently executing | Decoding a packet |
| Ready | Eligible to run | Packet available, CPU busy |
| Blocked | Waiting for an event or timeout | Waiting on an empty queue |
| Suspended | Explicitly removed from scheduling | Disabled by another task until resumed |

In a preemptive configuration a higher-priority task becoming ready can interrupt a lower-priority task. Equal-priority tasks can share CPU time at tick boundaries when time slicing is enabled. A blocked task consumes no CPU while it waits.

## Task switching

Assume single-core FreeRTOS with preemption enabled. A priority-3 decoder waits on an empty queue. A priority-1 logger runs. Larger task priority numbers take precedence.

| Event | Decoder | Logger |
| --- | --- | --- |
| Queue empty | Blocked | Running |
| ISR queues a byte | Ready | Interrupted |
| Requested switch at ISR exit | Running | Ready |
| Decoder waits again | Blocked | Running |

The ISR uses an allowed interrupt priority and a FromISR API. If a higher-priority task wakes, request the port’s context switch before returning. The scheduler then restores the decoder’s saved context.

A high-priority poll loop can starve the logger. Waiting on the queue releases the CPU. For periodic sampling, delaying until an absolute tick target keeps work time from accumulating into the period.

## Practice

Can taskYIELD guarantee time for the logger?

<details>
<summary>Show answer</summary>

No. If the decoder stays ready and has the highest priority, the scheduler can select it again. Block on an event or a delay when there is no work.

</details>

**Related** · [Queues](/concurrency/queues/) · [Topic map](/#mind-map)
