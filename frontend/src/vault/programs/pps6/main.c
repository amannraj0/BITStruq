#include <stdio.h>
#include <string.h>

int main(void) {
    int n, a[100];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    int max = a[0], min = a[0];
    for (int i = 1; i < n; i++) {
        if (a[i] > max) max = a[i];
        if (a[i] < min) min = a[i];
    }
    printf("Max: %d\nMin: %d\n", max, min);

    char s[101];
    scanf("%100s", s);
    int i = 0, j = strlen(s) - 1, ok = 1;
    while (i < j) if (s[i++] != s[j--]) { ok = 0; break; }
    printf("%s is %s\n", s, ok ? "a palindrome" : "not a palindrome");
    return 0;
}
