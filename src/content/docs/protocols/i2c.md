---
title: "I²C (I2C)"
description: "I²C uses a shared clock and data line, pull-ups, and device addresses."
---

**I²C** (Inter-Integrated Circuit) is a synchronous serial bus. A controller supplies a clock and selects a target by address. Several devices can share the same two signal lines and a common electrical reference.

- **SCL** carries the clock that times each bit.
- **SDA** carries addresses, data and acknowledgments in both directions.

The lines use **open-drain** signaling. Devices pull a line low or release it. Pull-up resistors bring released lines high. Both lines are normally high when the bus is idle.

## Transaction format

1. **START** occurs when SDA falls while SCL is high.
2. The controller sends a seven-bit address and one direction bit. Zero selects a write and one selects a read.
3. For each eight-bit byte, the transmitter releases SDA on the ninth clock. The receiver pulls it low for ACK or leaves it high for NACK.
4. **STOP** occurs when SDA rises while SCL is high. A repeated START begins another phase without first releasing the bus with STOP.

During ordinary data bits, SDA stays stable while SCL is high. That is how a receiver distinguishes a data bit from a START or STOP.

## Register read

For a target with an eight-bit register pointer and a combined read transaction, look for this sequence on a logic analyzer.

| Phase | Bus activity |
| --- | --- |
| Select target | START, 0x90, target ACK |
| Set pointer | 0x10, target ACK |
| Change direction | Repeated START, 0x91, target ACK |
| Read one byte | Target sends data, controller NACKs, STOP |

The address byte is the seven-bit address shifted left, followed by the direction bit. Check whether your driver expects `0x48` or the shifted form. The receiver pulls SDA low on the ninth clock to acknowledge. The controller deliberately leaves it high after the last received byte.

Four groups of nine clocks take 90 µs at 400 kHz before extra timing or clock stretching. Check the device’s register protocol before assuming a repeated START is required.

## Practice

Why might a board work at 100 kHz but fail at 400 kHz?

<details>
<summary>Show answer</summary>

Inspect analog rise times and voltage thresholds, then check target speed limits and timing. A slow rising edge consumes a larger fraction of the shorter high period.

</details>

**Related** · [I²C, SPI and UART comparison](/protocols/choose-protocol/) · [Topic map](/#mind-map)
