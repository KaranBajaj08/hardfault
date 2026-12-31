---
title: "Reading Thumb assembly"
description: "Read register moves, memory loads and stores, and arithmetic in Cortex-M disassembly."
---

Read register moves, memory loads and stores, and arithmetic in Cortex-M disassembly.

## Translate a load, add and store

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

## Interview question

Is the increment atomic if the word is aligned?

<details>
<summary>Show answer</summary>

An interrupt can update the word between LDR and STR. The final store can overwrite that change even if each individual access is indivisible.

</details>

**Related** · [Cortex-M programmer’s model](/cortex-m/cortex-registers/) · [Interrupt race](/concurrency/race/) · [Topic map](/#mind-map)
