---
title: "Linked lists"
description: "A singly linked list stores a pointer to the next node in each node. Reversing it changes those pointers."
---

A **linked list** stores elements in individual objects called nodes. A node contains data and a link to another node. In a singly linked list, each link points to the next node. The nodes can occupy unrelated memory addresses.

The **head** points to the first node. A null head represents an empty list. The last node’s next pointer is null.

## Traversal and insertion

Starting at the head, follow `next` once per element. Reaching the fifth node requires following four links. This makes lookup by position linear in the list length.

```c
// Insert an existing node at the front.
node->next = head;
head = node;
```

The first assignment preserves the old list. The second makes the new node reachable. This takes constant time even for a long list. To remove the first node, save its address and advance the head before returning the node to its owner.

Firmware often uses a pool of preallocated nodes. A node must remain alive while any list still refers to it.

## List reversal

Suppose a driver owns a completed chain of buffers A → B → C. To reverse the chain, keep a pointer to the reversed prefix and one to the untouched suffix. Save the next link before overwriting it.

```c
struct Node { struct Node *next; int value; };

struct Node *reverse(struct Node *head) {
    struct Node *prev = 0;
    while (head) {
        struct Node *next = head->next;
        head->next = prev;
        prev = head;
        head = next;
    }
    return prev;
}
```

| After step | Reversed | Untouched |
| --- | --- | --- |
| 1 | A | B → C |
| 2 | B → A | C |
| 3 | C → B → A | Empty |

Assign the return value back to the list head. The old head now terminates the chain. This takes linear time and constant extra space. It assumes an acyclic chain and exclusive access while links change.

## Practice

How would you detect a cycle before changing any links?

<details>
<summary>Show answer</summary>

Advance one pointer by one node and another by two. Check both fast-pointer hops for null. Meeting after advancing implies a cycle. Reaching null rules one out.

</details>

**Related** · [Memory pool allocation](/labs/allocator/) · [Topic map](/#mind-map)
