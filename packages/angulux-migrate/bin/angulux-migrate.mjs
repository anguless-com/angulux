#!/usr/bin/env node
/**
 * angulux-migrate — shows what migrating a PrimeNG project to angulux would change,
 * and applies it when asked.
 *
 * Usage:
 *   angulux-migrate [path]                report only; writes nothing
 *   angulux-migrate [path] --write        apply it; requires a clean git tree
 *   angulux-migrate [path] --target 23    write the names of angulux 23 (also --target=23); without it,
 *                                         23 once angulux 23 or later is installed, else 22
 *
 * There is no flag that bypasses the clean-tree requirement. The one guarantee a codemod
 * can honestly offer is that its work can be thrown away, and an escape hatch on that is
 * the guarantee being optional.
 */

import { report, EXIT_REFUSED } from '../src/index.mjs';

const args = process.argv.slice(2);
const write = args.includes('--write');

// --target 23, --target=23; a flag without its value is passed on as '' and refused.
let target;
const at = args.indexOf('--target');
if (at !== -1) target = args[at + 1] !== undefined && !args[at + 1].startsWith('-') ? args[at + 1] : '';
const joined = args.find((a) => a.startsWith('--target='));
if (joined) target = joined.slice('--target='.length);

const project = args.find((a, index) => !a.startsWith('-') && !(at !== -1 && index === at + 1)) ?? process.cwd();

const { code, lines } = report(project, { write, target });
const out = code === EXIT_REFUSED ? console.error : console.log;
for (const line of lines) out(line);
process.exit(code);
