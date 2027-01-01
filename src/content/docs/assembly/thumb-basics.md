---
title: "Thumb assembly"
description: "Read register moves, memory loads and stores, and arithmetic in Cortex-M disassembly."
---

**Assembly language** represents machine instructions with short names called **mnemonics**. Cortex-M processors execute Thumb instructions. Depending on the instruction and core, an instruction can occupy two or four bytes. A disassembler translates the machine code back into readable instructions.

## Instruction syntax

In `adds r2, r0, #4`, the mnemonic is `adds`. The destination is R2. The inputs are R0 and the constant 4. If R0 holds 10, the result in R2 is 14. The S suffix indicates that condition flags are updated.

| Operand | Meaning |
| --- | --- |
| `r0` | Value held in register R0 |
| `#4` | Constant encoded in the instruction |
| `[r0]` | Memory at the address held in R0 |
| `[r0, #4]` | Memory four bytes beyond that address |

## Data movement

`mov r1, r0` copies the contents of R0 into R1. `ldr r1, [r0]` treats those contents as an address and reads memory. This distinction is the assembly equivalent of copying a pointer versus dereferencing it in C.

## Load and store instructions

Assume R0 contains `0x20000000` and the 32-bit word at `0x20000004` holds 9. In this Cortex-M example, brackets mean a memory access and a hash marks an immediate operand.

```asm
ldr  r1, [r0, #4]
adds r1, r1, #1
str  r1, [r0, #4]
bx   lr
```

| Instruction | Effect |
| --- | --- |
| LDR | R1 receives 9 from base plus four bytes |
| ADDS | R1 becomes 10 and condition flags update |
| STR | Memory at the same address becomes 10 |
| BX LR | Returns to the caller in an ordinary function |

For a pointer to 32-bit unsigned words the update resembles `p[1] += 1`. R0 stays unchanged. LDRB reads one byte and zero-extends it. LDRSB sign-extends a byte, so loading `0xFF` gives `0xFFFFFFFF`.

## Practice

Is the increment atomic if the word is aligned?

<details>
<summary>Show answer</summary>

An interrupt can update the word between LDR and STR. The final store can overwrite that change even if each individual access is indivisible.

</details>

**Related** · [Cortex-M programmer’s model](/cortex-m/cortex-registers/) · [Interrupt race conditions](/concurrency/race/) · [Topic map](/#mind-map)
