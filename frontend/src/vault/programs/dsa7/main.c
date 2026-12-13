#include <stdio.h>

int binary_search(const int a[], int n, int key, int *steps) {
    int lo = 0, hi = n - 1;
    *steps = 0;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        (*steps)++;
        if (a[mid] == key) return mid;
        if (a[mid] < key) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}

int main(void) {
    int a[] = {1, 3, 5, 7, 9, 11, 13}, steps;
    int i = binary_search(a, 7, 11, &steps);
    printf("Found 11 at index %d in %d steps\n", i, steps);
    if (binary_search(a, 7, 4, &steps) < 0) printf("4 not found (%d steps)\n", steps);
    return 0;
}
