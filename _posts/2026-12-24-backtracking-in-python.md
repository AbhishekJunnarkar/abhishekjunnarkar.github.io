---
title: "Backtracking in Python: How Do You Try Everything Without Losing Your Mind?"
subtitle: "Choose, explore, undo, and the art of giving up early."
date: 2026-12-24
minutes: 7
series: python-one-question-at-a-time
tags: ["Python", "Algorithms"]
description: "How recursion explores choices, the choose, explore and undo pattern, and how pruning turns an impossible search into a quick one."
full_text: true
hook: >-
  Eight parcels, one van, and a bridge that carries exactly forty kilos. Which parcels do you load? There are 256 ways to choose. With forty parcels, there are more than a trillion. A careful program can still answer, because it knows when to stop trying.
questions:
  - "What does a function that calls itself actually do?"
  - "Why is undoing the most important step?"
  - "How do you avoid a trillion attempts?"
burning: "Where does all the speed come from, if you’re still trying everything?"
plot: >-
  We'll explore choices the way you'd explore a maze. Walk in, and leave a thread behind you. When you meet a wall, follow the thread back to the last junction, and try the other way.
climax: >-
  **From the branches you refuse to enter.** Each early "this can't work" removes not one attempt, but every attempt behind it. The pattern of choose, explore and undo is always the same. The skill is in finding the earliest moment you can honestly say no.
---

## A function that calls itself

Recursion is less strange than it looks. A function solves a small piece of the problem, and hands the rest to a fresh copy of itself. Every copy has its own names and its own place in the code. When the innermost one finishes, the one that called it carries on from where it stopped.

Two things are needed. There must be a case so simple that no further call is made. And every call must move towards it. Miss either one, and Python stops you with a `RecursionError`.

<div class="st-eg" markdown="1">

Count down from three. The function says three, and asks a copy to count down from two. That copy asks another for one, and that one asks for zero. Zero is so simple that nobody else is asked. Without it, we'd still be counting.

```python
def countdown(n):
    if n == 0:
        return ["go"]
    return [n] + countdown(n - 1)

print(countdown(3))
```

```text
[3, 2, 1, 'go']
```

</div>

## Choose, explore, undo

Take three parcels, and list every possible load. For each parcel, there are two choices: take it or leave it. So the choices form a tree that splits in two at every level.

We keep one list, called `load`, and share it across all the calls. Before going deeper, add the parcel. After coming back, take it off again. That last step is the undo, and it puts the world back as it was before we tried.

<div class="st-eg" markdown="1">

You're trying on clothes with one mirror. Put on the red hat, look, take it off. Put on the blue hat, look, take it off. If you forget to take off the red one, you're not trying the blue hat. You're trying two hats.

</div>

```python
def every_load(parcels):
    loads, load = [], []

    def decide(i):
        if i == len(parcels):
            loads.append(load.copy())
            return
        load.append(parcels[i])
        decide(i + 1)
        load.pop()
        decide(i + 1)

    decide(0)
    return loads

print(every_load(["A", "B", "C"]))
```

```text
[['A', 'B', 'C'], ['A', 'B'], ['A', 'C'], ['A'], ['B', 'C'], ['B'], ['C'], []]
```

Three parcels give eight loads, and each further parcel doubles the number.

Look at the `copy`. There's only one list, and we keep changing it. If we stored the list itself, every entry in the answer would be that same list, and it ends up empty. This is the most common mistake in the whole pattern.

<div class="st-eg" markdown="1">

Take a photo of the whiteboard before you wipe it. If you only write down "see whiteboard" three times, you'll have three notes and one empty board.

```python
board, notes, photos = [], [], []
board.append("A")
notes.append(board)
photos.append(board.copy())
board.pop()
print(notes, photos)
```

```text
[[]] [['A']]
```

</div>

## The van and the bridge

Now find every load that weighs exactly forty kilos. We could make all the loads and weigh each one. But we can do better, by noticing trouble early.

Sort the parcels first. Then walk through them, adding the next one only if it still fits. As they're sorted, once one is too heavy, all the later ones are too. So we stop looking along that path altogether. Giving up on a branch like this is called pruning.

<div class="st-eg" markdown="1">

The van has room for ten kilos, and the parcels weigh four, seven, nine and twelve. Load the four. Six kilos are left. Seven is already too heavy, so nine and twelve are too. One look at the seven saved us two others, and everything we might have tried after them.

</div>

```python
def exact_loads(weights, target):
    weights = sorted(weights)
    answers, load = [], []
    calls = 0

    def explore(start, left):
        nonlocal calls
        calls += 1
        if left == 0:
            answers.append(load.copy())
            return
        for i in range(start, len(weights)):
            if weights[i] > left:
                break
            if i > start and weights[i] == weights[i - 1]:
                continue
            load.append(weights[i])
            explore(i + 1, left - weights[i])
            load.pop()

    explore(0, target)
    return answers, calls

answers, calls = exact_loads([12, 28, 7, 19, 14, 21, 12, 33], 40)
print(answers)
print(calls, "calls, out of", 2 ** 8, "possible loads")
```

```text
[[7, 12, 21], [7, 14, 19], [7, 33], [12, 28], [19, 21]]
28 calls, out of 256 possible loads
```

The second check, the one with `continue`, deals with twins. Two parcels weigh twelve kilos. Starting the same position with either of them gives the same load, so we skip the second. Without it, the answers would contain repeats.

The search visited far fewer places than there are loads, and that gap widens quickly as the list grows. It isn't magic. In the worst case, the number of loads still doubles with each parcel. Pruning makes many real cases quick, and promises nothing about the nasty ones.

## Spotting the family

The same skeleton solves a surprising range of puzzles. What changes is only the list of choices, and the reason to say no.

- **Every arrangement:** the choices are the items not yet used.
- **A maze or a word in a grid:** the choices are the neighbouring squares, and the undo is to unmark the square.
- **Sudoku:** the choices are the digits that don't break a rule in this empty square.
- **A timetable:** the choices are the free slots, and the "no" is a clash.

If the question asks for all the ways, or for any one way that fits some rules, this is a good place to start. If it asks only how many ways there are, or for the best one, there may be something much faster. Python's `itertools` can also list combinations and arrangements for you, when there's no early "no" to use.

## Explain it in your own words

<details class="fm-q"><summary>Why must the load be copied when it’s stored?</summary><div><p>There’s only one list, shared by every call. Without a copy, all the stored answers would be the same list, and it would be empty at the end.</p></div></details>
<details class="fm-q"><summary>What does the undo step do?</summary><div><p>It takes back the last choice, so the next branch starts from a clean position.</p></div></details>
<details class="fm-q"><summary>What does sorting the weights give us?</summary><div><p>Two things. We can stop at the first parcel that’s too heavy, and equal weights stand together, so repeats are easy to skip.</p></div></details>
