---
title: "UART"
description: "UART sends asynchronous serial data with an agreed baud rate and frame format."
---

UART sends asynchronous serial data with an agreed baud rate and frame format.

## Decode one byte on the wire

A typical logic-level UART idles high. A falling start edge tells the receiver when to begin sampling using its own clock. With 8N1, a frame contains one start bit, eight data bits, no parity and one stop bit.

For `0x53` the usual least-significant-bit-first sequence is `1 1 0 0 1 0 1 0`. Add a low start bit and a high stop bit. At 115200 baud each bit lasts about 8.68 µs and a byte takes 86.8 µs.

The maximum continuous payload rate is 11,520 bytes per second before packet overhead. A 100-byte message takes about 8.68 ms. A receiver that cannot drain fast enough needs buffering, flow control or a lower sustained rate.

For garbled output, verify compatible voltage levels, common ground, crossed TX/RX, baud and frame format. A repeated `0x55` gives alternating data bits for measuring timing.

## Interview question

How does a framing error differ from an overrun?

<details>
<summary>Show answer</summary>

A framing error indicates an invalid stop-bit sample. An overrun means new data arrived while receive storage was full. Check timing for the first and service latency for the second.

</details>

**Related** · [UART packet parser](/labs/uart/) · [Topic map](/#mind-map)
