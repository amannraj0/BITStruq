from collections import deque

edges = [(0, 1), (0, 2), (1, 3), (2, 4), (3, 5), (4, 5)]
adj = {v: [] for v in range(6)}
for u, v in edges:
    adj[u].append(v)
    adj[v].append(u)


def bfs(s):
    seen, q, order = {s}, deque([s]), []
    while q:
        u = q.popleft()
        order.append(u)
        for v in adj[u]:
            if v not in seen:
                seen.add(v)
                q.append(v)
    return order


def dfs(u, seen=None, order=None):
    seen, order = seen if seen is not None else set(), order if order is not None else []
    seen.add(u)
    order.append(u)
    for v in adj[u]:
        if v not in seen:
            dfs(v, seen, order)
    return order


print("BFS from 0:", *bfs(0))
print("DFS from 0:", *dfs(0))
