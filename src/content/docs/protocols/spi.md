---
title: "SPI"
description: "SPI uses a clock and data lines; a chip-select signal usually identifies the device."
---

SPI uses a clock and data lines; a chip-select signal usually identifies the device.

## Read an ID while sending dummy bytes

A controller drives SCLK and usually selects one target with an active-low chip select. MOSI carries data toward the target and MISO carries data back. Each clock can shift one bit in each direction.

Suppose a flash device accepts command `9F` and immediately returns three ID bytes. Keep chip select asserted across the command and response.

| Byte time | MOSI | MISO |
| --- | --- | --- |
| 1 | 9F | Ignore |
| 2 | 00 | Manufacturer |
| 3 | 00 | Type |
| 4 | 00 | Capacity |

At 8 MHz these 32 clocks take 4 µs. Dummy transmissions supply the clocks for reception. Some commands require additional dummy cycles before valid data.

CPOL selects the idle clock level. CPHA zero samples on the leading edge and CPHA one samples on the trailing edge. For mode 3 the clock idles high and sampling occurs on the rising edge. Verify bit order and chip-select setup and hold times too.

## Interview question

Why might two separate driver calls fail?

<details>
<summary>Show answer</summary>

The driver may deassert chip select after the command, ending the transaction. Use a combined transfer or an explicit hold option supported by the controller.

</details>

**Related** · [When to use I²C, SPI, or UART](/protocols/choose-protocol/) · [Topic map](/#mind-map)
