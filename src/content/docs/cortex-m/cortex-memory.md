---
title: "Cortex-M memory map"
description: "The core defines address regions; the chip reference manual gives the actual flash, SRAM, and peripheral ranges."
---

The core defines address regions; the chip reference manual gives the actual flash, SRAM, and peripheral ranges.

## Locate an address from a crash dump

Start with the Cortex-M4 architectural region, then check which addresses the particular chip implements. The ranges below describe landmarks in the default map. A device may implement only a small portion of each region.

| Address | Region | Check |
| --- | --- | --- |
| 0x00000000 | Code | Boot alias and active vectors |
| 0x20000000 | SRAM | Implemented banks and linker map |
| 0x40000000 | Peripheral | Clock, register offset and access width |
| 0xE000E100 | System space | NVIC interrupt set-enable registers |

Suppose a chip implements 64 KiB of SRAM from `0x20000000`. Its last valid byte is `0x2000FFFF`. An initial descending stack pointer of `0x20010000` can be valid because the first push decrements it before storing. Dereferencing that starting address as RAM would be outside the bank.

For a fault, inspect the stacked PC and disassemble the access. Check fault status before relying on a reported fault address. Some faults do not supply a valid address.

## Interview question

Does an address inside the SRAM region guarantee writable memory?

<details>
<summary>Show answer</summary>

No. Check implemented capacity, bank power, access permissions and any MPU configuration. The linker map also tells you which object should own that location.

</details>

**Related** · [Interactive Memory Map](/c-and-cpp/compiler-playground/#memory) · [Boot & startup](/hardware/boot/) · [Topic map](/#mind-map)
