#include <iostream>
using namespace std;

struct Node { int data; Node* next; };

void pushFront(Node*& head, int v) { head = new Node{v, head}; }
void pushBack(Node*& head, int v) {
    Node** p = &head;
    while (*p) p = &(*p)->next;   // pointer-to-pointer: no special case for empty list
    *p = new Node{v, nullptr};
}
void removeValue(Node*& head, int v) {
    Node** p = &head;
    while (*p && (*p)->data != v) p = &(*p)->next;
    if (*p) { Node* gone = *p; *p = gone->next; delete gone; }
}
Node* reverse(Node* head) {
    Node* prev = nullptr;
    while (head) { Node* next = head->next; head->next = prev; prev = head; head = next; }
    return prev;
}
void print(const char* label, Node* h) {
    cout << label;
    for (; h; h = h->next) cout << h->data << (h->next ? " -> " : "\n");
}

int main() {
    Node* h = nullptr;
    pushBack(h, 10); pushBack(h, 20); pushBack(h, 30);
    pushFront(h, 5);
    print("List: ", h);
    removeValue(h, 20);
    print("After deleting 20: ", h);
    h = reverse(h);
    print("Reversed: ", h);
    while (h) { Node* n = h->next; delete h; h = n; }
    return 0;
}
