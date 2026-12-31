---
title: "Branches & loops"
description: "A comparison sets flags. A conditional branch uses those flags to choose the next instruction."
---

A comparison sets flags. A conditional branch uses those flags to choose the next instruction.

## Count down without wrapping from zero

This Thumb function receives an array of unsigned words in R0 and an element count in R1. It returns the unsigned sum in R0.

```asm
    movs r2, #0
    cmp  r1, #0
    beq  done
loop:
    ldr  r3, [r0]
    adds r2, r2, r3
    adds r0, r0, #4
    subs r1, r1, #1
    bne  loop
done:
    mov  r0, r2
    bx   lr
```

For input [7, 5], the first pass leaves R2 at 7 and R1 at 1. The second leaves R2 at 12 and R1 at zero. SUBS sets the zero flag and BNE falls through. Without the initial test, a zero count would still cause a load and decrement to `0xFFFFFFFF`.

CMP sets flags as if subtracting, discarding the result. After comparing two operands, BLO tests unsigned lower and BLT tests signed less than. Equality uses the same zero flag in either interpretation.

## Interview question

Why would moving the pointer increment after SUBS break this loop?

<details>
<summary>Show answer</summary>

ADDS also sets flags. BNE would test whether the updated address was nonzero instead of testing the remaining count.

</details>

**Related** · [Reading Thumb assembly](/assembly/thumb-basics/) · [Function calls & returns in assembly](/assembly/assembly-calls/) · [Topic map](/#mind-map)
