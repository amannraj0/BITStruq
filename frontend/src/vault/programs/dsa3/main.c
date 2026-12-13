#include <stdio.h>
#include <stdlib.h>

typedef struct Node { int data; struct Node *next; } Node;

Node *push_front(Node *head, int v) {
    Node *n = malloc(sizeof *n);
    n->data = v; n->next = head;
    return n;
}

Node *push_back(Node *head, int v) {
    Node *n = malloc(sizeof *n);
    n->data = v; n->next = NULL;
    if (!head) return n;
    Node *t = head;
    while (t->next) t = t->next;
    t->next = n;
    return head;
}

Node *remove_value(Node *head, int v) {
    Node dummy = {0, head}, *p = &dummy;
    while (p->next && p->next->data != v) p = p->next;
    if (p->next) { Node *gone = p->next; p->next = gone->next; free(gone); }
    return dummy.next;
}

Node *reverse(Node *head) {
    Node *prev = NULL;
    while (head) { Node *next = head->next; head->next = prev; prev = head; head = next; }
    return prev;
}

void print(const char *label, Node *h) {
    printf("%s", label);
    for (; h; h = h->next) printf("%d%s", h->data, h->next ? " -> " : "\n");
}

int main(void) {
    Node *h = NULL;
    h = push_back(h, 10); h = push_back(h, 20); h = push_back(h, 30);
    h = push_front(h, 5);
    print("List: ", h);
    h = remove_value(h, 20);
    print("After deleting 20: ", h);
    h = reverse(h);
    print("Reversed: ", h);
    while (h) { Node *n = h->next; free(h); h = n; }
    return 0;
}
