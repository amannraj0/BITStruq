#include <stdio.h>
#include <stdlib.h>

typedef struct Node { int key; struct Node *left, *right; } Node;

Node *insert(Node *r, int key) {
    if (!r) {
        Node *n = malloc(sizeof *n);
        n->key = key; n->left = n->right = NULL;
        return n;
    }
    if (key < r->key) r->left = insert(r->left, key);
    else if (key > r->key) r->right = insert(r->right, key);
    return r;
}

int search(Node *r, int key) {
    while (r && r->key != key) r = key < r->key ? r->left : r->right;
    return r != NULL;
}

void inorder(Node *r) {
    if (!r) return;
    inorder(r->left);
    printf(" %d", r->key);
    inorder(r->right);
}

int height(Node *r) {
    if (!r) return 0;
    int l = height(r->left), h = height(r->right);
    return 1 + (l > h ? l : h);
}

void destroy(Node *r) { if (r) { destroy(r->left); destroy(r->right); free(r); } }

int main(void) {
    int keys[] = {50, 30, 70, 20, 40, 60, 80};
    Node *root = NULL;
    for (int i = 0; i < 7; i++) root = insert(root, keys[i]);
    printf("Inorder:");
    inorder(root);
    printf("\nSearch 60: %s\n", search(root, 60) ? "found" : "not found");
    printf("Search 65: %s\n", search(root, 65) ? "found" : "not found");
    printf("Height: %d\n", height(root));
    destroy(root);
    return 0;
}
