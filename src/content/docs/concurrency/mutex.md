---
title: "Mutexes"
description: "A mutex lets one thread at a time use a shared resource."
---

A **mutex** (mutual exclusion lock) is a lock with an owner. A task acquires it before entering a **critical section**, the code that accesses a shared resource. The owner releases it when the resource is consistent and ready for another task.

## Lock and unlock

Suppose two tasks share a serial port. Sending a message takes several writes. If the tasks alternate writes, the receiver may see parts of two messages mixed together.

```text
prepare message
lock(port_mutex)
write header
write payload
unlock(port_mutex)
```

The mutex covers the full message. Locking each individual write would still allow another header between the header and payload. Every task using the port must follow the same convention.

If a second task requests an owned mutex, a blocking lock puts it to sleep until it can acquire the mutex. A try-lock returns immediately if it cannot acquire it. A timed lock bounds the wait. Always check the result before entering the protected code.

An interrupt handler cannot wait for a task to release a mutex. Use a suitable handoff to a task instead.

## Priority inversion

A logger acquires the SPI bus. A high-priority control task wakes and blocks on that mutex. A medium-priority computation now preempts the logger. The control task cannot proceed until the logger runs again and releases the bus. This is priority inversion.

With priority inheritance, the owner temporarily inherits sufficient priority to finish the protected work. It still has to finish the transaction. A long flash transfer can exceed a deadline even when inheritance works.

Keep the bus configuration, chip select and transfer under one ownership rule. Prepare buffers before acquiring the lock and release it on every error path. For asynchronous DMA, keep ownership until completion or let a dedicated bus task manage requests.

## Practice

How could two correct mutexes still deadlock?

<details>
<summary>Show answer</summary>

One task holds the bus and waits for a buffer while another holds the buffer and waits for the bus. Acquire them in one global order or reserve the buffer before requesting the bus everywhere.

</details>

**Related** · [Synchronization](/concurrency/sync/) · [Topic map](/#mind-map)
