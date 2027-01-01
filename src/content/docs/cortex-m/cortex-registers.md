---
title: "Cortex-M programmer’s model"
description: "Cortex-M4 general-purpose registers, the stack pointer, link register, program counter, and status flags."
---

A **register** is a small storage location inside the processor. The **programmer’s model** describes the registers and execution state that software can access. On Cortex-M4, the core registers are 32 bits wide.

## Registers and memory

For a value stored in RAM, a typical update takes three steps. A load copies the value into a register, an arithmetic instruction changes the register and a store writes the result back to memory.

```asm
ldr  r1, [r0]
adds r1, r1, #1
str  r1, [r0]
```

If R0 contains the address of a counter and the counter holds 7, the load puts 7 in R1. The addition makes R1 equal to 8. RAM still holds 7 until the store executes. R0 keeps the address throughout.

## Execution modes

Ordinary application code runs in **Thread mode**. Exception handlers run in **Handler mode**. The processor has two stack pointers, the main stack pointer (MSP) and the process stack pointer (PSP). The active one appears as R13.

## Cortex-M4 registers

The Cortex-M4 runs instructions using a small register set. A function may keep a loop counter in a register while an image stays in SRAM. The compiler can spill live values into the stack frame when it needs more registers.

| Register | Common use |
| --- | --- |
| R0–R3 | Arguments, temporary values and results |
| R4–R11 | Longer-lived values, subject to ABI rules including R9 |
| R12 | Scratch |
| R13 (SP) | Active stack pointer |
| R14 (LR) | Return link or exception-return token |
| R15 (PC) | Instruction flow |
| xPSR | Flags, exception number and execution state |

Thread mode can use MSP or PSP. Handler mode uses MSP. If a thread using PSP is interrupted, its basic exception frame goes onto PSP before the handler runs on MSP.

Hardware stacks R0–R3, R12, LR, PC and xPSR in a basic exception frame. Handler code preserves other registers it must restore under the ABI. Variables already in RAM stay where they are. An RTOS switching tasks saves additional context.

## Practice

How many bytes are in that basic frame?

<details>
<summary>Show answer</summary>

Eight 32-bit words occupy 32 bytes. Allow separately for alignment padding, optional floating-point context and software saves.

</details>

**Related** · [Vector table, exceptions & NVIC](/cortex-m/cortex-exceptions/) · [Topic map](/#mind-map)
