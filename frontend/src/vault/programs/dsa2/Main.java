public class Main {
    static int[][] multiply(int[][] a, int[][] b) {
        int n = a.length, m = b.length, p = b[0].length;
        int[][] c = new int[n][p];
        for (int i = 0; i < n; i++)
            for (int j = 0; j < p; j++)
                for (int k = 0; k < m; k++)
                    c[i][j] += a[i][k] * b[k][j];
        return c;
    }

    public static void main(String[] args) {
        int[][] c = multiply(new int[][] {{1, 2}, {3, 4}}, new int[][] {{5, 6}, {7, 8}});
        for (int[] row : c) System.out.println(row[0] + " " + row[1]);
    }
}
