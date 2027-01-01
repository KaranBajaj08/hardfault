---
title: "Registers & peripherals"
description: "Memory-mapped registers let firmware read and control peripherals through loads and stores."
---

A **peripheral** is a hardware block that performs a specific function, such as sending serial data or counting clock ticks. A **peripheral register** is a location through which software controls that block or reads its state.

In a memory-mapped system, the chip assigns each register an address. A CPU load or store to that address reaches the device. The reference manual usually gives a base address for the block and an offset for each register.

## Register fields

Suppose a peripheral starts at `0x40001000`. Its control register at offset `0x04` is at `0x40001004`.

| Bits | Field | Meaning |
| --- | --- | --- |
| 0 | Enable | 1 starts the peripheral |
| 2–1 | Mode | Selects one of four modes |
| 31–3 | Reserved | Follow the manual’s write rules |

With all other bits zero, `0x05` enables the peripheral and selects mode 2. Device headers typically expose registers as `volatile` objects so the compiler emits the requested accesses. Check whether a field is read-only, writable or has side effects before choosing how to update it.

## Write-one-to-clear flags

A peripheral exposes two pending flags. Bit 0 means receive complete and bit 1 means overrun. Both are set. The manual describes a write-one-to-clear status register, where writing zero leaves a flag alone.

```c
// STATUS is a volatile, 32-bit MMIO register.
STATUS = 1u << 0;
```

The write sends `01` to the two low bits. The peripheral clears receive complete and leaves overrun pending. A read-modify-write such as `STATUS |= 1u` would read `11` and write `11`, acknowledging both.

For an ordinary control register you may need to preserve other bits. Check reserved bits, access width and read side effects. Prefer dedicated set and clear aliases when available. A volatile access alone cannot protect a multi-instruction update from an interrupt.

## Practice

Why might opening a debugger register window change the bug?

<details>
<summary>Show answer</summary>

A debugger read can consume FIFO data or clear a read-to-clear flag. Disable automatic refresh and inspect a software snapshot instead.

</details>

**Related** · [Interrupts](/hardware/irq/) · [Topic map](/#mind-map)
