public class Main {
    // Java passes primitives by value; swap through an array (an object both sides can see).
    static void swap(int[] v) {
        int t = v[0];
        v[0] = v[1];
        v[1] = t;
    }

    public static void main(String[] args) {
        int[] v = {3, 7};
        System.out.println("Before: a=" + v[0] + " b=" + v[1]);
        swap(v);
        System.out.println("After:  a=" + v[0] + " b=" + v[1]);
    }
}
