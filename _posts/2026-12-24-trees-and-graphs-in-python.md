---
title: "Trees and Graphs in Python: How Do You Find the Shortest Way Through a Network?"
subtitle: "Two ways to explore, one way to put tasks in order, and the visited set that saves you."
date: 2026-12-24
minutes: 7
series: python-one-question-at-a-time
tags: ["Python", "Algorithms"]
description: "Represent a network with a dictionary, explore it breadth first and depth first, find a path with the fewest hops, and put dependent tasks in order."
full_text: true
hook: >-
  A parcel is in Pune and has to reach Kochi. There's no direct van. Your eye finds a route on the map in a second. A program has no eye. It has only a list of who's connected to whom, and the patience to ask "and where can I go from here?"
questions:
  - "How do you write a map down as data?"
  - "Why does a program get lost without a memory?"
  - "How do you put jobs in order when some must wait for others?"
burning: "Nearest first or deepest first: what’s the one thing that decides which you get?"
plot: >-
  We'll write down a small network, find the route with the fewest hops, and then use the same way of thinking on folders and on tasks that depend on each other.
climax: >-
  **Where you take the next place from.** Take it from the front of a queue, and you explore nearest first. Take it from the top of a stack, and you go deep first. The rest of the code can stay the same. Need the fewest hops? Use the queue.
---

## A map as a dictionary

A graph is a set of places with links between them. Roads and cities, people and friends, web pages and links. In Python, the natural way to write one down is a dictionary, where each place has a list of its neighbours.

```python
links = {
    "Pune": ["Mumbai", "Hyderabad"],
    "Mumbai": ["Pune", "Surat", "Goa"],
    "Hyderabad": ["Pune", "Chennai"],
    "Goa": ["Mumbai", "Kochi"],
    "Chennai": ["Hyderabad", "Kochi"],
    "Surat": ["Mumbai"],
    "Kochi": ["Goa", "Chennai"],
}
```

A tree is a graph with manners. There's one starting point, and exactly one way to reach each place, so you can never go round in circles. Folders on a computer are a tree.

## Fewest hops

To find the shortest route, explore in rings. First, everywhere one hop away. Then everywhere two hops away. The first time you touch the destination, you must have arrived by the fewest hops, because you'd already looked at everything nearer. This is called breadth-first search.

<div class="st-eg" markdown="1">

Drop a stone in a pond. The ring touches everything one metre away before it touches anything two metres away. From Pune, the first ring is Mumbai and Hyderabad. The second is Surat, Goa and Chennai. The third reaches Kochi. So Kochi is three hops away, and there can't be a shorter way.

</div>

The program needs a memory of where it has been. Without one, it would go from Pune to Mumbai, back to Pune, and on like that for ever. Our memory does two jobs. For each place, it records which place we came from. So at the end, we can walk back along it to read out the route.

```python
from collections import deque

def route(links, start, goal):
    came_from = {start: None}
    waiting = deque([start])
    while waiting:
        place = waiting.popleft()
        if place == goal:
            path = []
            while place is not None:
                path.append(place)
                place = came_from[place]
            return path[::-1]
        for neighbour in links[place]:
            if neighbour not in came_from:
                came_from[neighbour] = place
                waiting.append(neighbour)
    return None

print(route(links, "Pune", "Kochi"))
print(route(links, "Surat", "Chennai"))
```

```text
['Pune', 'Mumbai', 'Goa', 'Kochi']
['Surat', 'Mumbai', 'Pune', 'Hyderabad', 'Chennai']
```

Pune to Kochi has two routes of three hops, one through Goa and one through Chennai. We got the first one found.

Mark a place as seen when you add it to the queue, not when you take it out. Otherwise the same place can join the queue several times before its turn comes.

The work is easy to state. Each place is handled once, and each link is looked at once in each direction.

## When hops aren't equal

