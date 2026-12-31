---
title: "MPMC ring buffer"
description: "With more than one producer or consumer, threads need coordination when claiming the same slot."
---

**MPMC** means multiple producers, multiple consumers. Several tasks can insert items into one queue and several workers can remove them. Each successful receive transfers one item to one worker.

## Shared indices

In a simple ring, a producer reads head, writes a slot and advances head. Two producers may read the same head before either advances it. Both would write the same slot. Two consumers can similarly remove the same item.

A basic design protects the queue with a single mutex. The protected state includes the array, the read and write positions and the number of occupied slots.

| State | Producer action | Consumer action |
| --- | --- | --- |
| Empty | Add an item | Wait for data |
| Partly full | Add an item | Remove an item |
| Full | Wait for space | Remove an item |

A waiting task must release the mutex so another task can change the queue. Condition variables provide that operation. A nonblocking version can report full or empty immediately instead.

## Slot reservation and publication

Producer A reserves slot 0 and pauses. B reserves slot 1, writes it and advances a shared published position to 2. A consumer sees two available items even though slot 0 is incomplete. Making the reservation counter atomic alone leaves this hole.

A straightforward multiple-producer, multiple-consumer queue uses one mutex and two condition variables. The count allows all N slots to be used.

```text
put(value)                      get()
  lock(m)                         lock(m)
  while count == N                while count == 0
    wait(space, m)                  wait(items, m)
  data[head] = value              value = data[tail]
  head = (head + 1) % N           tail = (tail + 1) % N
  count += 1                      count -= 1
  signal(items)                   signal(space)
  unlock(m)                       unlock(m)
                                  return value
```

The lock keeps the payload write and count change together. Waiting releases the mutex and reacquires it before returning. Keep processing outside the lock. For an interrupt producer use an ISR-safe queue instead.

## Practice

How would you test for duplicate delivery?

<details>
<summary>Show answer</summary>

Tag each item with producer ID and a sequence number. Run with a tiny queue through many wraps. Check every accepted pair appears exactly once, recording dequeue order under the lock.

</details>

**Related** · [Condition variables](/concurrency/condition-variable/) · [Topic map](/#mind-map)
