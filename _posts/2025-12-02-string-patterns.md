---
title: "8 String Patterns That Solve Almost Every String Problem"
date: 2025-12-02
minutes: 8
series: builders-notebook
tags: ["Python", "Algorithms"]
description: "Every string problem looks different until you notice it is the same solution in disguise. Eight patterns, with their time complexity."
canonical_url: https://medium.com/@abhishekjunnarkar/8-string-patterns-that-covered-it-all-for-me-58433985c366
medium_url: https://medium.com/@abhishekjunnarkar/8-string-patterns-that-covered-it-all-for-me-58433985c366
full_text: false
image: https://miro.medium.com/v2/resize:fit:700/1*KNYqpTfKFH_BJKkFvpiddA.png
---

Every problem looks different until you notice it’s the same solution (in disguise

> **Truth bomb**: If you think a string operation can run faster than `O(n)` while needing to examine all characters, you're almost always lying to yourself. Python can’t avoid reading data if it needs to _understand_ data.

## Key insight you should never forget

- **O(1)** means one-shot memory lookup. No iteration.
- **O(n)** means you scan or copy every character once.
- **O(n log n)** means you’re doing repeated comparisons to order things (sorting territory).

## Pattern 1: Two Pointers Technique

![](https://miro.medium.com/v2/resize:fit:700/1*KNYqpTfKFH_BJKkFvpiddA.png)

[https://algodaily.com/lessons/using-the-two-pointer-technique](https://algodaily.com/lessons/using-the-two-pointer-technique)

The two pointers pattern is elegant in its simplicity but powerful in its applications. You maintain two references (pointers) that move through the string, typically from opposite ends or at different speeds.

### Core Concept

Initialize two pointers and move them based on your problem’s logic until they meet or cross.

### Classic Application: Palindrome Check

**The approach:**

```
def is_palindrome(s):
    left = 0
    right = len(s) - 1

    while left < right:
        if s[left] != s[right]:
            return False
        left += 1
        right -= 1

    return True
```

Start from both ends, compare characters, and move inward. If any pair doesn’t match, it’s not a palindrome.

### Another Common Use: Remove Duplicates from Sorted Array

```
def remove_duplicates(arr):
    if not arr:
        return 0

    write_pointer = 1

    for read_pointer in range(1, len(arr)):
        if arr[read_pointer] != arr[read_pointer - 1]:
            arr[write_pointer] = arr[read_pointer]
            write_pointer += 1

    return write_pointer
```

One pointer reads, another writes — classic in-place modification technique.

**When to use:** Problems involving comparing elements from different positions, in-place…
