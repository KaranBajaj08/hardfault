---
title: "Queues"
description: "A queue passes data between tasks. A task can block while waiting for an item or for space."
---

A **queue** holds items until another part of the program can process them. In a first-in, first-out (FIFO) queue, the oldest item leaves first. The sender is the **producer** and the receiver is the **consumer**.

## Send and receive

Consider a queue that holds three integers. The leftmost value is the next one to be received.

| Operation | Contents afterward | Result |
| --- | --- | --- |
| Send 10 | 10 | Success |
| Send 20 | 10, 20 | Success |
| Receive | 20 | Returns 10 |
| Receive | Empty | Returns 20 |

A fixed-size queue has a maximum item count and a size per item. A FreeRTOS queue created with `xQueueCreate(8, sizeof(uint32_t))` can hold eight 32-bit values. Check for a null handle if creation fails.

An empty queue makes a receive wait or fail. A full queue does the same to a send. In task context the timeout determines how long to wait. An ISR must use an appropriate nonblocking interrupt-safe API.

## Queue capacity

A sensor produces one sample every 2 ms. A writer sometimes pauses for 15 ms. Up to eight arrivals fit inside that pause. If three items were already waiting, plan for at least eleven entries under these assumptions.

```c
// FreeRTOS task context, q created with sizeof(Sample)
Sample s = read_sensor();
if (xQueueSend(q, &s, 0) != pdPASS) {
    record_drop();
}
```

A zero timeout makes the full-queue policy explicit. FreeRTOS copies the configured number of bytes into the queue. A sample containing a pointer still refers to the original payload. Agree on who releases that storage and what happens when sending fails.

A writer draining one item per millisecond gains only one slot every two milliseconds while sampling continues. Recovering eight slots takes roughly 16 ms. Repeated stalls closer together can exhaust a queue sized for one pause.

## Practice

Can two consumers both receive every sample from this queue?

<details>
<summary>Show answer</summary>

Each successful receive removes one item. Use separate deliveries for each subscriber if both need every sample.

</details>

**Related** · [Publish/subscribe](/concurrency/pubsub/) · [Topic map](/#mind-map)
