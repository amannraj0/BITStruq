class Node:
    def __init__(self, data, nxt=None):
        self.data, self.next = data, nxt


class LinkedList:
    def __init__(self):
        self.head = None

    def push_front(self, v):
        self.head = Node(v, self.head)

    def push_back(self, v):
        if not self.head:
            self.head = Node(v)
            return
        t = self.head
        while t.next:
            t = t.next
        t.next = Node(v)

    def remove(self, v):
        dummy = Node(None, self.head)
        p = dummy
        while p.next and p.next.data != v:
            p = p.next
        if p.next:
            p.next = p.next.next
        self.head = dummy.next

    def reverse(self):
        prev, cur = None, self.head
        while cur:
            cur.next, prev, cur = prev, cur, cur.next
        self.head = prev

    def __str__(self):
        out, t = [], self.head
        while t:
            out.append(str(t.data))
            t = t.next
        return " -> ".join(out)


ll = LinkedList()
for v in (10, 20, 30):
    ll.push_back(v)
ll.push_front(5)
print(f"List: {ll}")
ll.remove(20)
print(f"After deleting 20: {ll}")
ll.reverse()
print(f"Reversed: {ll}")
