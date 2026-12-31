---
title: "Interrupts"
description: "An interrupt lets a device request CPU attention without waiting for software to poll it."
---

An **interrupt** is a request for the processor to handle an event. An interrupt service routine, or **ISR**, is the function that runs in response. Common sources include a pin changing level, a timer expiring and a serial port receiving data.

With **polling**, software repeatedly reads a status bit. With interrupts, the CPU can perform other work or sleep between events. Entering and leaving a handler costs time, so very frequent events are often grouped together.

## Interrupt states

- **Enabled** means the source is allowed to request service at that layer. The device and interrupt controller often have separate enables.
- **Pending** means the controller has recorded a request that has yet to be serviced.
- **Active** means the processor has entered the handler and has yet to complete it.

An interrupt can become pending again while active. A mask can delay service. **Interrupt latency** is the time from a request to the start of its handler. For a receive buffer, the time until the first byte is removed also matters.

## UART receive interrupt

A UART (serial port) finishes receiving a byte and places it in a first-in, first-out buffer (FIFO). Once the configured threshold is reached, the peripheral asserts a request. The interrupt controller records it as pending. If enabled, unmasked and high enough in priority, the CPU enters the handler.

1. Read status and identify the active source. Several sources may share a vector.
2. Service it using the sequence specified for that device. Reading data may remove the receive condition.
3. Pass the bytes to a buffer, record any loss and wake a consumer.
4. Return so the interrupted code or a newly scheduled task can run.

With a 16-byte FIFO and a threshold of 12, four empty slots remain. At 1 Mbaud with 8N1, each byte takes 10 µs. After 40 µs of continuous traffic the FIFO can already be full. Budget masking, higher-priority handlers and time to the first read.

## Practice

Why does the handler immediately run again?

<details>
<summary>Show answer</summary>

A level-sensitive request can remain asserted while the FIFO exceeds its threshold. Clearing only the controller’s pending bit leaves the peripheral asking for service.

</details>

**Related** · [Interrupt service routines](/cortex-m/write-isr/) · [Topic map](/#mind-map)
