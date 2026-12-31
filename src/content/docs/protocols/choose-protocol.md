---
title: "I²C, SPI and UART comparison"
description: "Compare pin count, speed, and how many devices share the connection."
---

A **serial interface** transfers data one bit at a time on a signal line. The main differences between I²C, SPI and UART are how the endpoints agree on timing, how they select a device and how many signals they need.

## Clock and device selection

**I²C** shares a clock and a bidirectional data line. Each transfer begins with an address so the controller can select one target from several on the same bus.

**SPI** uses a clock and usually a separate chip-select signal for each target. Separate transmit and receive lines allow simultaneous traffic in both directions.

**UART** uses a prearranged bit rate. The receiver synchronizes to each character’s start bit. A basic UART link has no built-in device address or shared clock.

## Bandwidth

Start with the number of bytes per update and multiply by the updates per second. Convert that to bits per second, then include framing, commands, acknowledgments and idle time. Check which rates the actual devices support. A bus can have enough average bandwidth and still miss a deadline if another transfer occupies it for too long.

## Sensor, display and console

A board needs two low-rate temperature sensors, a color display and a diagnostic port. Start with interfaces each part actually supports, then calculate the traffic and pin budget.

| Link | Typical signals | Selection | Good fit |
| --- | --- | --- | --- |
| I²C | SDA, SCL with pull-ups | Address | Several low-rate sensors |
| SPI | SCLK, MOSI, optional MISO, chip select | Usually one select per device | Display or flash bursts |
| UART | TX, RX | Usually point to point | Debug console |

Two sensors at different addresses can share I²C. At 100 reads per second each and 45 clocks per two-byte register read, they use about 9,000 clocks per second. That is roughly 9% of a 100 kHz bus before extra delays.

A 320 × 240 display at 16 bits per pixel and 10 full frames per second needs 12.288 Mbit/s of payload. A supported 20 MHz single-data-line SPI link leaves some room for commands and gaps. Measure the actual duty cycle. A 115200-baud 8N1 UART leaves 11,520 bytes per second for logging before framing at the application layer.

## Practice

What if the two sensors share a fixed address?

<details>
<summary>Show answer</summary>

Check address straps first. Otherwise use a bus multiplexer, separate controllers or a different part. Slowing the clock cannot distinguish identical addresses.

</details>

**Related** · [I²C (I2C)](/protocols/i2c/) · [Topic map](/#mind-map)
