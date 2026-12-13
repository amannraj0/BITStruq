import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.List;
import java.util.Queue;

public class Main {
    static List<List<Integer>> adj = new ArrayList<>();
    static boolean[] seen;
    static StringBuilder out;

    static void bfs(int s) {
        seen = new boolean[adj.size()];
        Queue<Integer> q = new ArrayDeque<>();
        seen[s] = true; q.add(s);
        StringBuilder sb = new StringBuilder("BFS from " + s + ":");
        while (!q.isEmpty()) {
            int u = q.poll();
            sb.append(' ').append(u);
            for (int v : adj.get(u)) if (!seen[v]) { seen[v] = true; q.add(v); }
        }
        System.out.println(sb);
    }

    static void dfs(int u) {
        seen[u] = true;
        out.append(' ').append(u);
        for (int v : adj.get(u)) if (!seen[v]) dfs(v);
    }

    public static void main(String[] args) {
        for (int i = 0; i < 6; i++) adj.add(new ArrayList<>());
        int[][] edges = {{0, 1}, {0, 2}, {1, 3}, {2, 4}, {3, 5}, {4, 5}};
        for (int[] e : edges) { adj.get(e[0]).add(e[1]); adj.get(e[1]).add(e[0]); }
        bfs(0);
        seen = new boolean[6];
        out = new StringBuilder("DFS from 0:");
        dfs(0);
        System.out.println(out);
    }
}
