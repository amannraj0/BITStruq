def linear_search(a, key):
    for i, x in enumerate(a):
        if x == key:
            return i
    return -1


a = [4, 9, 1, 7, 3]
for key in (7, 8):
    i = linear_search(a, key)
    print(f"Found {key} at index {i}" if i >= 0 else f"{key} not found")
