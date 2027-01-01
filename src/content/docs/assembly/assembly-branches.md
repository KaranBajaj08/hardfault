---
title: "Branches & loops"
description: "A comparison sets flags. A conditional branch uses those flags to choose the next instruction."
---

A **branch** changes which instruction executes next. An unconditional branch always jumps to its destination. A conditional branch chooses between the destination and the next instruction based on the processor’s condition flags. A **label** gives an address a readable name.

## Comparison flags

`cmp r0, #5` computes the flags for R0 minus 5 without saving the subtraction result. If R0 contains 5, the result would be zero and the Z flag becomes 1.

| Flag | Meaning after a subtraction |
| --- | --- |
| Z | Result is zero |
| N | Most significant result bit is set |
| C | Unsigned subtraction required no borrow |
| V | Signed subtraction overflowed |

`beq` branches when Z is set. `bne` branches when Z is clear. The processor uses the flags left by the most recent instruction that changed them.

## Loop structure

A loop needs an initial state, a condition, a body and an update. A branch back to an earlier label repeats the body. A test before the first iteration allows the loop to run zero times.

## Array summation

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

## Practice

Why would moving the pointer increment after SUBS break this loop?

<details>
<summary>Show answer</summary>

ADDS also sets flags. BNE would test whether the updated address was nonzero instead of testing the remaining count.

</details>

**Related** · [Thumb assembly](/assembly/thumb-basics/) · [Function calls & returns in assembly](/assembly/assembly-calls/) · [Topic map](/#mind-map)
