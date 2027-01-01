---
title: "Function calls & stack frames"
description: "A function call may reserve stack space for local data and saved registers. That space can be reused after the function returns."
---

The **stack** is a region of memory used to keep track of active function calls. A **stack pointer** holds the current stack position. The part used by a particular invocation is called its **stack frame**.

## Function entry and return

Suppose `main` calls `receive`, which calls `decode`. Each call needs a way to resume at the instruction following the call. The CPU or calling convention provides a return address.

1. On entry, `receive` saves any registers it needs to preserve and reserves space for local data as needed.
2. While `decode` runs, the saved state of `receive` remains available.
3. On return, `decode` releases its frame and restores the required state. Execution resumes in `receive`.

On a descending stack, reserving 16 bytes moves the stack pointer from `0x20001000` to `0x20000FF0`. Releasing them moves it back. The memory does not have to be erased. This last-in, first-out behavior also explains why recursive calls can have separate copies of the same local variable.

## Stack usage

Arguments may arrive in registers. The compiler can eliminate unused locals or inline a call.

Suppose the build reports these stack costs on a single stack.

| Active calls | Added bytes | Total |
| --- | ---: | ---: |
| main | 32 | 32 |
| main → receive | 80 | 112 |
| main → receive → decode | 64 | 176 |
| main → log | 96 | 128 |

The deepest path needs 176 bytes before interrupts and alignment. The logger runs after receive returns, so it can reuse that space. If decode calls log instead, the peak rises to 272.

Check compiler stack-usage reports against the call graph. Account separately for indirect calls, recursion, context saves and any interrupt nesting that uses this stack. A measured high-water mark only covers paths exercised.

## Practice

Why can returning a pointer to a local array appear to work?

<details>
<summary>Show answer</summary>

The bytes may remain there briefly, but the array’s lifetime ends on return. A later call can reuse the space. Let the caller supply storage.

</details>

**Related** · [Function calls & returns in assembly](/assembly/assembly-calls/) · [Topic map](/#mind-map)
