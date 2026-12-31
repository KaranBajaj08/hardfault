---
title: "Structs"
description: "A struct groups fields in one object. The compiler may add padding between fields or at the end."
---

A struct groups fields in one object. The compiler may add padding between fields or at the end.

## Why does a seven-byte record take twelve bytes?

Consider a target where the three integer types below require alignment of one, four and two bytes respectively. A typical ABI lays out the fields in declaration order.

```c
#include <stdint.h>
#include <stddef.h>
struct Sample {
    uint8_t channel;
    uint32_t timestamp;
    uint16_t value;
};
```

| Bytes | Contents |
| --- | --- |
| 0 | Channel |
| 1–3 | Padding before timestamp |
| 4–7 | Timestamp |
| 8–9 | Value |
| 10–11 | Padding before the next sample |

Use `offsetof(struct Sample, timestamp)` and `sizeof(struct Sample)` to check your build. Putting the widest field first can reduce this example to eight bytes. Changing the layout breaks any interface that expects the old offsets.

For a wire format, encode each field explicitly in the agreed byte order. Packing alone leaves byte order unresolved and can introduce unaligned accesses.

## Interview question

Why can memcmp disagree with a field-by-field comparison?

<details>
<summary>Show answer</summary>

Two samples with identical field values can have different padding bytes. Compare the fields or compare canonical serialized records.

</details>

**Related** · [Memory Addressing & Alignment](/c-and-cpp/memory-addressing/) · [Topic map](/#mind-map)
