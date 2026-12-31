---
title: "I²C (I2C)"
description: "I²C uses a shared clock and data line, pull-ups, and device addresses."
---

I²C uses a shared clock and data line, pull-ups, and device addresses.

## Read register 0x10 from address 0x48

SDA carries data and SCL carries the clock. With open-drain signaling, participants pull a line low or release it. Pull-ups restore the high level. Bus capacitance and pull-up resistance determine how quickly the voltage rises.

For a target with an eight-bit register pointer and a combined read transaction, look for this sequence on a logic analyzer.

| Phase | Bus activity |
| --- | --- |
| Select target | START, 0x90, target ACK |
| Set pointer | 0x10, target ACK |
| Change direction | Repeated START, 0x91, target ACK |
| Read one byte | Target sends data, controller NACKs, STOP |

The address byte is the seven-bit address shifted left, followed by the direction bit. Check whether your driver expects `0x48` or the shifted form. The receiver pulls SDA low on the ninth clock to acknowledge. The controller deliberately leaves it high after the last received byte.

Four groups of nine clocks take 90 µs at 400 kHz before extra timing or clock stretching. Check the device’s register protocol before assuming a repeated START is required.

## Interview question

Why might a board work at 100 kHz but fail at 400 kHz?

<details>
<summary>Show answer</summary>

Inspect analog rise times and voltage thresholds, then check target speed limits and timing. A slow rising edge consumes a larger fraction of the shorter high period.

</details>

**Related** · [When to use I²C, SPI, or UART](/protocols/choose-protocol/) · [Topic map](/#mind-map)
