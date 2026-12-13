class CircularQueue:
    def __init__(self, cap: int):
        self.q, self.cap, self.front, self.count = [None] * cap, cap, 0, 0

    def enqueue(self, v) -> bool:
        if self.count == self.cap:
            return False
        self.q[(self.front + self.count) % self.cap] = v
        self.count += 1
        return True

    def dequeue(self):
        v = self.q[self.front]
        self.front = (self.front + 1) % self.cap
        self.count -= 1
        return v

    def items(self):
        return [self.q[(self.front + i) % self.cap] for i in range(self.count)]


cq = CircularQueue(3)
for v in (1, 2, 3):
    cq.enqueue(v)
if not cq.enqueue(4):
    print("Enqueue 4: queue full")
print(f"Dequeued: {cq.dequeue()}")
cq.enqueue(4)
print("Queue:", *cq.items())
