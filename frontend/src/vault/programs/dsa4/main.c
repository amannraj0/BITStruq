#include <stdio.h>
#include <string.h>

#define MAX 100
char stack[MAX];
int top = -1;

void push(char c) { if (top < MAX - 1) stack[++top] = c; }
char pop(void) { return top >= 0 ? stack[top--] : '\0'; }

int balanced(const char *s) {
    top = -1;
    for (; *s; s++) {
        char c = *s;
        if (c == '(' || c == '[' || c == '{') push(c);
        else if (c == ')' || c == ']' || c == '}') {
            char o = pop();
            if ((c == ')' && o != '(') || (c == ']' && o != '[') || (c == '}' && o != '{')) return 0;
        }
    }
    return top == -1;   /* nothing left open */
}

int main(void) {
    const char *tests[] = {"{[()]}", "([)]", "((()"};
    for (int i = 0; i < 3; i++)
        printf("%s -> %s\n", tests[i], balanced(tests[i]) ? "balanced" : "not balanced");
    return 0;
}
