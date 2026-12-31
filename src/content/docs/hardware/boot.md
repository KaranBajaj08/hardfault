---
title: "Boot & startup"
description: "After reset, startup code prepares memory before calling main."
---

After reset, startup code prepares memory before calling main.

## Follow one initialized variable through reset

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

## Interview question

Will a watchdog reset preserve an error counter in BSS?

<details>
<summary>Show answer</summary>

Normal startup clears it even if SRAM retained its bits. A retained record needs suitable hardware, a section excluded from clearing, and a validity check on boot.

</details>

**Related** · [Interactive Memory Map](/c-and-cpp/compiler-playground/#memory) · [Topic map](/#mind-map)
