def factorial(n: int) -> int:
    if n <= 1:          # base case
        return 1
    return n * factorial(n - 1)


def fibonacci(count: int) -> list[int]:
    a, b, out = 0, 1, []
    for _ in range(count):
        out.append(a)
        a, b = b, a + b
    return out


print(f"5! = {factorial(5)}")
print("Fibonacci:", *fibonacci(10))
