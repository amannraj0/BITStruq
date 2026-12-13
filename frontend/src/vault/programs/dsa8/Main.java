public class Main {
    static int bubbleSort(int[] a) {
        int passes = 0;
        for (int i = 0; i < a.length - 1; i++) {
            boolean swapped = false;
            passes++;
            for (int j = 0; j < a.length - 1 - i; j++)
                if (a[j] > a[j + 1]) { int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t; swapped = true; }
            if (!swapped) break;
        }
        return passes;
    }

    public static void main(String[] args) {
        int[] a = {5, 1, 4, 2, 8};
        int passes = bubbleSort(a);
        StringBuilder sb = new StringBuilder("Sorted:");
        for (int x : a) sb.append(' ').append(x);
        System.out.println(sb);
        System.out.println("Passes: " + passes);
    }
}
