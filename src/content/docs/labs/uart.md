---
title: "UART packet parser"
description: "A UART parser keeps its state across reads so it can assemble and validate a packet received in pieces."
---

A **packet parser** turns a stream of bytes into complete messages. UART hardware identifies individual characters. The application protocol defines where a message begins, how long it is and how a receiver checks it.

## Packet format

| Field | Example in hex | Purpose |
| --- | --- | --- |
| Sync | `A5` | Marks a possible start |
| Length | `02` | Number of payload bytes |
| Payload | `10 20` | Data for the application |
| Checksum | `32` | Simple error check |

A read can return half a packet, one packet or several. A parser therefore keeps its progress between reads.

## Parser states

A **state machine** records what the next byte means. In SYNC, ignore bytes until the marker appears. In LENGTH, reject a size that exceeds the destination buffer. In BODY, save each byte and increment a count. In CHECK, compare the received checksum with the calculated value before delivering the message.

The parser needs one state variable, the expected length, the number collected, a running checksum and storage for the payload. Use a separate parser object for each independent stream.

## Packet parser in C

The parser accepts 1 to 16 payload bytes. For the example above, the checksum is `0x02 ^ 0x10 ^ 0x20`, which gives `0x32`.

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

## Practice

Why avoid searching for sync in every state?

<details>
<summary>Show answer</summary>

A payload may legitimately contain A5. Restarting on it would discard a valid packet. For stronger resynchronization consider escaping a reserved delimiter.

</details>

**Related** · [Registers & peripherals](/hardware/regs/) · [Ring buffers](/concurrency/ring/) · [UART](/protocols/uart-protocol/) · [Topic map](/#mind-map)
