import java.util.Scanner;

// READ a, b, c; max <- a; IF b > max THEN max <- b; IF c > max THEN max <- c; PRINT max
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt(), b = sc.nextInt(), c = sc.nextInt();
        int max = a;
        if (b > max) max = b;
        if (c > max) max = c;
        System.out.println("Largest: " + max);
    }
}
