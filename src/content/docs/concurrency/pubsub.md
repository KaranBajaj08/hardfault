---
title: "Publish/subscribe"
description: "A publisher sends an event without needing to know which subscribers receive it."
---

A publisher sends an event without needing to know which subscribers receive it.

## Deliver one frame to two readers

A camera publishes frame 42 to a preview task and a recorder. With one shared work queue, whichever task dequeues first gets the frame. To deliver both copies, use a queue per subscriber or a shared log with independent cursors.

For large frames, distribute handles into a buffer pool. Keep a publisher reference while dispatching.

1. Acquire a reference before enqueueing a handle to each subscriber.
2. Undo that reference immediately if the enqueue fails.
3. Release the publisher reference after dispatch.
4. Each consumer releases its reference after its last access. Return the buffer to the pool when the synchronized count reaches zero.

Keep the frame immutable while shared. A preview can discard stale frames and release their references. A recorder may require backpressure or an explicit gap record. A slow subscriber can otherwise pin every buffer.

## Interview question

What should happen on unsubscribe?

<details>
<summary>Show answer</summary>

Stop new deliveries under the subscription lock, account for in-flight publishers, drain queued handles and release their references before destroying the queue.

</details>

**Related** · [Queues](/concurrency/queues/) · [Topic map](/#mind-map)
