---
title: "Out-of-order execution & memory ordering"
description: "Compiler reordering, CPU execution order, and the order in which memory operations become visible are separate concepts."
---

**Memory ordering** describes which effects of reads and writes another observer is allowed to see, and in what order. It matters when two threads share data or when a CPU exchanges data with a device.

## Instruction order and visibility

- The **compiler** can change instruction order while preserving the behavior required by the language.
- A processor with **out-of-order execution** can start an independent instruction while an earlier instruction waits for data.
- The **memory system** can buffer stores. A write may become visible to another core later than the issuing core expects.

These are separate mechanisms. Even an in-order processor can have buffered writes. Programs must rely on the guarantees of the language and platform.

## Atomicity and ordering

An atomic operation prevents other threads from observing a partial update of that atomic object. Ordering also determines what can be inferred about accesses to other objects.

A relaxed atomic counter can count completed operations when only the number matters. When a flag grants permission to read an associated payload, the reader also needs a guarantee about when the payload was written.

## C11 release and acquire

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

## Practice

Why can’t the flag just be volatile?

<details>
<summary>Show answer</summary>

Volatile does not establish a happens-before relationship between C threads. Even a relaxed atomic flag alone would leave the payload accesses unordered.

</details>

**Related** · [Synchronization](/concurrency/sync/) · [Lock-free SPSC ring buffer](/concurrency/spsc/) · [Topic map](/#mind-map)
