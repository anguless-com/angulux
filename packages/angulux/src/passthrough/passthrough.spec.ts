import { usePassThrough } from './passthrough';

describe('usePassThrough', () => {
    it('puts options over others, and says how the two go together', () => {
        const preset = { button: { root: 'one' }, panel: { root: 'two' } };
        const options = { mergeSections: true, mergeProps: false };

        expect(usePassThrough(preset, { panel: { root: 'three' } }, options)).toEqual({
            _usept: options,
            originalValue: preset,
            value: { button: { root: 'one' }, panel: { root: 'three' } }
        });
    });
});
