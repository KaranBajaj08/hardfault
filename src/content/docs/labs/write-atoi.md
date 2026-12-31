---
title: "Implement atoi in C"
description: "Convert decimal text to an integer by handling whitespace, a sign, and digits. A checked version also reports overflow."
---

Convert decimal text to an integer by handling whitespace, a sign, and digits. A checked version also reports overflow.

## Reject overflow before multiplying

For this exercise, parse a decimal prefix into a signed 32-bit integer. Skip leading whitespace, allow one sign and require at least one digit. Leave the output unchanged on failure. This checked interface distinguishes an invalid input from a valid zero.

```c
#include <stdint.h>
#include <stdbool.h>
#include <ctype.h>

bool parse_i32(const char *s, int32_t *out) {
    if (!s || !out) return false;
    while (isspace((unsigned char)*s)) ++s;
    bool neg = *s == '-';
    if (neg || *s == '+') ++s;
    if (*s < '0' || *s > '9') return false;
    uint32_t limit = neg ? 2147483648u : 2147483647u;
    uint32_t value = 0;
    while (*s >= '0' && *s <= '9') {
        unsigned digit = (unsigned)(*s++ - '0');
        if (value > (limit - digit) / 10u) return false;
        value = value * 10u + digit;
    }
    if (neg && value == 2147483648u) *out = INT32_MIN;
    else *out = neg ? -(int32_t)value : (int32_t)value;
    return true;
}
```

The negative limit allows one more unit of magnitude. At `214748364` with final digit 8, the positive check fails while the negative check passes. The special case avoids negating the minimum signed value.

Test `" -42ms"` (−42), `"+"` (failure), `"0"` (success), both limits and one beyond each. The input must be null-terminated.

## Interview question

How would you reject trailing junk in a configuration file?

<details>
<summary>Show answer</summary>

After the digit loop skip permitted whitespace and require the terminator before writing the result. Alternatively use strtol and check the end pointer, errno and destination range.

</details>

**Related** · [Strings in C](/c-and-cpp/strings/) · [Topic map](/#mind-map)