Fewest hops isn't always shortest. Three short roads can beat two long ones. When links have lengths, swap the queue for a heap that always gives you the place with the smallest total distance so far. That's Dijkstra's method. It works as long as no length is negative.

<div class="st-eg" markdown="1">

Pune straight to Goa might take ten hours on a slow road. Pune to Mumbai takes three, and Mumbai to Goa takes five. That's two hops and eight hours, against one hop and ten. The numbers are made up, but every traveller knows the feeling.

</div>

## Going deep

The other way to explore is to follow one path as far as it goes, and then come back and try the next. It's called depth-first search. On a tree, it's natural to write with a function that calls itself.

```python
folder = {"name": "2026", "kb": 0, "inside": [
    {"name": "pune.csv", "kb": 40, "inside": []},
    {"name": "march", "kb": 0, "inside": [
        {"name": "surat.csv", "kb": 25, "inside": []},
    ]},
]}

def total_kb(item):
    return item["kb"] + sum(total_kb(child) for child in item["inside"])

def depth(item):
    return 1 + max((depth(child) for child in item["inside"]), default=0)

print(total_kb(folder), depth(folder))
```

```text
65 3
```

Trust the function. Suppose that it already gives the right answer for each child. Then your only job is to combine those answers. The end of the line is an item with nothing inside, and here the empty sum and the `default` take care of it.

<div class="st-eg" markdown="1">

You want to know how many people are in a long queue, and you can't see the front. Ask the person ahead, "how many are in front of you?", and add one. They do the same. The person at the front says "nobody", and the answers come back down the line.

```python
def ahead(place):
    return 0 if place == 1 else 1 + ahead(place - 1)

print(ahead(5))
```

```text
4
```

</div>

Python limits how deep functions may call each other, at about a thousand by default. A very deep tree needs a loop and a stack of your own.

## Tasks that wait for each other

A van must be loaded before it leaves, and checked before it's loaded. Which order works? Count how many things each task is waiting for. Any task waiting for nothing can go now. When it's done, everything that depended on it waits for one thing less.

```python
def in_order(needs):
    waiting_for = {task: len(before) for task, before in needs.items()}
    unlocks = {task: [] for task in needs}
    for task, before in needs.items():
        for b in before:
            unlocks[b].append(task)
    ready = deque(t for t, n in waiting_for.items() if n == 0)
    done = []
    while ready:
        task = ready.popleft()
        done.append(task)
        for t in unlocks[task]:
            waiting_for[t] -= 1
            if waiting_for[t] == 0:
                ready.append(t)
    return done if len(done) == len(needs) else None

print(in_order({"drive": ["load", "fuel"], "load": ["check"], "fuel": [], "check": []}))
print(in_order({"a": ["b"], "b": ["a"]}))
```

```text
['fuel', 'check', 'load', 'drive']
None
```

The second example is a circle: each task waits for the other. Nothing is ever ready, so the finished list comes up short, and that's how we notice. The standard library has a ready-made version, called `TopologicalSorter`, in `graphlib`.

<div class="st-eg" markdown="1">

Getting dressed works the same way. Socks wait for nothing. Shoes wait for socks and trousers. So socks and trousers can go now, in either order, and shoes are ready only when both are done.

```python
print(in_order({"shoes": ["socks", "trousers"], "socks": [], "trousers": []}))
```

```text
['socks', 'trousers', 'shoes']
```

</div>

## Explain it in your own words

<details class="fm-q"><summary>Why does breadth-first search find the fewest hops?</summary><div><p>It finishes everything at one distance before looking any further away. So the first arrival is by the shortest route, counted in hops.</p></div></details>
<details class="fm-q"><summary>What does the record of where you came from do?</summary><div><p>It stops you visiting a place twice, and it lets you walk back from the goal to read out the route.</p></div></details>
<details class="fm-q"><summary>How do you spot tasks that depend on each other in a circle?</summary><div><p>Keep doing whatever is ready. If you run out of ready tasks before all of them are done, the rest are waiting on each other.</p></div></details>
