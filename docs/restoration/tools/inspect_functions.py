"""Read recovered Hermes evidence without changing it.

Usage: python3 inspect_functions.py RECOVERY_BUILD_DIR INSTRUCTIONS_JSON ID [ID ...]
The decoded instruction file preserves anonymous closure IDs and full string IDs.
"""
import json
import sys
from pathlib import Path

root = Path(sys.argv[1])
functions = json.loads((root / 'functions.json').read_text())
instructions = json.loads(Path(sys.argv[2]).read_text())
strings = json.loads((root / 'strings-lossless.json').read_text())
objects = json.loads((root / 'literal-objects.json').read_text())
# Embedded CR characters are significant to the disassembler's line numbering.
with (root / 'hermes-disassembly.txt').open(newline='') as source:
    lines = source.read().split('\n')
for argument in sys.argv[3:]:
    index = int(argument)
    function = functions[index]
    print('\nFUNCTION', index, function['name'])
    print('\n'.join(lines[function['line'] - 1:function['endLine']]))
    for instruction in instructions[index]['instructions']:
        opcode, args = instruction['op'], instruction['args']
        if 'CreateClosure' in opcode:
            print('CHILD:', args[-1], functions[args[-1]]['name'])
        elif opcode.startswith('LoadConstString'):
            print('STRING:', repr(strings[args[-1]]))
        elif opcode.startswith('NewObjectWithBuffer'):
            print('OBJECT:', objects.get(':'.join(map(str, args[1:]))))
