---
title: "atoi in C"
description: "Convert decimal text to an integer by handling whitespace, a sign, and digits. A checked version also reports overflow."
---

`atoi` converts the initial decimal part of a C string to an `int`. The characters in `"42"` are stored as two character codes. The integer 42 is a single numeric value that can be used in arithmetic.

## Decimal digits

C guarantees that the digit characters are consecutive. After checking that `c` is between `'0'` and `'9'`, subtracting `'0'` gives its numeric value. Each new digit shifts the previous value one decimal place to the left.

| Input digit | Calculation | Value |
| --- | --- | ---: |
| `'3'` | 0 × 10 + 3 | 3 |
| `'0'` | 3 × 10 + 0 | 30 |
| `'7'` | 30 × 10 + 7 | 307 |

## Input validation

The standard function skips leading whitespace, accepts an optional sign and stops at the first non-digit. Both `"0"` and `"abc"` produce zero. If the result cannot be represented as an `int`, the behavior is undefined.

A checked parser can return a separate success flag and store the numeric result through an output pointer. Checking the limit before each multiplication avoids overflowing during the check itself.

## Checked conversion in C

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

## Practice

How would you reject trailing junk in a configuration file?

<details>
<summary>Show answer</summary>

After the digit loop skip permitted whitespace and require the terminator before writing the result. Alternatively use strtol and check the end pointer, errno and destination range.

</details>

**Related** · [Strings in C](/c-and-cpp/strings/) · [Topic map](/#mind-map)
