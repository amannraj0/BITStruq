import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        long n = new Scanner(System.in).nextLong();
        long sum = 0, rev = 0;
        while (n > 0) {
            long d = n % 10;
            sum += d;
            rev = rev * 10 + d;
            n /= 10;
        }
        System.out.println("Sum of digits: " + sum);
        System.out.println("Reversed: " + rev);
    }
}
