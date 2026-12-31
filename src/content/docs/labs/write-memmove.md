---
title: "Implement memmove in C"
description: "When two ranges overlap, the copy direction can determine whether unread source bytes are overwritten."
---

When two ranges overlap, the copy direction can determine whether unread source bytes are overwritten.

## Shift a buffer without destroying the source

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

## Interview question

Why does the reverse loop test i greater than zero?

<details>
<summary>Show answer</summary>

size_t is unsigned. A test like i greater than or equal to zero never becomes false. Counting down from n and indexing i minus one avoids an underflowing index.

</details>

**Related** · [Implement memcpy in C](/labs/write-memcpy/) · [Pointer arithmetic](/c-and-cpp/pointer-arithmetic/) · [Topic map](/#mind-map)
