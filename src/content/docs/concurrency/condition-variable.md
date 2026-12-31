---
title: "Condition variables"
description: "A thread waits on a condition variable and rechecks the shared condition under the mutex after waking."
---

A **condition variable** lets a thread sleep until another thread signals that shared state may have changed. The condition itself is an expression in your code, often called the **predicate**. For a queue, that expression might be `count > 0`.

## Shared state and the mutex

Three pieces work together.

- The **shared state** records what happened, such as the current item count.
- The **mutex** protects the state while threads inspect or change it.
- The **condition variable** lets threads wait without repeatedly checking the state.

A consumer that held the mutex while sleeping would prevent the producer from adding an item. Unlocking first and then going to sleep by hand creates a gap where a notification can be missed. A condition wait combines releasing the lock and beginning the wait into one coordinated operation.

## Signal and broadcast

A signal wakes at least one current waiter if any are waiting. A broadcast wakes all current waiters. Each still has to acquire the mutex and recheck its own predicate. No notification is saved for a future waiter.

## POSIX condition waits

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

## Practice

How do you stop all workers when the queue closes?

<details>
<summary>Show answer</summary>

Set a closed flag under the mutex and broadcast. Wait while empty and still open. Exit when closed and empty, allowing queued work to drain first.

</details>

**Related** · [Mutexes](/concurrency/mutex/) · [MPMC ring buffer](/concurrency/mpmc/) · [Topic map](/#mind-map)
