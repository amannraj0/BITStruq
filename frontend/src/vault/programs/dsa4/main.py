PAIRS = {")": "(", "]": "[", "}": "{"}


def balanced(s: str) -> bool:
    stack = []
    for c in s:
        if c in "([{":
            stack.append(c)          # push
        elif c in PAIRS:
            if not stack or stack.pop() != PAIRS[c]:
                return False
    return not stack


for t in ["{[()]}", "([)]", "((()"]:
    print(f"{t} -> {'balanced' if balanced(t) else 'not balanced'}")
