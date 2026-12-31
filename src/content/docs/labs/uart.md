---
title: "UART packet parser"
description: "A UART parser keeps its state across reads so it can assemble and validate a packet received in pieces."
---

A UART parser keeps its state across reads so it can assemble and validate a packet received in pieces.

## Parse packets that cross read boundaries

Use a toy frame with sync byte `A5`, a length from 1 to 16, that many payload bytes and an XOR of length and payload. The byte sequence `A5 02 10 20 32` is valid because `02 ^ 10 ^ 20` is `32` in hex.

```c
#include <stdint.h>
#include <stdbool.h>
typedef struct {
    enum { SYNC, LENGTH, BODY, CHECK } state;
    uint8_t n, used, sum, data[16];
} Parser;

bool feed(Parser *p, uint8_t b) {
    switch (p->state) {
    case SYNC:
        if (b == 0xA5) p->state = LENGTH;
        break;
    case LENGTH:
        if (!b || b > sizeof p->data) {
            p->state = b == 0xA5 ? LENGTH : SYNC;
            break;
        }
        p->sum = p->n = b;
        p->used = 0;
        p->state = BODY;
        break;
    case BODY:
        p->data[p->used++] = b;
        p->sum ^= b;
        if (p->used == p->n) p->state = CHECK;
        break;
    case CHECK:
        p->state = SYNC;
        if (b == p->sum) return true;
        if (b == 0xA5) p->state = LENGTH;
        break;
    }
    return false;
}
```

Start with `Parser p = {0};` and feed every received byte. Consume or copy `p.data` immediately on success. A read ending after `10` leaves the parser in BODY with one byte collected. The next read can finish this packet and begin another.

Test a zero length, length 17, a bad checksum and `A5` inside a valid payload. Reset to SYNC on a documented inter-byte timeout or reported loss. An undetected dropped byte can consume part of the next frame. XOR also misses some multi-byte errors.

## Interview question

Why avoid searching for sync in every state?

<details>
<summary>Show answer</summary>

A payload may legitimately contain A5. Restarting on it would discard a valid packet. For stronger resynchronization consider escaping a reserved delimiter.

</details>

**Related** · [Registers & peripherals](/hardware/regs/) · [Ring buffers](/concurrency/ring/) · [UART](/protocols/uart-protocol/) · [Topic map](/#mind-map)
