---
title: "Trees"
description: "A binary tree has up to two children per node. Traversal order determines when a node is visited relative to its children."
---

A **tree** organizes nodes in a hierarchy. The top node is the **root**. A node directly below another node is its **child**. A node with no children is a **leaf**. Each child can be the root of a smaller tree, called a subtree.

A **binary tree** has at most two children per node, usually called left and right. Either child pointer can be null. A null root represents an empty tree.

## Traversal

Consider a root with value 8, left child 3 and right child 12. The order depends on when you process the parent relative to each subtree.

| Order | Steps | Values |
| --- | --- | --- |
| Preorder | Parent, left, right | 8, 3, 12 |
| Inorder | Left, parent, right | 3, 8, 12 |
| Postorder | Left, right, parent | 3, 12, 8 |

A general binary tree allows values in any position. Searching it may require looking at every node. An ordering rule lets you eliminate a whole subtree at each comparison.

## Binary search trees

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

## Practice

Which traversal would you use to free the tree?

<details>
<summary>Show answer</summary>

Postorder. Release both children while the parent still holds their addresses, then free the parent. Bound recursion depth on a small task stack.

</details>

**Related** · [Function calls & stack frames](/hardware/frames/) · [Topic map](/#mind-map)
