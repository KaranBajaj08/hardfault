---
title: "Semaphores"
description: "A semaphore can signal an event or count available resources."
---

A semaphore can signal an event or count available resources.

## Count three DMA buffers

Initialize a counting semaphore with three available tokens and a maximum of three. A successful take reserves capacity. A separate protected free list identifies which buffer the caller owns.

| Action | Tokens | Buffers in use |
| --- | ---: | --- |
| Start | 3 | None |
| Submit A and B | 1 | A, B |
| Submit C | 0 | A, B, C |
| B becomes reusable | 1 | A, C |

When B finishes, return its index to the free list before giving the token. A woken task may run immediately. If a consumer still needs the data, wait for that consumer to release B. Return the token on setup failures too.

For one completion event, a binary semaphore starting empty lets an ISR signal a worker before it begins waiting. Use the RTOS interrupt-safe give operation and check for saturation.

## Interview question

Could one queue replace the semaphore and free list?

<details>
<summary>Show answer</summary>

Yes. Seed a queue with the three free indices. Receiving reserves one specific buffer and sending it back releases it. Reject duplicate releases.

</details>

**Related** · [Synchronization](/concurrency/sync/) · [Queues](/concurrency/queues/) · [Topic map](/#mind-map)
