---
title: "SPI"
description: "SPI uses a clock and data lines; a chip-select signal usually identifies the device."
---

**SPI** (Serial Peripheral Interface) is a synchronous serial interface. The controller selects a target and generates clock pulses. In a typical four-wire connection, the controller and target can each shift out one bit during the same clock period. This is called **full-duplex** operation.

## Signal lines

| Signal | Direction relative to controller | Purpose |
| --- | --- | --- |
| SCLK | Output | Clock |
| MOSI | Output | Controller to target data |
| MISO | Input | Target to controller data |
| CS | Usually output | Target selection |

Many targets share clock and data lines, with a separate chip select for each. An unselected device on a shared MISO line must release that line so another target can drive it.

## Clock modes

Clock polarity (CPOL) determines the idle level. Clock phase (CPHA) determines which edge samples the data. Both endpoints must agree.

| Mode | CPOL | CPHA | Sampling edge |
| --- | ---: | ---: | --- |
| 0 | 0 | 0 | Rising |
| 1 | 0 | 1 | Falling |
| 2 | 1 | 0 | Falling |
| 3 | 1 | 1 | Rising |

SPI leaves the command format, response timing and chip-select requirements to the target device.

## Flash ID transaction

For an active-low chip select, the controller drives CS low before the first clock and high after the last one.

Suppose a flash device accepts command `9F` and immediately returns three ID bytes. Keep chip select asserted across the command and response.

| Byte time | MOSI | MISO |
| --- | --- | --- |
| 1 | 9F | Ignore |
| 2 | 00 | Manufacturer |
| 3 | 00 | Type |
| 4 | 00 | Capacity |

At 8 MHz these 32 clocks take 4 µs. Dummy transmissions supply the clocks for reception. Some commands require additional dummy cycles before valid data.

If an ID is shifted by one bit, check the sampling edge, bit order and chip-select timing against the device manual.

## Practice

Why might two separate driver calls fail?

<details>
<summary>Show answer</summary>

The driver may deassert chip select after the command, ending the transaction. Use a combined transfer or an explicit hold option supported by the controller.

</details>

**Related** · [I²C, SPI and UART comparison](/protocols/choose-protocol/) · [Topic map](/#mind-map)
