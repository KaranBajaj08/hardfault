---
title: "Memory barriers"
description: "Arm DMB, DSB, and ISB have different ordering guarantees. A barrier alone does not make a C data race safe."
---

A **memory barrier** is an operation that restricts how memory accesses can be ordered across a particular point. Firmware uses barriers when an observer, such as a peripheral or another CPU, must see operations in a specific order.

## Compiler and processor barriers

A compiler barrier constrains instruction movement during compilation. It may emit no processor instruction. A processor barrier enforces architecture-defined rules at runtime. Platform intrinsics and driver APIs normally provide the relevant compiler constraints as well.

## Ordering and completion

Suppose software writes configuration A and then enables a device with write B. The device must see A before B. That is an **ordering** requirement. If the CPU must wait until a particular access has completed before continuing, that is a **completion** requirement.

On Arm, the needed operation depends on the memory type, the observers involved and the device’s documented sequence. A barrier cannot make `count++` indivisible. For normal C data shared between threads, start with a mutex or language atomics.

## DMA transfers

A direct memory access (DMA) controller moves data between a device and memory. A descriptor tells it which buffer to use and how many bytes to transfer. A driver fills a descriptor in normal RAM and writes a peripheral register to start DMA. The device must see the completed descriptor before acting on the register write.

| Arm instruction | Effect |
| --- | --- |
| DMB | Orders explicit memory accesses on opposite sides within the selected scope |
| DSB | Waits for required earlier accesses and relevant maintenance operations to complete before execution proceeds |
| ISB | Refetches subsequent instructions so applicable execution-context changes take effect |

On a noncoherent system, dirty cache lines may still hide the descriptor. Use the platform DMA synchronization API for the correct direction, then the required ordering and MMIO accessors before ringing the doorbell. Transfer ownership and leave the buffer alone until completion.

For receive DMA, follow the platform’s ownership and cache synchronization rules before reading the result. Avoid sharing cache lines with unrelated writable data.

## Practice

Does a DSB prove the peripheral finished its transfer?

<details>
<summary>Show answer</summary>

No. Completion of the register access and completion of the device operation are different events. Wait for the documented status or completion interrupt.

</details>

**Related** · [Out-of-order execution & memory ordering](/concurrency/memory-ordering/) · [Topic map](/#mind-map)
