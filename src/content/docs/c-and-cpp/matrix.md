---
title: "2D arrays and matrices"
description: "In a C two-dimensional array, each row is stored contiguously, followed by the next row."
---

A **two-dimensional array** in C is an array of rows. Each row is itself an array with a fixed number of elements. The first index selects the row and the second selects the column. Both start at zero.

```c
int a[2][3] = {
    {10, 11, 12},
    {20, 21, 22}
};
```

The expression `a[1][2]` selects 22. The expression `a[1]` selects the entire second row.

## Row-major layout

C stores all three elements of row 0 before row 1. If an `int` occupies four bytes, each row occupies 12 bytes. Element `a[1][2]` starts 12 + 8 = 20 bytes from the beginning.

| Expression | Meaning | Advancement on adding 1 |
| --- | --- | --- |
| `a` in pointer arithmetic | Pointer to a row | 12 bytes |
| `a[0]` in pointer arithmetic | Pointer to an integer | 4 bytes |

A function parameter such as `int a[][3]` supplies the row width the compiler needs for indexing. Image buffers often provide the row width in bytes separately.

## Image stride and cropping

A monochrome camera delivers four visible bytes per row. The camera’s direct memory access (DMA) engine writes each row starting eight bytes after the previous one. That distance is the **stride**. Pixel `(x, y)` lives at byte offset `y * stride + x` in the flat buffer.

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

## Practice

Can a function taking `unsigned char **` accept `crop` directly?

<details>
<summary>Show answer</summary>

No. The first element of crop is an array of two bytes. The converted pointer has type unsigned char (*)[2]. A double pointer expects a pointer object at each row entry.

</details>

**Related** · [Pointer arithmetic](/c-and-cpp/pointer-arithmetic/) · [Topic map](/#mind-map)
