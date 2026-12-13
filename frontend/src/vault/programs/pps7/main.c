#include <stdio.h>

long factorial(int n) {
    if (n <= 1) return 1;          /* base case */
    return n * factorial(n - 1);   /* smaller problem */
}

void fibonacci(int count) {
    long a = 0, b = 1;
    printf("Fibonacci:");
    for (int i = 0; i < count; i++) {
        printf(" %ld", a);
        long next = a + b;
        a = b;
        b = next;
    }
    printf("\n");
}

int main(void) {
    printf("5! = %ld\n", factorial(5));
    fibonacci(10);
    return 0;
}
