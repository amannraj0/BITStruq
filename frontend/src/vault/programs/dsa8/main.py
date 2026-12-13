def bubble_sort(a):
    passes = 0
    for i in range(len(a) - 1):
        swapped = False
        passes += 1
        for j in range(len(a) - 1 - i):
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
                swapped = True
        if not swapped:
            break
    return passes


a = [5, 1, 4, 2, 8]
passes = bubble_sort(a)
print("Sorted:", *a)
print(f"Passes: {passes}")
