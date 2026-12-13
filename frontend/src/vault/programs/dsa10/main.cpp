#include <algorithm>
#include <iostream>
using namespace std;

struct Node {
    int key;
    Node *left = nullptr, *right = nullptr;
    explicit Node(int k) : key(k) {}
};

Node* insert(Node* r, int key) {
    if (!r) return new Node(key);
    if (key < r->key) r->left = insert(r->left, key);
    else if (key > r->key) r->right = insert(r->right, key);
    return r;
}
bool search(Node* r, int key) {
    while (r && r->key != key) r = key < r->key ? r->left : r->right;
    return r != nullptr;
}
void inorder(Node* r) {
    if (!r) return;
    inorder(r->left);
    cout << " " << r->key;
    inorder(r->right);
}
int height(Node* r) { return r ? 1 + max(height(r->left), height(r->right)) : 0; }
void destroy(Node* r) { if (r) { destroy(r->left); destroy(r->right); delete r; } }

int main() {
    Node* root = nullptr;
    for (int k : {50, 30, 70, 20, 40, 60, 80}) root = insert(root, k);
    cout << "Inorder:";
    inorder(root);
    cout << "\nSearch 60: " << (search(root, 60) ? "found" : "not found") << "\n";
    cout << "Search 65: " << (search(root, 65) ? "found" : "not found") << "\n";
    cout << "Height: " << height(root) << "\n";
    destroy(root);
    return 0;
}
