#include <stdio.h>

int main(void) {
    long n;
    scanf("%ld", &n);
    long sum = 0, rev = 0;
    while (n > 0) {
        int d = n % 10;      /* last digit */
        sum += d;
        rev = rev * 10 + d;
        n /= 10;             /* drop last digit */
    }
    printf("Sum of digits: %ld\nReversed: %ld\n", sum, rev);
    return 0;
}
