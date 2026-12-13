class Node:
    def __init__(self, key):
        self.key, self.left, self.right = key, None, None


def insert(r, key):
    if r is None:
        return Node(key)
    if key < r.key:
        r.left = insert(r.left, key)
    elif key > r.key:
        r.right = insert(r.right, key)
    return r


def search(r, key):
    while r and r.key != key:
        r = r.left if key < r.key else r.right
    return r is not None


def inorder(r, out):
    if r:
        inorder(r.left, out)
        out.append(r.key)
        inorder(r.right, out)
    return out


def height(r):
    return 0 if r is None else 1 + max(height(r.left), height(r.right))


root = None
for k in (50, 30, 70, 20, 40, 60, 80):
    root = insert(root, k)
print("Inorder:", *inorder(root, []))
print(f"Search 60: {'found' if search(root, 60) else 'not found'}")
print(f"Search 65: {'found' if search(root, 65) else 'not found'}")
print(f"Height: {height(root)}")
