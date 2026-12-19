#!/usr/bin/env python3
"""Regenerate the compiler playground's fixed Cortex-M4 example with Arm GNU tools."""
import json
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SOURCES = {
    "main": """#define INPUT 3
int twice(int value);
volatile int input = INPUT;
volatile int result;

int main(void) {
    result = twice(input);
    return 0;
}
""",
    "helper": """int twice(int value) {
    return value * 2;
}
""",
}
# Demonstration layout only. No startup code or interrupt vectors; do not flash.
LINKER = """ENTRY(main)
MEMORY {
    FLASH (rx) : ORIGIN = 0x08000000, LENGTH = 256K
    RAM (rw)   : ORIGIN = 0x20000000, LENGTH = 64K
}
SECTIONS {
    .text : { *(.text*) *(.rodata*) } > FLASH
    .data : { *(.data*) } > RAM AT> FLASH
    .bss (NOLOAD) : { *(.bss*) *(COMMON) } > RAM
}
"""
CC = "arm-none-eabi-gcc"
FLAGS = ["-mcpu=cortex-m4", "-mthumb", "-ffreestanding", "-O0"]


def generate(work):
    def run(*args, ok=True):
        p = subprocess.run(args, cwd=work, capture_output=True, text=True, check=ok)
        return p

    files = {}
    for name, source in SOURCES.items():
        (work / f"{name}.c").write_text(source)
        run(CC, *FLAGS, "-E", "-P", f"{name}.c", "-o", f"{name}.i")
        run(CC, *FLAGS, "-S", f"{name}.i", "-o", f"{name}.s")
        run(CC, *FLAGS, "-c", f"{name}.s", "-o", f"{name}.o")
        files[name] = {
            "source": source,
            "preprocess": (work / f"{name}.i").read_text(),
            "compile": (work / f"{name}.s").read_text(),
            "assemble": run("arm-none-eabi-objdump", "-drt", f"{name}.o").stdout,
        }

    (work / "layout.ld").write_text(LINKER)
    link = ["arm-none-eabi-ld", "-T", "layout.ld"]
    bad = run(*link, "-o", "firmware.elf", "main.o", ok=False)
    assert bad.returncode != 0 and "undefined reference" in bad.stderr and "twice" in bad.stderr
    run(*link, "-Map=firmware.map", "-o", "firmware.elf", "main.o", "helper.o")
    elf = run("arm-none-eabi-readelf", "-hSWs", "firmware.elf").stdout
    code = run("arm-none-eabi-objdump", "-d", "firmware.elf").stdout
    assert "080000" in code and "<twice>" in code and ".bss" in elf
    return {
        "toolchain": run(CC, "-dumpfullversion").stdout.strip(),
        "files": files,
        "link": elf + "\n" + code,
        "map": (work / "firmware.map").read_text(),
        "error": bad.stderr,
        "script": LINKER,
    }


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as temp:
        data = generate(Path(temp))
    target = ROOT / "src/components/compiler-example.json"
    target.write_text(json.dumps(data, indent=2) + "\n")
    print(target)
