#include <iostream>
using namespace std;

class CircularQueue {
    static const int CAP = 3;
    int q[CAP];
    int front = 0, count = 0;
public:
    bool enqueue(int v) {
        if (count == CAP) return false;
        q[(front + count++) % CAP] = v;
        return true;
    }
    int dequeue() {
        int v = q[front];
        front = (front + 1) % CAP;
        count--;
        return v;
    }
    void print() const {
        cout << "Queue:";
        for (int i = 0; i < count; i++) cout << " " << q[(front + i) % CAP];
        cout << "\n";
    }
};

int main() {
    CircularQueue cq;
    cq.enqueue(1); cq.enqueue(2); cq.enqueue(3);
    if (!cq.enqueue(4)) cout << "Enqueue 4: queue full\n";
    cout << "Dequeued: " << cq.dequeue() << "\n";
    cq.enqueue(4);
    cq.print();
    return 0;
}
