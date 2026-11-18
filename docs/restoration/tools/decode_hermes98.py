"""Decode instruction operands from the preserved build-41 Hermes bytecode.

Usage: decode_hermes98.py main.jsbundle strings-lossless.json functions.json output.json
Uses the adjacent opcode mapping derived from Meta's Hermes BytecodeList.def at
3477757eb2475555cf8d8df24bfb1deb0613880d (Hermes bytecode version 98).
This is an evidence inspection helper, not a JavaScript decompiler.
"""
import json
import struct
import sys
from pathlib import Path

bytecode = Path(sys.argv[1]).read_bytes()
strings = json.loads(Path(sys.argv[2]).read_text())
functions = json.loads(Path(sys.argv[3]).read_text())
opcodes = json.loads(Path(__file__).with_name('opcodes98.json').read_text())
assert struct.unpack_from('<I', bytecode, 8)[0] == 98, 'Only Hermes bytecode 98 is supported'
formats = {'Reg8': 'B', 'UInt8': 'B', 'Reg32': 'I', 'UInt32': 'I', 'UInt16': 'H', 'Addr8': 'b', 'Addr32': 'i', 'Imm32': 'i', 'Double': 'd'}
result = []
for index, function in enumerate(functions):
    first, second, frame, read, write, flags = struct.unpack_from('<IIBBBB', bytecode, 128 + index * 12)
    offset, size, name = first & 0x1ffffff, second & 0x3fff, (second >> 14) & 255
    if flags & 32:
        large = (name << 24) | offset
        offset, params, loops, size, name = struct.unpack_from('<5I', bytecode, large)
    assert strings[name] == function['name'], f'Function name mismatch at {index}'
    cursor, end = offset, offset + size
    decoded = []
    while cursor < end:
        start = cursor
        operation, operands = opcodes[bytecode[cursor]]
        cursor += 1
        arguments = []
        for operand in operands:
            format = '<' + formats[operand]
            arguments.append(struct.unpack_from(format, bytecode, cursor)[0])
            cursor += struct.calcsize(format)
        decoded.append({'offset': start, 'op': operation, 'args': arguments})
    assert cursor == end, f'Function boundary mismatch at {index}'
    result.append({'id': index, 'name': function['name'], 'instructions': decoded})
Path(sys.argv[4]).write_text(json.dumps(result))
print(f'Validated and decoded {len(result)} functions.')
