---
title: "Function calls & stack frames"
description: "A function call may reserve stack space for local data and saved registers. That space can be reused after the function returns."
---

A function call may reserve stack space for local data and saved registers. That space can be reused after the function returns.

## Budget the deepest call path

A stack frame holds whatever a particular call needs in memory. Arguments may arrive in registers. A function that calls another function may save its return address and registers, then reserve space for locals. The compiler can eliminate unused locals or inline a call.

Suppose the build reports these stack costs on a single stack.

| Active calls | Added bytes | Total |
| --- | ---: | ---: |
| main | 32 | 32 |
| main → receive | 80 | 112 |
| main → receive → decode | 64 | 176 |
| main → log | 96 | 128 |

The deepest path needs 176 bytes before interrupts and alignment. The logger runs after receive returns, so it can reuse that space. If decode calls log instead, the peak rises to 272.

Check compiler stack-usage reports against the call graph. Account separately for indirect calls, recursion, context saves and any interrupt nesting that uses this stack. A measured high-water mark only covers paths exercised.

## Interview question

Why can returning a pointer to a local array appear to work?

<details>
<summary>Show answer</summary>

The bytes may remain there briefly, but the array’s lifetime ends on return. A later call can reuse the space. Let the caller supply storage.

</details>

**Related** · [Function calls & returns in assembly](/assembly/assembly-calls/) · [Topic map](/#mind-map)
