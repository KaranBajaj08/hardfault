---
title: "Ring buffers"
description: "A ring buffer keeps read and write positions in a fixed array and wraps each position at the end."
---

A **ring buffer** is a fixed array used as a queue. Once an index reaches the end of the array, it returns to zero. A producer can reuse space released by the consumer without shifting the remaining elements.

## Read and write positions

In this implementation **head** marks the next slot to write and **tail** marks the next slot to read. Other implementations sometimes swap the names, so define them before writing the code.

| Operation | Head | Tail | Readable sequence |
| --- | ---: | ---: | --- |
| Empty | 0 | 0 | — |
| Write A and B | 2 | 0 | A, B |
| Read A | 2 | 1 | B |
| Write C and D | 0 | 1 | B, C, D |

For four slots, advancing from index 3 gives `(3 + 1) % 4 = 0`. Reading A only advances tail. Its old bytes can remain in memory until the producer reuses that slot.

## Buffer capacity

If both indices return to the same position after filling every slot, that state looks identical to empty. Common solutions include tracking the count or reserving one unused slot.

## Circular indexing in C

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

## Practice

How much storage covers a 50 ms pause at 1 Mbaud, 8N1?

<details>
<summary>Show answer</summary>

Ten bits per byte gives 100,000 bytes per second. Allow 5,000 arriving bytes plus the spare slot, preexisting backlog and margin. An 8,192-slot ring works for an initially empty buffer.

</details>

**Related** · [Lock-free SPSC ring buffer](/concurrency/spsc/) · [Topic map](/#mind-map)
