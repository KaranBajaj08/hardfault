---
title: "Memory barriers"
description: "Arm DMB, DSB, and ISB have different ordering guarantees. A barrier alone does not make a C data race safe."
---

Arm DMB, DSB, and ISB have different ordering guarantees. A barrier alone does not make a C data race safe.

## Order a descriptor and a doorbell

A driver fills a descriptor in normal RAM and writes a peripheral register to start DMA. The device must see the completed descriptor before acting on the register write.

| Arm instruction | Effect |
| --- | --- |
| DMB | Orders explicit memory accesses on opposite sides within the selected scope |
| DSB | Waits for required earlier accesses and relevant maintenance operations to complete before execution proceeds |
| ISB | Refetches subsequent instructions so applicable execution-context changes take effect |

On a noncoherent system, dirty cache lines may still hide the descriptor. Use the platform DMA synchronization API for the correct direction, then the required ordering and MMIO accessors before ringing the doorbell. Transfer ownership and leave the buffer alone until completion.

For receive DMA, follow the platform’s ownership and cache synchronization rules before reading the result. Avoid sharing cache lines with unrelated writable data.

## Interview question

Does a DSB prove the peripheral finished its transfer?

<details>
<summary>Show answer</summary>

No. Completion of the register access and completion of the device operation are different events. Wait for the documented status or completion interrupt.

</details>

**Related** · [Out-of-order execution & memory ordering](/concurrency/memory-ordering/) · [Topic map](/#mind-map)
