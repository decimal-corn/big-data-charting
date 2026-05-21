#!/usr/bin/env python3
import sys
import random

def main():
    if len(sys.argv) != 4:
        print("Usage: script.py <number_of_lines> <start_number> <output_file>")
        sys.exit(1)

    n = int(sys.argv[1])
    current = float(sys.argv[2])
    out_file = sys.argv[3]

    with open(out_file, 'w') as f:
        for i in range(1, n + 1):
            f.write(f"{i},{current:.2f}\n")
            current += random.uniform(-1, 1)

if __name__ == "__main__":
    main()
