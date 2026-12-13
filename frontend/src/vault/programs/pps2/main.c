#include <stdio.h>

int main(void) {
    int a = 7, b = 2;
    double x = 2.0;
    char ch = 'A';
    printf("7 / 2 = %d\n", a / b);        /* integer division */
    printf("7 / 2.0 = %.1f\n", a / x);    /* promoted to double */
    printf("'A' + 1 = %d\n", ch + 1);     /* char is a number */
    return 0;
}
