---
title: "Boot & startup"
description: "After reset, startup code prepares memory before calling main."
---

**Startup** is the sequence of operations between a reset and the application’s entry point. At reset, the CPU begins at an architecture-defined location. The first code to run can be built into the chip or stored in application flash, depending on the boot configuration.

A **bootloader** is optional software that selects and starts an application image. Both the bootloader and the application can have their own startup routines.

## Flash and RAM

Flash retains its contents when power is removed. RAM provides writable working storage. The linker groups code and data into sections and assigns them addresses.

| Section | Typical contents | Startup work on a flash-based MCU |
| --- | --- | --- |
| `.text` | Instructions | Usually executed directly from flash |
| `.rodata` | Read-only constants | Usually read directly from flash |
| `.data` | Writable globals with nonzero initial values | Copy initial bytes from flash to RAM |
| `.bss` | Zero-initialized globals and statics | Clear the reserved RAM |

The executable needs to describe the size of a zero-filled section. It can avoid storing a flash copy of every zero.

## C runtime initialization

On a typical flash-based Cortex-M board, reset loads the initial main stack pointer and reset handler address from the active vector table. The reset handler prepares the C environment.

```c
static unsigned retries = 3;
static unsigned errors;
```

When these objects occupy RAM, the initial value for `retries` typically lives in a flash image of `.data`. The startup routine copies it into RAM. It clears `.bss` for `errors`. The linker script supplies the boundaries.

```text
copy [data_load, data_load + data_size) to data_start
clear [bss_start, bss_end)
run runtime initialization and constructors
call main()
```

Boards may need clock or external memory initialization before some of these steps. Early code cannot assume ordinary globals are ready. To debug a failure before main, break at reset and compare the linker map with the actual copy source, destination and length.

## Practice

Will a watchdog reset preserve an error counter in BSS?

<details>
<summary>Show answer</summary>

Normal startup clears it even if SRAM retained its bits. A retained record needs suitable hardware, a section excluded from clearing, and a validity check on boot.

</details>

**Related** · [Interactive Memory Map](/c-and-cpp/compiler-playground/#memory) · [Topic map](/#mind-map)
