---
title: "How to write an ISR"
description: "A timer ISR can acknowledge the interrupt, record the event, and leave longer work to the main loop or a task."
---

A timer ISR can acknowledge the interrupt, record the event, and leave longer work to the main loop or a task.

## Hand a timer event to a worker

Assume a dedicated timer interrupt with a write-one-to-clear compare flag. The worker needs a count of pending events. Create the worker and save its handle before enabling the interrupt. Use an interrupt priority permitted to call FreeRTOS APIs.

```c
// FreeRTOS port with portYIELD_FROM_ISR(woken)
void TIMER_IRQHandler(void) {
    if ((TIMER_STATUS & COMPARE_FLAG) == 0u) return;
    TIMER_STATUS = COMPARE_FLAG;
    BaseType_t woken = pdFALSE;
    vTaskNotifyGiveFromISR(worker_handle, &woken);
    portYIELD_FROM_ISR(woken);
}

void worker(void *arg) {
    (void)arg;
    for (;;) {
        uint32_t n = ulTaskNotifyTake(pdTRUE, portMAX_DELAY);
        process_ticks(n);
    }
}
```

The handler acknowledges the device and increments the task’s notification count. The worker takes the accumulated count and clears it. Three notifications before the worker runs can yield a count of three. Reserve this notification slot for that purpose.

Measure the longest handler path. Keep blocking calls and formatted logging outside it. If every event needs a timestamp, queue capture records instead.

## Interview question

Can the notification count recover every missed timer period?

<details>
<summary>Show answer</summary>

A single hardware flag can combine several periods while interrupts are masked. Use a free-running counter or hardware capture if elapsed periods matter.

</details>

**Related** · [Vector table, exceptions & NVIC](/cortex-m/cortex-exceptions/) · [Interrupts](/hardware/irq/) · [Topic map](/#mind-map)
