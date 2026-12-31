---
title: "Queues"
description: "A queue passes data between tasks. A task can block while waiting for an item or for space."
---

A queue passes data between tasks. A task can block while waiting for an item or for space.

## Size a queue for a burst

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

## Interview question

Can two consumers both receive every sample from this queue?

<details>
<summary>Show answer</summary>

Each successful receive removes one item. Use separate deliveries for each subscriber if both need every sample.

</details>

**Related** · [Publish/subscribe](/concurrency/pubsub/) · [Topic map](/#mind-map)
