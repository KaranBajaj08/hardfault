---
title: "Interrupt race"
description: "If an interrupt updates a sample between two reads, a task can pair an old sensor ID with a new reading."
---

If an interrupt updates a sample between two reads, a task can pair an old sensor ID with a new reading.

## How a sensor reading gets the wrong ID

A task copies two fields from the most recent sample. The ISR replaces the pair between those loads.

| Step | Task | ISR | Shared pair |
| --- | --- | --- | --- |
| 1 | Reads ID 2 | | (2, 19) |
| 2 | | Publishes next sample | (7, 83) |
| 3 | Reads value 83 | | (7, 83) |

The task reports (2, 83), a pair the hardware never produced. Even indivisible field loads would allow this sequence.

```c
// Platform-specific critical section, one core and one ISR writer
irq_state_t saved = irq_save_and_disable();
Sample local = latest;
irq_restore(saved);
process(local);
```

The helpers must exclude the writer and provide the compiler ordering your platform requires. Restore the previous mask so nested callers retain their protection. Do the expensive processing after leaving the critical section.

## Interview question

What changes if a DMA controller writes the sample?

<details>
<summary>Show answer</summary>

CPU interrupt masking cannot stop DMA. Hand completed buffers to the CPU, synchronize caches as needed, and prevent reuse until processing finishes.

</details>

**Related** · [Ring buffers](/concurrency/ring/) · [Topic map](/#mind-map)
