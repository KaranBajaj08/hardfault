---
title: "Structs"
description: "A struct groups fields in one object. The compiler may add padding between fields or at the end."
---

A **structure** groups related values under one name. Each named value is a **member** and has its own type. A sensor reading might contain a channel number and a measured voltage.

```c
struct Reading {
    unsigned channel;
    int millivolts;
};

struct Reading r = { .channel = 2, .millivolts = 3300 };
struct Reading *p = &r;
```

## Member access

Use `r.channel` for a structure object and `p->channel` for a pointer to one. The expression `p->channel` means `(*p).channel`. Writing `p->millivolts = 3290` changes the same object you read through `r`.

Assigning `struct Reading copy = r` creates a separate object. Changing `copy.channel` leaves `r.channel` alone. If a member is a pointer, assignment copies the address. Both structures can still refer to the same data.

## Memory layout

Members appear in declaration order. Each type can require a starting address divisible by a particular number of bytes. The compiler inserts unused bytes, called **padding**, to meet those alignment requirements.

## Alignment and padding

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

## Practice

Why can memcmp disagree with a field-by-field comparison?

<details>
<summary>Show answer</summary>

Two samples with identical field values can have different padding bytes. Compare the fields or compare canonical serialized records.

</details>

**Related** · [Memory Addressing & Alignment](/c-and-cpp/memory-addressing/) · [Topic map](/#mind-map)
