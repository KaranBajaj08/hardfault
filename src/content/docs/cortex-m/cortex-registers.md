---
title: "Cortex-M programmer’s model"
description: "Cortex-M4 general-purpose registers, the stack pointer, link register, program counter, and status flags."
---

Cortex-M4 general-purpose registers, the stack pointer, link register, program counter, and status flags.

## Where does the rest of the program state live?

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

## Interview question

How many bytes are in that basic frame?

<details>
<summary>Show answer</summary>

Eight 32-bit words occupy 32 bytes. Allow separately for alignment padding, optional floating-point context and software saves.

</details>

**Related** · [Vector table, exceptions & NVIC](/cortex-m/cortex-exceptions/) · [Topic map](/#mind-map)
