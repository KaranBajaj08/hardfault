---
title: "Vector table, exceptions & NVIC"
description: "The vector table points to handlers, the NVIC manages external interrupts, and the core saves a basic context on exception entry."
---

An **exception** transfers control from the current code to a handler. Cortex-M exceptions include faults, system services and requests from external peripherals. An external interrupt is one kind of exception.

## Vector table

The vector table is an array of words that the processor uses to locate handlers. The first word supplies the initial main stack pointer. Most other entries are handler addresses. The vector table offset register (VTOR) selects the active table on Cortex-M4.

| Entry | Purpose |
| ---: | --- |
| 0 | Initial stack pointer |
| 1 | Reset handler |
| 2 | Non-maskable interrupt |
| 3 | HardFault |
| 15 | SysTick |
| 16 | External interrupt 0 |

## Interrupt priorities

The **Nested Vectored Interrupt Controller** (NVIC) tracks enabled, pending and active external interrupts. Nesting means that a higher-urgency interrupt can interrupt an active handler. The processor retains enough state to return to the interrupted handler afterward. The peripheral’s own interrupt enable and status registers are separate from the NVIC.

## Vector table offsets

The vector table begins with the initial MSP value. Entry 1 contains the reset handler. External interrupts begin at entry 16. With a vector base of `0x08000000`, external IRQ 5 uses entry 21 at offset `21 × 4 = 0x54`.

The word at `0x08000054` holds the handler address with its Thumb state bit set. Use the active VTOR on Cortex-M4, especially when a bootloader relocates the application.

1. A peripheral asserts its request and the NVIC records it as pending.
2. Priority, masks and enable state determine when it can run. Smaller numerical priority values indicate higher urgency.
3. On ordinary entry the core stacks the interrupted context and loads the vector. LR receives an EXC_RETURN value.
4. Returning through that value restores the context or allows another pending exception to run by tail-chaining.

When debugging an unexpected default handler, inspect the active exception number, the corresponding table entry and the symbol chosen by the linker.

## Practice

Can priority 2 preempt priority 5?

<details>
<summary>Show answer</summary>

Only if the implemented priority bits and grouping give it a higher preemption priority and masking allows it. Subpriority alone cannot preempt an active handler.

</details>

**Related** · [Cortex-M programmer’s model](/cortex-m/cortex-registers/) · [Interrupts](/hardware/irq/) · [Interrupt service routines](/cortex-m/write-isr/) · [Topic map](/#mind-map)
