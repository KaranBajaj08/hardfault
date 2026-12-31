---
title: "Interrupt race conditions"
description: "If an interrupt updates a sample between two reads, a task can pair an old sensor ID with a new reading."
---

A **race condition** occurs when correctness depends on the relative timing of operations. An interrupt can introduce one by pausing a task between two instructions that need to act as a unit.

## Read-modify-write operations

Consider a shared byte of pending events. The task clears bit 0 while the ISR sets bit 1. Assume each load and store is individually atomic.

| Step | Operation | Shared byte |
| --- | --- | --- |
| 1 | Task reads `01` | `01` |
| 2 | ISR sets bit 1 and returns | `11` |
| 3 | Task clears bit 0 in its saved copy and stores it | `00` |

The expected result was `10`. The task overwrote the new event using a stale value. Marking the byte `volatile` still permits that sequence.

An atomic read-modify-write supported in both contexts can protect a single word. For a group of values, identify exactly which reads and writes must stay together. That determines the boundary of the critical section.

## Inconsistent sensor samples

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

## Practice

What changes if a DMA controller writes the sample?

<details>
<summary>Show answer</summary>

CPU interrupt masking cannot stop DMA. Hand completed buffers to the CPU, synchronize caches as needed, and prevent reuse until processing finishes.

</details>

**Related** · [Ring buffers](/concurrency/ring/) · [Topic map](/#mind-map)
