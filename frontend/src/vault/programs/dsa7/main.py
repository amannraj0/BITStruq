def binary_search(a, key):
    lo, hi, steps = 0, len(a) - 1, 0
    while lo <= hi:
        mid = (lo + hi) // 2
        steps += 1
        if a[mid] == key:
            return mid, steps
        if a[mid] < key:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1, steps


a = [1, 3, 5, 7, 9, 11, 13]
i, s = binary_search(a, 11)
print(f"Found 11 at index {i} in {s} steps")
i, s = binary_search(a, 4)
if i < 0:
    print(f"4 not found ({s} steps)")
