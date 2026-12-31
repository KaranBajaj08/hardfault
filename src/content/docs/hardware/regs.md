---
title: "Registers & peripherals"
description: "Memory-mapped registers let firmware read and control peripherals through loads and stores."
---

Memory-mapped registers let firmware read and control peripherals through loads and stores.

## Clear one interrupt without clearing another

A peripheral exposes two pending flags. Bit 0 means receive complete and bit 1 means overrun. Both are set. The manual describes a write-one-to-clear status register, where writing zero leaves a flag alone.

```c
// STATUS is a volatile, 32-bit MMIO register.
STATUS = 1u << 0;
```

The write sends `01` to the two low bits. The peripheral clears receive complete and leaves overrun pending. A read-modify-write such as `STATUS |= 1u` would read `11` and write `11`, acknowledging both.

For an ordinary control register you may need to preserve other bits. Check reserved bits, access width and read side effects. Prefer dedicated set and clear aliases when available. A volatile access alone cannot protect a multi-instruction update from an interrupt.

## Interview question

Why might opening a debugger register window change the bug?

<details>
<summary>Show answer</summary>

A debugger read can consume FIFO data or clear a read-to-clear flag. Disable automatic refresh and inspect a software snapshot instead.

</details>

**Related** · [Interrupts](/hardware/irq/) · [Topic map](/#mind-map)
