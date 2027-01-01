---
title: "Memory pool allocation"
description: "A fixed-pool allocator hands out blocks from a reserved region and tracks which blocks are free."
---

A **memory allocator** manages a region of memory. A caller requests a number of bytes, uses the returned storage and releases it when finished. A **pool** reserves that region ahead of time so the allocator has a known upper limit on memory use.

## Blocks and alignment

Divide the pool into equal-sized chunks. In this design a request can use several adjacent chunks. If the pool starts on an eight-byte boundary and each chunk is eight bytes wide, every allocation starts on an eight-byte boundary.

| Request | Chunks | Reserved | Unused |
| ---: | ---: | ---: | ---: |
| 1 byte | 1 | 8 bytes | 7 bytes |
| 8 bytes | 1 | 8 bytes | 0 bytes |
| 9 bytes | 2 | 16 bytes | 7 bytes |
| 24 bytes | 3 | 24 bytes | 0 bytes |

Unused space inside an allocation is **internal fragmentation**. Free space scattered across separate gaps is **external fragmentation** when a contiguous request cannot fit.

## Allocation metadata

The allocator needs a record of which chunks are occupied and where each allocation begins. A first-fit search takes the first consecutive run large enough. On release, the recorded length tells the allocator exactly which chunks to mark free.

## Allocation and release in C

Use 512 chunks of eight bytes. Store the run length at its first chunk, a continuation marker at every other occupied chunk and zero for free space. This costs an additional 1,024 bytes of metadata on an eight-bit-byte target.

```c
#include <stddef.h>
#include <stdint.h>
#include <stdbool.h>
enum { N = 512, STEP = 8 };
_Alignas(8) static unsigned char pool[N * STEP];
static uint16_t run[N];

void *reserve(size_t bytes) {
    if (!bytes || bytes > sizeof pool) return NULL;
    size_t need = (bytes + STEP - 1) / STEP;
    size_t free_count = 0;
    for (size_t i = 0; i < N; ++i) {
        free_count = run[i] ? 0 : free_count + 1;
        if (free_count != need) continue;
        size_t start = i + 1 - need;
        run[start] = (uint16_t)need;
        for (size_t j = start + 1; j <= i; ++j)
            run[j] = UINT16_MAX;
        return pool + start * STEP;
    }
    return NULL;
}

bool release(void *ptr) {
    for (size_t i = 0; i < N; ++i) {
        if (ptr != pool + i * STEP) continue;
        size_t n = run[i];
        if (!n || n == UINT16_MAX) return false;
        for (size_t j = 0; j < n; ++j) run[i+j] = 0;
        return true;
    }
    return false;
}
```

Reserve 9 bytes, then 8. The first allocation spans chunks 0 and 1. The second starts at offset 16. Freeing offset 8 fails because it points inside the first run. Releasing offset 0 twice fails on the second call.

The equality scan avoids subtracting unrelated pointers. For a known valid pointer into the same pool, the chunk index is `((unsigned char *)ptr - pool) / STEP`. Both operations here have linear worst-case cost. This single-owner byte pool provides eight-byte alignment and does not implement all the semantics of malloc.

## Practice

Can a 16-byte request fail with 2 KiB free?

<details>
<summary>Show answer</summary>

Yes. Fill all chunks and release alternate ones. There are 256 free chunks but no adjacent pair. A fixed-size free list avoids searching for runs if every request fits one block.

</details>

**Related** · [Pointer arithmetic](/c-and-cpp/pointer-arithmetic/) · [Interactive Memory Map](/c-and-cpp/compiler-playground/#memory) · [Structs](/c-and-cpp/structs/) · [Topic map](/#mind-map)
