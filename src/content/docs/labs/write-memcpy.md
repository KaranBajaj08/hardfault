---
title: "Implement memcpy in C"
description: "Copy a fixed number of bytes between non-overlapping ranges. Test the byte count and the boundaries."
---

Copy a fixed number of bytes between non-overlapping ranges. Test the byte count and the boundaries.

## Copy a counted range

Implement the byte-wise contract first. Both ranges must be valid for the requested length and must not overlap. Return the original destination so the caller can use it directly.

```c
#include <stddef.h>
void *copy_bytes(void *restrict dst,
                 const void *restrict src, size_t n) {
    unsigned char *d = dst;
    const unsigned char *s = src;
    for (size_t i = 0; i < n; ++i)
        d[i] = s[i];
    return dst;
}
```

Character pointers let C inspect object representations one byte at a time. A zero byte has no special meaning here. After iteration i, the first i + 1 destination bytes match the source. The loop uses constant temporary storage.

Try copying `41 00 42` into the middle of `EE EE EE EE EE`. Expect `EE 41 00 42 EE`. Test lengths zero, one and the full source size. Keep the sentinel bytes to catch an off-by-one write.

## Interview question

Can you speed this up by casting both pointers to uint32_t pointers?

<details>
<summary>Show answer</summary>

Arbitrary inputs may violate alignment and effective-type rules. A word-copy implementation must also handle trailing bytes without reading past the source. Benchmark the platform library first.

</details>

**Related** · [Pointer arithmetic](/c-and-cpp/pointer-arithmetic/) · [Implement memmove in C](/labs/write-memmove/) · [Topic map](/#mind-map)
