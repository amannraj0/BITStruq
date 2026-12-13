#include <stdio.h>   /* header: declares printf */

int main(void) {     /* execution starts here */
    printf("2 + 3 * 4 = %d\n", 2 + 3 * 4);
    printf("(2 + 3) * 4 = %d\n", (2 + 3) * 4);
    printf("17 %% 5 = %d\n", 17 % 5);
    printf("-17 %% 5 = %d\n", -17 % 5);
    return 0;        /* 0 tells the OS: success */
}
