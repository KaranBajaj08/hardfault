---
title: "Publish/subscribe"
description: "A publisher sends an event without needing to know which subscribers receive it."
---

**Publish/subscribe** is a communication pattern in which a publisher sends a message on a named channel, often called a **topic**. A subscriber registers interest in that topic. A dispatcher or messaging system delivers the message according to the subscription rules.

## Message delivery

Suppose a temperature sensor publishes 24 °C. A display needs the current value and a logger needs a history. Both subscribe to temperature. A humidity subscriber receives nothing from that publication.

| Delivery model | Result with two receivers |
| --- | --- |
| Single work queue | One receiver takes the reading |
| Publish/subscribe | Both subscribers can receive the reading |

A synchronous dispatcher calls subscribers before returning to the publisher. A slow callback delays the publisher. An asynchronous dispatcher queues work for later, which needs storage and a policy for full queues.

For a small reading, copying the value into each subscriber’s queue gives each one an independent lifetime. For a large image, sharing one underlying allocation can save substantial RAM.

## Shared frame buffers

A camera publishes frame 42 to a preview task and a recorder. With one shared work queue, whichever task dequeues first gets the frame. To deliver both copies, use a queue per subscriber or a shared log with independent cursors.

For large frames, distribute handles into a buffer pool. Keep a publisher reference while dispatching.

1. Acquire a reference before enqueueing a handle to each subscriber.
2. Undo that reference immediately if the enqueue fails.
3. Release the publisher reference after dispatch.
4. Each consumer releases its reference after its last access. Return the buffer to the pool when the synchronized count reaches zero.

Keep the frame immutable while shared. A preview can discard stale frames and release their references. A recorder may require backpressure or an explicit gap record. A slow subscriber can otherwise pin every buffer.

## Practice

What should happen on unsubscribe?

<details>
<summary>Show answer</summary>

Stop new deliveries under the subscription lock, account for in-flight publishers, drain queued handles and release their references before destroying the queue.

</details>

**Related** · [Queues](/concurrency/queues/) · [Topic map](/#mind-map)
