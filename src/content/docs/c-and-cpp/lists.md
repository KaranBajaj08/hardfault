---
title: "Linked lists"
description: "A singly linked list stores a pointer to the next node in each node. Reversing it changes those pointers."
---

A singly linked list stores a pointer to the next node in each node. Reversing it changes those pointers.

## Reverse a chain without losing the tail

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

## Interview question

How would you detect a cycle before changing any links?

<details>
<summary>Show answer</summary>

Advance one pointer by one node and another by two. Check both fast-pointer hops for null. Meeting after advancing implies a cycle. Reaching null rules one out.

</details>

**Related** · [Fixed-pool memory allocator](/labs/allocator/) · [Topic map](/#mind-map)
