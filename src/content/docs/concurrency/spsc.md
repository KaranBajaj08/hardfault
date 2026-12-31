---
title: "Lock-free SPSC ring buffer"
description: "One producer and one consumer can share a ring buffer without a lock when they publish their positions with the right memory ordering."
---

**SPSC** means single producer, single consumer. One execution context adds items and one removes them. For example, one UART receive handler might supply bytes to one parser task. A second writer would break the ownership rule.

## Slot ownership

Each slot changes hands in a fixed sequence.

1. The producer checks for free space by reading the consumer’s position.
2. It writes a byte into the free slot and publishes the new head.
3. The consumer observes the new head and reads the byte.
4. It publishes the new tail, allowing the producer to reuse that slot.

Only the producer changes head, but the consumer reads it. The same relationship applies in reverse to tail. Both indices therefore need safe cross-context access.

## Memory ordering

A **release store** publishes the preceding work. An **acquire load** that observes that publication lets the reader rely on the earlier work. This protects the ordinary bytes in the array without making every byte atomic. The index operations must also be lock-free on the target for this implementation to qualify as lock-free.

## C11 implementation

The following ring uses eight slots. Static initialization sets both indices to zero. Each operation returns immediately if it cannot proceed.

```c
#include <stdatomic.h>
#include <stdbool.h>
static atomic_uint head, tail;
static unsigned char data[8];

bool send_byte(unsigned char b) {
    unsigned h = atomic_load_explicit(&head, memory_order_relaxed);
    unsigned next = (h + 1u) & 7u;
    if (next == atomic_load_explicit(&tail, memory_order_acquire))
        return false;
    data[h] = b;
    atomic_store_explicit(&head, next, memory_order_release);
    return true;
}

bool recv_byte(unsigned char *b) {
    unsigned t = atomic_load_explicit(&tail, memory_order_relaxed);
    if (t == atomic_load_explicit(&head, memory_order_acquire))
        return false;
    *b = data[t];
    atomic_store_explicit(&tail, (t + 1u) & 7u, memory_order_release);
    return true;
}
```

Seven bytes fit. The mask works because eight is a power of two. Each side can read its own index with relaxed ordering. Its acquire of the other index pairs with the other side’s release. A stale observation can cause a temporary full or empty result.

Check `atomic_is_lock_free` for both indices and verify toolchain and platform ISR support before using this from an interrupt. C11 permits implementations that use locks.

## Practice

What breaks if two interrupts can produce concurrently?

<details>
<summary>Show answer</summary>

Both can load the same head and write the same slot. A release store publishes data but does not reserve a unique position.

</details>

**Related** · [MPMC ring buffer](/concurrency/mpmc/) · [Topic map](/#mind-map)
