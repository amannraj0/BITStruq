#include <iostream>
#include <queue>
#include <vector>
using namespace std;

vector<vector<int>> adj(6);
vector<bool> seen;

void bfs(int s) {
    seen.assign(adj.size(), false);
    queue<int> q;
    seen[s] = true; q.push(s);
    cout << "BFS from " << s << ":";
    while (!q.empty()) {
        int u = q.front(); q.pop();
        cout << " " << u;
        for (int v : adj[u]) if (!seen[v]) { seen[v] = true; q.push(v); }
    }
    cout << "\n";
}

void dfs(int u) {
    seen[u] = true;
    cout << " " << u;
    for (int v : adj[u]) if (!seen[v]) dfs(v);
}

int main() {
    for (auto [u, v] : vector<pair<int, int>>{{0, 1}, {0, 2}, {1, 3}, {2, 4}, {3, 5}, {4, 5}}) {
        adj[u].push_back(v);
        adj[v].push_back(u);
    }
    bfs(0);
    seen.assign(adj.size(), false);
    cout << "DFS from 0:";
    dfs(0);
    cout << "\n";
    return 0;
}
