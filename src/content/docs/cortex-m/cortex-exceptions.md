---
title: "Vector table, exceptions & NVIC"
description: "The vector table points to handlers, the NVIC manages external interrupts, and the core saves a basic context on exception entry."
---

The vector table points to handlers, the NVIC manages external interrupts, and the core saves a basic context on exception entry.

## Find the handler for external IRQ 5

The vector table begins with the initial MSP value. Entry 1 contains the reset handler. External interrupts begin at entry 16. With a vector base of `0x08000000`, external IRQ 5 uses entry 21 at offset `21 × 4 = 0x54`.

The word at `0x08000054` holds the handler address with its Thumb state bit set. Use the active VTOR on Cortex-M4, especially when a bootloader relocates the application.

1. A peripheral asserts its request and the NVIC records it as pending.
2. Priority, masks and enable state determine when it can run. Smaller numerical priority values indicate higher urgency.
3. On ordinary entry the core stacks the interrupted context and loads the vector. LR receives an EXC_RETURN value.
4. Returning through that value restores the context or allows another pending exception to run by tail-chaining.

When debugging an unexpected default handler, inspect the active exception number, the corresponding table entry and the symbol chosen by the linker.

## Interview question

Can priority 2 preempt priority 5?

<details>
<summary>Show answer</summary>

Only if the implemented priority bits and grouping give it a higher preemption priority and masking allows it. Subpriority alone cannot preempt an active handler.

</details>

**Related** · [Cortex-M programmer’s model](/cortex-m/cortex-registers/) · [Interrupts](/hardware/irq/) · [How to write an ISR](/cortex-m/write-isr/) · [Topic map](/#mind-map)
