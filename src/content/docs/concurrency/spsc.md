---
title: "Lock-free SPSC ring buffer"
description: "One producer and one consumer can share a ring buffer without a lock when they publish their positions with the right memory ordering."
---

One producer and one consumer can share a ring buffer without a lock when they publish their positions with the right memory ordering.

## Give each index one writer

The producer owns head. The consumer owns tail. The producer must publish a filled slot before the consumer reads it. The consumer must finish reading before the producer reuses that slot. Both directions need ordering.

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

## Interview question

What breaks if two interrupts can produce concurrently?

<details>
<summary>Show answer</summary>

Both can load the same head and write the same slot. A release store publishes data but does not reserve a unique position.

</details>

**Related** · [MPMC ring buffer](/concurrency/mpmc/) · [Topic map](/#mind-map)
