---
title: "Out-of-order execution & memory ordering"
description: "Compiler reordering, CPU execution order, and the order in which memory operations become visible are separate concepts."
---

Compiler reordering, CPU execution order, and the order in which memory operations become visible are separate concepts.

## Publish a sample after filling it

A producer writes a payload and sets a ready flag. A consumer checks the flag and reads the payload. Source order, instruction execution and visibility to another core can differ. C11 atomics give the two threads a way to agree on publication.

```c
#include <stdatomic.h>
#include <stdbool.h>
static int sample;
static atomic_bool ready = false;

void publish_once(int value) {
    sample = value;
    atomic_store_explicit(&ready, true, memory_order_release);
}

bool try_read(int *out) {
    if (!atomic_load_explicit(&ready, memory_order_acquire))
        return false;
    *out = sample;
    return true;
}
```

When the acquire reads the value from the release, the earlier sample write happens before the later sample read. This example has one publisher and exactly one publication. Leaving the flag true while rewriting the sample would allow overlapping accesses.

## Interview question

Why can’t the flag just be volatile?

<details>
<summary>Show answer</summary>

Volatile does not establish a happens-before relationship between C threads. Even a relaxed atomic flag alone would leave the payload accesses unordered.

</details>

**Related** · [Synchronization](/concurrency/sync/) · [Lock-free SPSC ring buffer](/concurrency/spsc/) · [Topic map](/#mind-map)
