public class Main {
    static int steps;

    static int binarySearch(int[] a, int key) {
        int lo = 0, hi = a.length - 1;
        steps = 0;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            steps++;
            if (a[mid] == key) return mid;
            if (a[mid] < key) lo = mid + 1;
            else hi = mid - 1;
        }
        return -1;
    }

    public static void main(String[] args) {
        int[] a = {1, 3, 5, 7, 9, 11, 13};
        int i = binarySearch(a, 11);
        System.out.println("Found 11 at index " + i + " in " + steps + " steps");
        if (binarySearch(a, 4) < 0) System.out.println("4 not found (" + steps + " steps)");
    }
}
