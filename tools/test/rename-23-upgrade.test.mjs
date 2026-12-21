import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { MAP_FILE, ROOT } from '../rename-23/map.mjs';

/**
 * The upgrade notes of 23.0.0 (plan T2.16, spec AC-14): every renamed surface of the plan's
 * Contracts table, the 15 inputs and the pass-through keys as the map has them, the peer, the
 * presets, the command and the prefix escape route; written to the rules of the release notes
 * (no hard wraps, no bare angle bracket outside code).
 */

const NOTES = readFileSync(join(ROOT, 'tools/rename-23/UPGRADE-23.md'), 'utf8');
const map = JSON.parse(readFileSync(join(ROOT, MAP_FILE), 'utf8'));

/** The text without its HTML comments, cut out by position; an unclosed comment is an error. */
function withoutComments(text) {
    let kept = '';
    let at = 0;
    for (;;) {
        const open = text.indexOf('<!--', at);
        if (open === -1) return kept + text.slice(at);
        const close = text.indexOf('-->', open + 4);
        if (close === -1) throw new Error('an HTML comment in the notes is never closed');
        kept += text.slice(at, open);
        at = close + 3;
    }
}

/** The notes without the maintainer's comment, the fenced blocks and the code spans. */
const prose = withoutComments(NOTES)
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`[^`\n]*`/g, '');

test('every renamed surface of the contract appears, with its 23 name', () => {
    const pairs = [
        ['`p-<x>`', '`agl-<x>`'],
        ['`--p-<token>`', '`--agl-<token>`'],
        ['`data-p-<x>`', '`data-agl-<x>`'],
        ['`data-p`', '`data-agl`'],
        [`\`${map.styleIdAttribute.from}\``, `\`${map.styleIdAttribute.to}\``],
        [`\`${map.layer.from}\``, `\`${map.layer.to}\``],
        ['`pc<n>`', '`agl<n>`'],
        ['`pn_id_<n>`', '`agl_id_<n>`'],
        ['`pui_id_<n>`', '`agl_id_<n>`'],
        ['`pccolumnfilterbutton`', '`aglcolumnfilterbutton`']
    ];
    for (const [from, to] of pairs) {
        const row = NOTES.split('\n').find((line) => line.startsWith('|') && line.includes(from));
        assert.ok(row, `a row names ${from}`);
        assert.ok(row.includes(to), `the row of ${from} names ${to}`);
    }
    for (const name of Object.keys(map.attributes).filter((a) => a.startsWith('data-pc-'))) {
        assert.ok(NOTES.includes(`\`${name}\``) && NOTES.includes(`\`${map.attributes[name]}\``), name);
    }
});

test('the tables of inputs and pass-through keys are the map, row for row', () => {
    for (const family of ['inputs', 'ptKeys']) {
        for (const [from, to] of Object.entries(map[family])) assert.ok(NOTES.includes(`| \`${from}\` | \`${to}\` |`), `${family}: ${from}`);
    }
    const rows = NOTES.split('\n').filter((line) => /^\| `\$?(?:p|pc)[A-Z]\w*` \| `\$?agl[A-Z]\w*` \|$/.test(line));
    assert.equal(rows.length, Object.keys(map.inputs).length + Object.keys(map.ptKeys).length, 'no row the map does not have');
    assert.match(NOTES, new RegExp(`All ${Object.keys(map.ptKeys).length} names`));
    const keys = Object.keys(map.ptKeys);
    assert.match(NOTES, new RegExp(`pass-through keys that start with \`pc\` \\(${keys.filter((k) => !k.startsWith('$')).length},`));
    assert.match(NOTES, new RegExp(`same kind \\(${keys.filter((k) => k.startsWith('$')).length},`));
});

test('the peer, the presets, the command and the prefix escape route are named', () => {
    for (const needle of ['`@primeuix/themes`', '**Lux**', '**Lux Compact**', 'ng update @anguless/angulux', "options: { prefix: 'p' }", '`--target 23`', "cssLayer: { name: 'primeui' }"]) {
        assert.ok(NOTES.includes(needle), needle);
    }
});

test('written to the rules of the release notes: no bare angle bracket, no hard wrap', () => {
    const tags = [...prose.matchAll(/<\/?([a-z][\w-]*)/gi)].map((m) => m[1]);
    assert.deepEqual([...new Set(tags)].sort(), ['details', 'summary'], 'only the collapsible block is HTML; a name in angle brackets is in a code span or written &lt;x&gt;');
    const lines = withoutComments(NOTES).replace(/```[\s\S]*?```/g, '```').split('\n');
    const isProse = (line) => line.trim() !== '' && !/^(?:\||#|- |<|```)/.test(line);
    for (let i = 0; i + 1 < lines.length; i++) {
        assert.ok(!(isProse(lines[i]) && isProse(lines[i + 1])), `a paragraph wraps after line: ${lines[i].slice(0, 60)}`);
    }
});
