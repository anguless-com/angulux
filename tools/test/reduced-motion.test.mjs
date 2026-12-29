import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const styles = join(root, 'packages/angulux-styles/src');
const src = join(root, 'packages/angulux/src');

/**
 * What a stylesheet moves, resizes or scrolls stops for a reader whose system asks for reduced motion (#534).
 *
 * The motion package skips the enter and leave of a layer then, but a `transition` in a stylesheet is out of its reach:
 * the meter of a password, the handle of a switch and the icon of a submenu went on moving, and nothing in a build or a
 * spec said so. Each such rule needs its selector again under `@media (prefers-reduced-motion: reduce)`, in the
 * stylesheet or in the style file of the component. A colour, a shadow and an opacity may go on fading.
 */

const FADES = /^(none|inherit|background(-color)?|color|border(-[a-z-]+)?-color|outline(-color)?|box-shadow|opacity|fill|stroke|visibility)$/;
// They say that work is going on, so they turn for every reader. The last one has no duration, so it moves nothing.
const TURNS = /^(p-progressspinner-|p-progressbar-indeterminate-|p-icon-spin|p-knob-dash-frame)/;
// The same element under another of its classes, which hides it.
const HIDDEN_AS = { '.p-ink-active': '.p-ink' };

/** [the at-rules around it, selector, declarations] of every rule of a stylesheet, its comments and `dt()` calls taken out. */
function rules(css) {
    const out = [];
    const open = [];
    let text = '';
    for (const c of css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\$\{[^}]*\}/g, '').replace(/dt\([^)]*\)/g, '0s')) {
        if (c === '{') {
            open.push(text.trim().replace(/\s+/g, ' '));
            text = '';
        } else if (c === '}') {
            const selector = open.pop();
            if (text.trim()) out.push([open.join(' '), selector, text.split(';').map((d) => d.split(/:(.*)/s).map((s) => s?.trim())).filter(([name]) => name)]);
            text = '';
        } else text += c;
    }
    return out;
}

const list = (selector) => selector.split(/,(?![^(]*\))/).map((s) => s.trim());

/** The transitioned properties of a declaration that are not fades. A shorthand that names none is all of them. */
function moves(name, value) {
    if (name === 'scroll-behavior') return value === 'smooth' ? ['scroll'] : [];
    if (name !== 'transition' && name !== 'transition-property') return [];
    return value.split(/,(?![^(]*\))/).map((part) => part.trim().split(/\s+/)[0]).filter((p) => !FADES.test(p));
}

/** The keyframes of a stylesheet that change more than a colour or an opacity. */
const movingKeyframes = (all) => new Set(all.filter(([at, , d]) => at.includes('@keyframes') && d.some(([name]) => !FADES.test(name))).map(([at]) => at.match(/@keyframes (\S+)/)[1]));

/** What a stylesheet moves with no answer under reduced motion. `own` are the classes Angular animates, not the motion package. */
function unanswered(css, own = new Set()) {
    const all = rules(css);
    const keyframes = movingKeyframes(all);
    const answered = new Set(all.filter(([at]) => at.includes('prefers-reduced-motion: reduce')).flatMap(([, selector]) => list(selector)));
    const missing = [];
    for (const [at, selector, declarations] of all) {
        if (at.includes('@keyframes') || at.includes('prefers-reduced-motion')) continue;
        // A duration with no property is a duration of every property.
        const named = declarations.some(([name]) => name === 'transition' || name === 'transition-property');
        for (const [name, value] of declarations) {
            const every = name === 'transition-duration' && !named ? ['all'] : [];
            const animated = name === 'animation' || name === 'animation-name' ? value.split(/[\s,]+/).filter((word) => keyframes.has(word) && !TURNS.test(word)) : [];
            // The motion package adds these two and takes them off, and skips both under reduced motion.
            const byMotion = /-(enter|leave)(-|$)/.test(selector) && !list(selector).some((s) => own.has(s.slice(1)));
            for (const what of [...moves(name, value), ...every, ...(byMotion ? [] : animated)])
                for (const one of list(selector)) if (!answered.has(one) && !answered.has(HIDDEN_AS[one])) missing.push(`${one} { ${name}: ${what} }`);
        }
    }
    return missing;
}

