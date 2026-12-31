---
title: "Hardware timers"
description: "A hardware timer counts clock ticks and can signal an interrupt on a configured event."
---

A **hardware timer** is a peripheral that counts clock pulses independently of the instructions the CPU executes. One increment is a **tick**. The time between increments determines the smallest interval the counter can represent.

## Timer components

| Component | Function |
| --- | --- |
| Clock source | Supplies pulses to the timer |
| Prescaler | Divides the clock frequency |
| Counter | Holds the current tick count |
| Reload or period register | Sets the repeat boundary on many timers |
| Compare register | Selects a count at which an event occurs |

At 1 MHz, one tick lasts 1 µs. A free-running 16-bit up-counter visits 65,536 values, from 0 through 65,535. It returns to zero every 65.536 ms.

## Elapsed time

If one timestamp is 65,530 and the next is 4, the counter advanced six ticks to zero and four more to 4. The elapsed time is 10 µs, assuming less than one full counter period passed. A 16-bit unsigned difference gives the same result. Longer measurements need a wider counter or overflow tracking.

## Periodic timer configuration

Assume a timer with a divide-by-`PSC + 1` prescaler and an up-counter that visits zero through `ARR` inclusive. Its update frequency is `timer_clock / ((PSC + 1) × (ARR + 1))`.

| Setting | Result |
| --- | --- |
| Input clock | 48 MHz |
| PSC = 47 | 1 MHz counter, 1 µs per count |
| ARR = 999 | 1,000 counts per update |
| Update frequency | 1 kHz |

Verify the actual timer clock in the clock tree. A CPU frequency change may leave the timer unchanged. Check when buffered register writes take effect and whether forcing an update sets a pending flag.

A compare channel matches a chosen count. An input capture channel latches the count on an external edge, letting software read the timestamp later without adding ISR latency to the measurement.

## Practice

What if an output pin toggles once per update?

<details>
<summary>Show answer</summary>

A complete cycle takes two toggles. A 1 kHz update produces a 500 Hz square wave, assuming no missed toggles.

</details>

**Related** · [Software timers](/labs/timers/) · [Topic map](/#mind-map)
