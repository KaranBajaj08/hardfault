---
title: "Ring buffers"
description: "A ring buffer keeps read and write positions in a fixed array and wraps each position at the end."
---

A ring buffer keeps read and write positions in a fixed array and wraps each position at the end.

## Distinguish full from empty

Use four slots, with `head` pointing to the next write and `tail` to the next read. Reserve one slot. Equal indices mean empty. If advancing head would land on tail, the ring is full.

```c
#include <stdbool.h>
struct Ring { unsigned head, tail; unsigned char data[4]; };

bool push(struct Ring *r, unsigned char b) {
    unsigned next = (r->head + 1u) % 4u;
    if (next == r->tail) return false;
    r->data[r->head] = b;
    r->head = next;
    return true;
}

bool pop(struct Ring *r, unsigned char *b) {
    if (r->tail == r->head) return false;
    *b = r->data[r->tail];
    r->tail = (r->tail + 1u) % 4u;
    return true;
}
```

Start with a zero-initialized ring. Push A, B, C. The next push fails. Pop A and push D into slot 3. Head wraps to 0 and tail is 1. Reads return B, C, D. Use this version in one execution context or under a lock.

## Interview question

How much storage covers a 50 ms pause at 1 Mbaud, 8N1?

<details>
<summary>Show answer</summary>

Ten bits per byte gives 100,000 bytes per second. Allow 5,000 arriving bytes plus the spare slot, preexisting backlog and margin. An 8,192-slot ring works for an initially empty buffer.

</details>

**Related** · [Lock-free SPSC ring buffer](/concurrency/spsc/) · [Topic map](/#mind-map)
