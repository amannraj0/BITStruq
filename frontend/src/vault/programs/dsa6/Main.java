public class Main {
    static int linearSearch(int[] a, int key) {
        for (int i = 0; i < a.length; i++)
            if (a[i] == key) return i;
        return -1;
    }

    public static void main(String[] args) {
        int[] a = {4, 9, 1, 7, 3};
        for (int key : new int[] {7, 8}) {
            int i = linearSearch(a, key);
            System.out.println(i >= 0 ? "Found " + key + " at index " + i : key + " not found");
        }
    }
}