const walk = (dir) => readdirSync(dir).flatMap((name) => (statSync(join(dir, name)).isDirectory() ? walk(join(dir, name)) : [join(dir, name)]));

/** The classes a component gives Angular to animate with. */
const ownClasses = () => new Set(walk(src).filter((f) => f.endsWith('.ts') && !f.endsWith('.spec.ts')).flatMap((f) => [...readFileSync(f, 'utf8').matchAll(/animate\.(?:enter|leave)\]?["']?\s*[=:]\s*["']+([\w-]+)/g)].map((m) => m[1])));

/** name of a component -> its stylesheet, then the style files of the library that add to it */
function sheets() {
    const out = new Map();
    const add = (name, file) => out.set(name, `${out.get(name) ?? ''}\n${[...readFileSync(file, 'utf8').matchAll(/`([\s\S]*?)`;/g)].map((m) => m[1]).join('\n')}`);
    for (const name of readdirSync(styles)) if (existsSync(join(styles, name, 'index.ts'))) add(name, join(styles, name, 'index.ts'));
    for (const file of walk(src).filter((f) => /\/style\/\w+\.ts$/.test(f))) add(file.split('/style/')[0].split('/').pop(), file);
    return out;
}

test('every rule that moves something stops under reduced motion', () => {
    const own = ownClasses();
    const all = sheets();

    assert.ok(all.size > 60, `${all.size} stylesheets found`);
    assert.ok(own.has('p-message-enter-active') && own.has('p-message-leave-active'), 'the message is animated by Angular');
    const missing = [...all].flatMap(([name, css]) => unanswered(css, own).map((rule) => `${name}: ${rule}`));
    assert.deepEqual(missing, [], `no rule under @media (prefers-reduced-motion: reduce) for:\n${missing.join('\n')}`);
});

test('it finds what #534 is about when the answer is taken away', () => {
    const own = ownClasses();
    const all = sheets();
    const without = (name) => unanswered(all.get(name).replace(/@media \(prefers-reduced-motion: reduce\)/g, '@media (width > 0)'), own);

    assert.deepEqual(new Set(without('password')), new Set(['.p-password-meter-label { transition: width }']));
    assert.ok(without('toggleswitch').includes('.p-toggleswitch-handle { transition: inset-inline-start }'));
    assert.ok(without('tabs').includes('.p-tablist-viewport { scroll-behavior: scroll }'));
    assert.ok(without('tabs').includes('.p-tablist-active-bar { transition: 250ms }'), 'a shorthand with no property is every property');
    assert.ok(without('radiobutton').includes('.p-radiobutton-icon { transition-duration: all }'), 'so is a duration on its own');
    assert.ok(without('message').includes('.p-message-enter-active { animation: p-animate-message-enter }'));
});

test('a fade needs no answer, and neither does what turns to say that work is going on', () => {
    assert.deepEqual(unanswered('.a { transition: background 1s, border-color 1s, opacity 1s; }'), []);
    assert.deepEqual(unanswered('.a { transition: background 1s, transform 1s; }'), ['.a { transition: transform }']);
    assert.deepEqual(unanswered('.a { animation: p-progressspinner-rotate 2s; } @keyframes p-progressspinner-rotate { to { transform: rotate(1turn); } }'), []);
    assert.deepEqual(unanswered('.a { animation: grow 2s; } @keyframes grow { to { width: 1px; } }'), ['.a { animation: grow }']);
    assert.deepEqual(unanswered('.a { animation: dim 2s; } @keyframes dim { to { opacity: 0; } }'), []);
});
