---
title: "Strings in C"
description: "A C string is a sequence of characters terminated by a zero byte."
---

A C string is a sequence of characters terminated by a zero byte.

## A UART returns three bytes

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

## Interview question

What does sizeof return for char s[] = "OK"?

<details>
<summary>Show answer</summary>

Three bytes, including the terminator. strlen(s) returns two. Inside a function declared with a char s[] parameter, sizeof s measures a pointer.

</details>

**Related** · [Implement atoi in C](/labs/write-atoi/) · [Topic map](/#mind-map)
