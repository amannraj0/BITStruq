#include <stdio.h>

/* Pseudo-code
   READ a, b, c
   max <- a
   IF b > max THEN max <- b
   IF c > max THEN max <- c
   PRINT max                   */
int main(void) {
    int a, b, c;
    scanf("%d %d %d", &a, &b, &c);
    int max = a;
    if (b > max) max = b;
    if (c > max) max = c;
    printf("Largest: %d\n", max);
    return 0;
}
