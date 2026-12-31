---
title: "Mutexes"
description: "A mutex lets one thread at a time use a shared resource."
---

A mutex lets one thread at a time use a shared resource.

## Why a low-priority task can delay a high-priority one

A logger acquires the SPI bus. A high-priority control task wakes and blocks on that mutex. A medium-priority computation now preempts the logger. The control task cannot proceed until the logger runs again and releases the bus. This is priority inversion.

With priority inheritance, the owner temporarily inherits sufficient priority to finish the protected work. It still has to finish the transaction. A long flash transfer can exceed a deadline even when inheritance works.

Keep the bus configuration, chip select and transfer under one ownership rule. Prepare buffers before acquiring the lock and release it on every error path. For asynchronous DMA, keep ownership until completion or let a dedicated bus task manage requests.

## Interview question

How could two correct mutexes still deadlock?

<details>
<summary>Show answer</summary>

One task holds the bus and waits for a buffer while another holds the buffer and waits for the bus. Acquire them in one global order or reserve the buffer before requesting the bus everywhere.

</details>

**Related** · [Synchronization](/concurrency/sync/) · [Topic map](/#mind-map)
