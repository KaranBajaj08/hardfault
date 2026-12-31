---
title: "memmove in C"
description: "When two ranges overlap, the copy direction can determine whether unread source bytes are overwritten."
---

`memmove` copies bytes between regions that may overlap. Overlap means at least one memory location belongs to both the source range and the destination range. A typical example is removing a byte from a receive buffer by shifting the remaining data left.

## Copy direction

The result must be the same as if the source bytes were first saved in a temporary array. A direction-aware loop can achieve this without a second buffer.

| Source indices | Destination indices | Safe copy order |
| --- | --- | --- |
| 1–4 | 0–3 | Low to high |
| 0–3 | 1–4 | High to low |
| 0–1 | 3–4 | Either |
| 0–3 | 0–3 | No work |

For a left shift of `ABCDE`, copy B into position 0 first. B has already been read when C replaces it at position 1. After four copies the buffer contains `BCDEE`. The final E remains because that last position is outside the destination range. The caller updates the logical length separately.

## Overlapping byte copy in C

Move four bytes from offset 0 to offset 1 in `ABCDE`. A forward loop writes A into B’s slot before reading B. The next iteration copies A again. Starting from the end gives `AABCD`.

```c
#include <stddef.h>
void *move_bytes(void *dst, const void *src, size_t n) {
    unsigned char *d = dst;
    const unsigned char *s = src;
    if (d == s || n == 0) return dst;
    for (size_t k = 1; k < n; ++k) {
        if (d == s + k) {
            for (size_t i = n; i > 0; --i)
                d[i - 1] = s[i - 1];
            return dst;
        }
    }
    for (size_t i = 0; i < n; ++i)
        d[i] = s[i];
    return dst;
}
```

Assume valid byte ranges. The scan tests whether the destination starts inside the source using pointer equality. It avoids relational comparisons between unrelated objects. When the destination starts before the source, forward copying is safe. The extra scan keeps total work linear.

Test both directions against library memmove on identical starting buffers. Also test equal addresses, disjoint arrays and zero length.

## Practice

Why does the reverse loop test i greater than zero?

<details>
<summary>Show answer</summary>

size_t is unsigned. A test like i greater than or equal to zero never becomes false. Counting down from n and indexing i minus one avoids an underflowing index.

</details>

**Related** · [memcpy in C](/labs/write-memcpy/) · [Pointer arithmetic](/c-and-cpp/pointer-arithmetic/) · [Topic map](/#mind-map)
