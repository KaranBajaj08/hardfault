---
title: "Trees"
description: "A binary tree has up to two children per node. Traversal order determines when a node is visited relative to its children."
---

A binary tree has up to two children per node. Traversal order determines when a node is visited relative to its children.

## Look up a command by ID

A binary search tree stores smaller keys to the left and larger keys to the right. Assume keys are unique. Insert 8, 3, 12 and 5 in that order. To find 5, move left at 8, right at 3, then stop at 5.

```c
struct Tree {
    unsigned id;
    struct Tree *left, *right;
};

const struct Tree *find(const struct Tree *p, unsigned id) {
    while (p && p->id != id)
        p = id < p->id ? p->left : p->right;
    return p;
}
```

Search costs one comparison step per level and uses constant stack space here. Inserting sorted keys into an ordinary unbalanced tree can turn it into a chain. For a fixed command set, a sorted array with binary search offers predictable space and avoids allocation.

**Traversal** changes when you visit the parent. Inorder gives 3, 5, 8, 12. Preorder gives 8, 3, 5, 12. Postorder gives 5, 3, 12, 8.

## Interview question

Which traversal would you use to free the tree?

<details>
<summary>Show answer</summary>

Postorder. Release both children while the parent still holds their addresses, then free the parent. Bound recursion depth on a small task stack.

</details>

**Related** · [Function calls & stack frames](/hardware/frames/) · [Topic map](/#mind-map)
