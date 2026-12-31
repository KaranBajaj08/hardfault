---
title: "2D arrays and matrices"
description: "In a C two-dimensional array, each row is stored contiguously, followed by the next row."
---

In a C two-dimensional array, each row is stored contiguously, followed by the next row.

## Crop a camera frame with padded rows

A monochrome camera delivers four visible bytes per row. DMA starts each row eight bytes after the previous one. That distance is the **stride**. Pixel `(x, y)` lives at byte offset `y * stride + x` in the flat buffer.

| Row | Visible offsets | Padding |
| --- | --- | --- |
| 0 | 0–3 | 4–7 |
| 1 | 8–11 | 12–15 |
| 2 | 16–19 | 20–23 |

For a 2 × 2 crop starting at (1, 1), copy offsets 9 and 10, then 17 and 18. Here `frame` points into one contiguous allocation containing all three rows.

```c
unsigned char crop[2][2];
for (size_t y = 0; y < 2; ++y)
    memcpy(crop[y], frame + (y + 1) * 8 + 1, 2);
```

For variable dimensions, validate the origin first, then check `width <= visible_width - x` and the corresponding height bound. Verify that the last row fits the allocation before forming any pointers.

## Interview question

Can a function taking unsigned char ** accept crop directly?

<details>
<summary>Show answer</summary>

No. The first element of crop is an array of two bytes. The converted pointer has type unsigned char (*)[2]. A double pointer expects a pointer object at each row entry.

</details>

**Related** · [Pointer arithmetic](/c-and-cpp/pointer-arithmetic/) · [Topic map](/#mind-map)
