---
title: "memcpy in C"
description: "Copy a fixed number of bytes between non-overlapping ranges. Test the byte count and the boundaries."
---

`memcpy` copies a specified number of bytes from a source region to a destination region. It is commonly used to copy an array, a packet or part of an image. The source and destination ranges must be valid and must not overlap.

```c
#include <string.h>
unsigned char src[] = {0x41, 0x00, 0x42};
unsigned char dst[3];
memcpy(dst, src, sizeof src);
```

All three bytes are copied, including the zero in the middle. The function does not look for a string terminator or append one.

## Function parameters

| Parameter | Meaning |
| --- | --- |
| `void *dst` | Starting address of writable storage |
| `const void *src` | Starting address of readable storage |
| `size_t n` | Number of bytes to copy |

The caller supplies the size. For an array of five 16-bit readings on an eight-bit-byte target, the full copy takes ten bytes. Inside a function that receives a pointer, `sizeof` on that pointer gives the pointer size. Pass the byte count explicitly.

The implementation uses character pointers because standard C cannot increment a `void *` by a defined element size.

## Byte copy in C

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

## Practice

Can you speed this up by casting both pointers to uint32_t pointers?

<details>
<summary>Show answer</summary>

Arbitrary inputs may violate alignment and effective-type rules. A word-copy implementation must also handle trailing bytes without reading past the source. Benchmark the platform library first.

</details>

**Related** · [Pointer arithmetic](/c-and-cpp/pointer-arithmetic/) · [memmove in C](/labs/write-memmove/) · [Topic map](/#mind-map)
