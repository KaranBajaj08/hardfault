---
title: "Interrupts"
description: "An interrupt lets a device request CPU attention without waiting for software to poll it."
---

An interrupt lets a device request CPU attention without waiting for software to poll it.

## Trace a receive interrupt from pin to task

A UART finishes a byte and places it in its receive FIFO. Once the configured threshold is reached, the peripheral asserts a request. The interrupt controller records it as pending. If enabled, unmasked and high enough in priority, the CPU enters the handler.

1. Read status and identify the active source. Several sources may share a vector.
2. Service it using the sequence specified for that device. Reading data may remove the receive condition.
3. Pass the bytes to a buffer, record any loss and wake a consumer.
4. Return so the interrupted code or a newly scheduled task can run.

With a 16-byte FIFO and a threshold of 12, four empty slots remain. At 1 Mbaud with 8N1, each byte takes 10 µs. After 40 µs of continuous traffic the FIFO can already be full. Budget masking, higher-priority handlers and time to the first read.

## Interview question

Why does the handler immediately run again?

<details>
<summary>Show answer</summary>

A level-sensitive request can remain asserted while the FIFO exceeds its threshold. Clearing only the controller’s pending bit leaves the peripheral asking for service.

</details>

**Related** · [How to write an ISR](/cortex-m/write-isr/) · [Topic map](/#mind-map)
