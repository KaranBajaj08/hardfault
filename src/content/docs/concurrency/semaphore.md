---
title: "Semaphores"
description: "A semaphore can signal an event or count available resources."
---

A **semaphore** holds a count of available permits. A successful **take** consumes one permit. A **give** makes one available or wakes a waiter. When the count is zero, a task can wait, time out or return immediately, depending on the API.

## Binary and counting semaphores

A binary semaphore holds at most one permit. A counting semaphore can represent several available resources. Neither requires the task that took a permit to be the one that gives it back.

| Operation | Binary, initially 0 | Counting, initially 0, maximum 3 |
| --- | ---: | ---: |
| Give | 1 | 1 |
| Give again | 1, already full | 2 |
| Take | 0 | 1 |
| Take without waiting | Fails | Succeeds, count reaches 0 |

Start at zero when waiting for future completions. Start at the number of available resources when controlling admission to a pool. A semaphore records availability. If a worker also needs the identity or contents of an event, store that information separately or use a queue.

## DMA buffer management

Direct memory access (DMA) lets a peripheral transfer data to or from memory without a CPU instruction for every byte. While a transfer is active, the associated buffer must remain available to the device.

Initialize a counting semaphore with three available tokens and a maximum of three. A successful take reserves capacity. A separate protected free list identifies which buffer the caller owns.

| Action | Tokens | Buffers in use |
| --- | ---: | --- |
| Start | 3 | None |
| Submit A and B | 1 | A, B |
| Submit C | 0 | A, B, C |
| B becomes reusable | 1 | A, C |

When B finishes, return its index to the free list before giving the token. A woken task may run immediately. If a consumer still needs the data, wait for that consumer to release B. Return the token on setup failures too.

For one completion event, a binary semaphore starting empty lets an ISR signal a worker before it begins waiting. Use the RTOS interrupt-safe give operation and check for saturation.

## Practice

Could one queue replace the semaphore and free list?

<details>
<summary>Show answer</summary>

Yes. Seed a queue with the three free indices. Receiving reserves one specific buffer and sending it back releases it. Reject duplicate releases.

</details>

**Related** · [Synchronization](/concurrency/sync/) · [Queues](/concurrency/queues/) · [Topic map](/#mind-map)
