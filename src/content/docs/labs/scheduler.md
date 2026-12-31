---
title: "Cooperative scheduler"
description: "A cooperative scheduler picks a ready task after the current task returns or yields."
---

A cooperative scheduler picks a ready task after the current task returns or yields.

## Run one ready task per step

Use a fixed task table. A callback performs one bounded unit of work and returns its requested delay in ticks. A zero delay keeps it eligible. Rotate the first candidate after each dispatch so an always-ready task cannot monopolize the loop.

```c
#include <stddef.h>
#include <stdint.h>
#include <stdbool.h>
typedef uint32_t (*Step)(void);
typedef struct { Step step; uint32_t last, delay; } Task;

bool dispatch(Task *tasks, size_t n, size_t *cursor,
              uint32_t now) {
    for (size_t i = 0; i < n; ++i) {
        size_t k = *cursor;
        *cursor = (k + 1) % n;
        Task *t = &tasks[k];
        if (!t->step || (uint32_t)(now - t->last) < t->delay)
            continue;
        t->last = now;
        t->delay = t->step();
        return true;
    }
    return false;
}
```

Initialize the cursor and timing fields to zero. Keep the table size fixed and call dispatch repeatedly with a fresh tick. Delays run from dispatch time. Unsigned subtraction handles a crossing of zero provided the elapsed time fits in the counter and the scheduler checks before it wraps again.

For A returning 5 and B returning 0, calls at ticks 0, 0, 1 and 5 run A, B, B and A. If no task runs, the idle path can sleep until the next deadline or event with a platform-safe wakeup sequence.

## Interview question

What if B busy-waits for 100 ms?

<details>
<summary>Show answer</summary>

A cannot run during that wait. Split B into start and completion states and return while hardware works. Preemption would require saving and restoring execution contexts.

</details>

**Related** · [FreeRTOS tasks & scheduling](/concurrency/tasks/) · [Topic map](/#mind-map)
