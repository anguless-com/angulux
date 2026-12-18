/**
 * Fails the unit run when a spec leaves an element in <body> that is still there when the run
 * ends, and names the spec.
 *
 * TestBed removes the elements it made for its fixtures, which it finds by their root id, and
 * nothing else. What a component appends to the body itself (a mask, an overlay) is its own to
 * remove, and a host whose id the component wrote over is not found. Such an element stays for
 * every later spec:
 *
 * - MultiSelect hosts created on their own stayed, one of them open and focused, and a DatePicker
 *   spec that checks it takes no focus failed now and then on CI, once in a release run;
 * - a Drawer destroyed while it closed left its mask, which in an application covered the next
 *   page and took every click until a reload.
 *
 * An element is charged to the spec after which it first appeared. Only those still in the
 * document at the end are reported, so one that a component removes a moment later, at the end
 * of an animation for example, does not count.
 *
 * Like spec-helpers.ts, this lives directly under `src/` so that no module claims it.
 */
const atLoad = new Set<Element>(Array.from(document.body.children));
const firstSeenAfter = new Map<Element, string>();

jasmine.getEnv().addReporter({
    specDone(result) {
        for (const element of Array.from(document.body.children)) {
            if (!atLoad.has(element) && !firstSeenAfter.has(element) && !/^root\d+$/.test(element.id)) {
                firstSeenAfter.set(element, result.fullName);
            }
        }
    }
});

afterAll(() => {
    const left = [...firstSeenAfter]
        .filter(([element]) => element.isConnected)
        .map(([element, spec]) => `${spec}: <${element.tagName.toLowerCase()} class="${element.getAttribute('class') ?? ''}">`);
    expect(left).withContext('elements a spec left in <body>').toEqual([]);
});
