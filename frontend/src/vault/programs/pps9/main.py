def swap(x, y):
    # Python passes object references, but rebinding a local name can't change the caller's names,
    # so return the new values instead.
    return y, x


a, b = 3, 7
print(f"Before: a={a} b={b}")
a, b = swap(a, b)
print(f"After:  a={a} b={b}")
