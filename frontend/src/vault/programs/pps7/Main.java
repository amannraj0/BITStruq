public class Main {
    static long factorial(int n) {
        return n <= 1 ? 1 : n * factorial(n - 1);
    }

    static void fibonacci(int count) {
        long a = 0, b = 1;
        StringBuilder sb = new StringBuilder("Fibonacci:");
        for (int i = 0; i < count; i++) {
            sb.append(' ').append(a);
            long next = a + b;
            a = b;
            b = next;
        }
        System.out.println(sb);
    }

    public static void main(String[] args) {
        System.out.println("5! = " + factorial(5));
        fibonacci(10);
    }
}
