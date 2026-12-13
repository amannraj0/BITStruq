#include <stdio.h>

#define CAP 3
int q[CAP], front = 0, count = 0;

int enqueue(int v) {
    if (count == CAP) return 0;
    q[(front + count) % CAP] = v;
    count++;
    return 1;
}

int dequeue(void) {
    int v = q[front];
    front = (front + 1) % CAP;
    count--;
    return v;
}

int main(void) {
    enqueue(1); enqueue(2); enqueue(3);
    if (!enqueue(4)) printf("Enqueue 4: queue full\n");
    printf("Dequeued: %d\n", dequeue());
    enqueue(4);   /* reuses the freed slot */
    printf("Queue:");
    for (int i = 0; i < count; i++) printf(" %d", q[(front + i) % CAP]);
    printf("\n");
    return 0;
}
