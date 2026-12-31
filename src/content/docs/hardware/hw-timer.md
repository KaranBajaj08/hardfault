---
title: "Hardware timers"
description: "A hardware timer counts clock ticks and can signal an interrupt on a configured event."
---

A hardware timer counts clock ticks and can signal an interrupt on a configured event.

## Make a 1 ms tick from 48 MHz

Assume a timer with a divide-by-`PSC + 1` prescaler and an up-counter that visits zero through `ARR` inclusive. Its update frequency is `timer_clock / ((PSC + 1) × (ARR + 1))`.

| Setting | Result |
| --- | --- |
| Input clock | 48 MHz |
| PSC = 47 | 1 MHz counter, 1 µs per count |
| ARR = 999 | 1,000 counts per update |
| Update frequency | 1 kHz |

Verify the actual timer clock in the clock tree. A CPU frequency change may leave the timer unchanged. Check when buffered register writes take effect and whether forcing an update sets a pending flag.

A compare channel matches a chosen count. An input capture channel latches the count on an external edge, letting software read the timestamp later without adding ISR latency to the measurement.

## Interview question

What if an output pin toggles once per update?

<details>
<summary>Show answer</summary>

A complete cycle takes two toggles. A 1 kHz update produces a 500 Hz square wave, assuming no missed toggles.

</details>

**Related** · [Many software timers, one hardware timer](/labs/timers/) · [Topic map](/#mind-map)
