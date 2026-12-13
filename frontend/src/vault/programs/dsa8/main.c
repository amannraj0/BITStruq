#include <stdio.h>

int bubble_sort(int a[], int n) {
    int passes = 0;
    for (int i = 0; i < n - 1; i++) {
        int swapped = 0;
        passes++;
        for (int j = 0; j < n - 1 - i; j++)
            if (a[j] > a[j + 1]) { int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t; swapped = 1; }
        if (!swapped) break;   /* already sorted */
    }
    return passes;
}

int main(void) {
    int a[] = {5, 1, 4, 2, 8}, n = 5;
    int passes = bubble_sort(a, n);
    printf("Sorted:");
    for (int i = 0; i < n; i++) printf(" %d", a[i]);
    printf("\nPasses: %d\n", passes);
    return 0;
}
