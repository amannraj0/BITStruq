# READ a, b, c; max <- a; IF b > max THEN max <- b; IF c > max THEN max <- c; PRINT max
a, b, c = map(int, input().split())
largest = a
if b > largest:
    largest = b
if c > largest:
    largest = c
print(f"Largest: {largest}")
