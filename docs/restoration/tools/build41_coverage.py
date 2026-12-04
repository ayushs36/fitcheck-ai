"""Index recognized app modules and every nested Hermes function without executing the app.

Usage: python3 build41_coverage.py BUILD_DIR INSTRUCTIONS_JSON OUTPUT_JSON
The reviewed factory map is ../build41-module-map.json. This is a structural
navigation aid, not a decompiler, feature count or proof of semantic parity.
The instruction input can be regenerated with decode_hermes98.py.
"""
import hashlib
import json
import sys
from pathlib import Path


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main():
    build, instruction_path, output = map(Path, sys.argv[1:])
    functions_path = build / 'functions.json'
    functions = json.loads(functions_path.read_text())
    instructions = json.loads(instruction_path.read_text())
    map_path = Path(__file__).resolve().parent.parent / 'build41-module-map.json'
    mappings = json.loads(map_path.read_text())
    source_root = Path(__file__).resolve().parents[3]
    assert len(instructions) == len(functions) == 16170, 'Expected build 41 function count'
    edges = {}
    for index, (function, decoded) in enumerate(zip(functions, instructions)):
        assert function['id'] == decoded['id'] == index
        assert function['name'] == decoded['name']
        # These opcodes end with a function ID (including long-index variants).
        children = {i['args'][-1] for i in decoded['instructions'] if i['op'].startswith(
            ('CreateClosure', 'CreateGenerator', 'CreateBaseClass', 'CreateDerivedClass'))}
        assert all(isinstance(c, int) and 0 <= c < len(functions) for c in children)
        edges[index] = children

    def descendants(root):
        seen, todo = set(), [root]
        while todo:
            current = todo.pop()
            if current in seen:
                continue
            seen.add(current)
            todo.extend(edges[current] - seen)
        return seen

    all_reachable = descendants(0)
    rows, selected = [], set()
    roots = {m['factoryFunctionId'] for m in mappings}
    assert len(roots) == len(mappings)
    for mapping in mappings:
        root = mapping['factoryFunctionId']
        assert root in edges[0], 'Expected a top-level registered factory'
        assert functions[root]['name'] == '', 'Expected anonymous module factory'
        owned = descendants(root)
        assert not (owned & selected), 'Unexpected shared function ownership'
        selected.update(owned)
        paths = mapping['sourcePaths']
        assert all((source_root / path).is_file() for path in paths)
        literals = sorted({i['args'][-1] for fid in owned for i in instructions[fid]['instructions']
                           if i['op'].startswith('LoadConstString')})
        rows.append({**mapping, 'functionCount': len(owned),
                     'anonymousOrGeneratedCount': sum(not functions[n]['name'] or functions[n]['name'].startswith('?anon_') for n in owned),
                     'directStringIds': literals,
                     'functions': [{k: functions[n][k] for k in ['id', 'name', 'kind', 'line', 'endLine']} for n in sorted(owned)]})
    report = {
        'target': 'TestFlight 1.3.5 (41)',
        'scope': 'Reviewed first-party factory selection plus all transitive closure/generator/class function definitions. Module membership is not runtime call coverage or behavioral verification.',
        'inputHashes': {'functions': sha(functions_path), 'instructions': sha(instruction_path), 'moduleMap': sha(map_path)},
        'totalIndexedFunctions': len(functions),
        'reachableFromGlobalDefinitions': len(all_reachable),
        'functionIdsNotReachableFromGlobalDefinitions': sorted(set(range(len(functions))) - all_reachable),
        'recognizedAppFactories': len(rows),
        'recognizedAppFunctionsIncludingGenerated': len(selected),
        'otherFunctionCount': len(functions) - len(selected),
        'otherFunctionsDisposition': 'Retained in the full original index/disassembly; mostly runtime/dependencies. The absence of additional unidentified app logic is not proven.',
        'modules': rows,
    }
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(report, indent=2) + '\n')
    print(json.dumps({k: v for k, v in report.items() if k not in ['modules', 'inputHashes']}))


if __name__ == '__main__':
    main()
