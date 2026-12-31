---
title: "Function calls & returns in assembly"
description: "A function call uses the calling convention to pass arguments, return a result, and preserve required registers."
---

A **function call** transfers execution to another function and records where execution should resume. The calling convention defines how the caller passes arguments, how the callee returns a result and which registers each must preserve.

## Arguments and results

For ordinary 32-bit integer arguments under the Arm procedure call standard, the first four use R0 through R3. Additional arguments go on the stack. A single 32-bit integer result returns in R0.

```asm
add_two:
    adds r0, r0, r1
    bx   lr
```

For `add_two(3, 4)`, R0 starts at 3 and R1 at 4. The addition places 7 in R0. The caller reads the result there after the return.

## Return address

`bl add_two` branches to the function and writes the return link into LR. The leaf function above makes no further calls, so it can return directly with `bx lr`. If a function executes another BL, the new call overwrites LR. The function must keep its original return link somewhere safe.

## Nested function calls

Implement a function that returns `x + transform(x)` for an unsigned 32-bit argument. Under the usual Arm procedure call standard, x arrives in R0 and a word-sized result returns in R0. The call can overwrite R0 and LR.

```asm
combine:
    push {r4, lr}
    mov  r4, r0
    bl   transform
    adds r0, r0, r4
    pop  {r4, pc}
```

Saving R4 protects the caller’s value. Saving LR protects the original return address before BL writes a new link. The called function must preserve R4, so it still holds x after the call.

If x is 6 and transform returns 14, ADDS computes 20. POP restores the original R4 and transfers the saved link into PC. Saving two words keeps an initially eight-byte-aligned stack aligned at the call boundary.

## Practice

Could you keep x in R2 instead?

<details>
<summary>Show answer</summary>

The callee may overwrite R2 under the calling convention. Save x in a preserved register or stack slot unless you have a stronger guarantee.

</details>

**Related** · [Thumb assembly](/assembly/thumb-basics/) · [Function calls & stack frames](/hardware/frames/) · [Topic map](/#mind-map)
