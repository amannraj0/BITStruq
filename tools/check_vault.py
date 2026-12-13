"""Compile and run every Algo Vault program in C, C++, Python and Java and compare against expected output.

    python tools/check_vault.py            # needs gcc, g++, python3, javac/java
"""

import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "frontend" / "src" / "vault" / "programs"
RUNNERS = {
    "main.c": (["gcc", "-std=c11", "-O2", "-Wall", "-Werror", "-Wno-unused-result", "-o", "{out}/a", "{src}"], ["{out}/a"]),
    "main.cpp": (["g++", "-std=c++17", "-O2", "-Wall", "-Werror", "-Wno-unused-result", "-o", "{out}/a", "{src}"], ["{out}/a"]),
    "main.py": (None, [sys.executable, "{src}"]),
    "Main.java": (["javac", "-d", "{out}", "{src}"], ["java", "-cp", "{out}", "Main"]),
}


def fill(cmd, **kw):
    return [c.format(**kw) for c in cmd]


def main() -> int:
    failures, runs = [], 0
    for topic in sorted(ROOT.iterdir()):
        stdin = (topic / "input.txt").read_text() if (topic / "input.txt").exists() else ""
        for name, (compile_cmd, run_cmd) in RUNNERS.items():
            src = topic / name
            exp_file = topic / ("expected.py.txt" if name == "main.py" and (topic / "expected.py.txt").exists() else "expected.txt")
            with tempfile.TemporaryDirectory() as out:
                kw = {"src": str(src), "out": out}
                if compile_cmd:
                    c = subprocess.run(fill(compile_cmd, **kw), capture_output=True, text=True)
                    if c.returncode:
                        failures.append(f"{topic.name}/{name}: compile error\n{c.stderr}")
                        continue
                r = subprocess.run(fill(run_cmd, **kw), input=stdin, capture_output=True, text=True, timeout=20)
                runs += 1
                if r.returncode or r.stdout != exp_file.read_text():
                    failures.append(f"{topic.name}/{name}: got\n{r.stdout}{r.stderr}\nexpected\n{exp_file.read_text()}")
    for f in failures:
        print("FAIL", f)
    print(f"{runs - len([f for f in failures if 'compile error' not in f])}/{len(list(ROOT.iterdir())) * 4} programs produce the expected output")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
