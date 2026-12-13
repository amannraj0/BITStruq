#include <stdio.h>

void swap(int *x, int *y) {   /* receives addresses */
    int t = *x;
    *x = *y;
    *y = t;
}

int main(void) {
    int a = 3, b = 7;
    printf("Before: a=%d b=%d\n", a, b);
    swap(&a, &b);              /* pass addresses */
    printf("After:  a=%d b=%d\n", a, b);
    return 0;
}
