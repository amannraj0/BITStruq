#include <stdio.h>

#define V 6
int adj[V][V], deg[V];   /* adjacency lists stored in arrays */
int seen[V];

void add_edge(int u, int v) { adj[u][deg[u]++] = v; adj[v][deg[v]++] = u; }

void bfs(int s) {
    int queue[V], head = 0, tail = 0;
    for (int i = 0; i < V; i++) seen[i] = 0;
    seen[s] = 1; queue[tail++] = s;
    printf("BFS from %d:", s);
    while (head < tail) {
        int u = queue[head++];
        printf(" %d", u);
        for (int i = 0; i < deg[u]; i++) {
            int v = adj[u][i];
            if (!seen[v]) { seen[v] = 1; queue[tail++] = v; }
        }
    }
    printf("\n");
}

void dfs(int u) {
    seen[u] = 1;
    printf(" %d", u);
    for (int i = 0; i < deg[u]; i++)
        if (!seen[adj[u][i]]) dfs(adj[u][i]);
}

int main(void) {
    int edges[][2] = {{0, 1}, {0, 2}, {1, 3}, {2, 4}, {3, 5}, {4, 5}};
    for (int i = 0; i < 6; i++) add_edge(edges[i][0], edges[i][1]);
    bfs(0);
    for (int i = 0; i < V; i++) seen[i] = 0;
    printf("DFS from 0:");
    dfs(0);
    printf("\n");
    return 0;
}
