---
title: "Condition variables"
description: "A thread waits on a condition variable and rechecks the shared condition under the mutex after waking."
---

A thread waits on a condition variable and rechecks the shared condition under the mutex after waking.

## Wait for an item without losing a wakeup

Two consumers share a queue. The condition they care about is `count > 0`. A condition variable lets a waiting thread release the mutex and sleep atomically with respect to the producer taking the mutex and signaling.

```c
// POSIX threads, queue operations require m
pthread_mutex_lock(&m);
while (count == 0)
    pthread_cond_wait(&available, &m);
item = pop_locked();  // also decrements count
pthread_mutex_unlock(&m);
```

The producer locks the same mutex, appends an item, increments the count, signals and unlocks. If it ran before the consumer, the count already records the item. A signal alone has no stored token.

A woken thread reacquires the mutex before returning from wait. Another consumer may have taken the only item by then. The loop handles that race and spurious wakeups.

## Interview question

How do you stop all workers when the queue closes?

<details>
<summary>Show answer</summary>

Set a closed flag under the mutex and broadcast. Wait while empty and still open. Exit when closed and empty, allowing queued work to drain first.

</details>

**Related** · [Mutexes](/concurrency/mutex/) · [MPMC ring buffer](/concurrency/mpmc/) · [Topic map](/#mind-map)
