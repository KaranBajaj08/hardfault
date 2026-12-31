---
title: "Strings in C"
description: "A C string is a sequence of characters terminated by a zero byte."
---

A **string** in C is a sequence of characters ending with a zero byte, written as `'\0'`. A character array provides the storage. It holds a valid string only if it contains a terminator within its bounds.

```c
char name[5] = "OK";
```

| Index | 0 | 1 | 2 | 3 | 4 |
| --- | --- | --- | --- | --- | --- |
| Value | `'O'` | `'K'` | `'\0'` | `'\0'` | `'\0'` |

The compiler includes a terminator after K. The remaining elements are zero-initialized. The character `'0'` is different. Its ASCII value is 48.

## Length and capacity

- `sizeof name` is 5 bytes, the capacity of this array.
- `strlen(name)` is 2. It counts characters up to the first zero byte.
- The longest string that fits here has four single-byte characters.

Changing `name[1]` to `'\0'` shortens the string to one character without changing the array size. A writable array like `name` owns its bytes. A pointer such as `const char *p = "OK"` points to a string literal, which must never be modified.

## Text from a UART

A receive function writes `O`, `K` and a newline into a buffer. It reports a length of three. Calling `strlen` now makes it search beyond the newline for a zero byte. If it runs off the object, the behavior is undefined.

Reserve a byte for the terminator when converting a counted message into text.

```c
#include <stdbool.h>
#include <stddef.h>
#include <string.h>

bool as_text(char *dst, size_t capacity,
             const char *src, size_t n) {
    if (n >= capacity) return false;
    memmove(dst, src, n);
    dst[n] = '\0';
    return true;
}
```

Assume valid buffers and at least `n` readable source bytes. With four bytes of storage, the result is `4F 4B 0A 00` in hex. The newline still belongs to the string. With three bytes the function fails before modifying the destination.

For binary protocols keep the length alongside the data. A zero in the payload would make a string function stop early.

## Practice

What does `sizeof` return for `char s[] = "OK"`?

<details>
<summary>Show answer</summary>

Three bytes, including the terminator. `strlen(s)` returns two. Inside a function declared with a `char s[]` parameter, `sizeof s` measures a pointer.

</details>

**Related** · [atoi in C](/labs/write-atoi/) · [Topic map](/#mind-map)
