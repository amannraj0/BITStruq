#include <stdio.h>

int linear_search(const int a[], int n, int key) {
    for (int i = 0; i < n; i++)
        if (a[i] == key) return i;
    return -1;
}

int main(void) {
    int a[] = {4, 9, 1, 7, 3};
    int keys[] = {7, 8};
    for (int k = 0; k < 2; k++) {
        int i = linear_search(a, 5, keys[k]);
        if (i >= 0) printf("Found %d at index %d\n", keys[k], i);
        else printf("%d not found\n", keys[k]);
    }
    return 0;
}
