import { ɵstyleOf } from './styleof';

describe('styleOf', () => {
    it('reads what somebody wrote in a style attribute', () => {
        expect(ɵstyleOf('width: 10rem; --p-gap:2px ;margin-inline-start : 1px 2px;')).toEqual({ width: '10rem', '--p-gap': '2px', 'margin-inline-start': '1px 2px' });
        expect(ɵstyleOf('')).toEqual({});
    });

    it('takes a value whole, with the colons and semicolons in it', () => {
        expect(ɵstyleOf(`background: url(data:image/png;base64,AA==) no-repeat; font-family: "Open Sans", serif; width: calc((1px + 2px) * 2)`)).toEqual({
            background: 'url(data:image/png;base64,AA==) no-repeat',
            'font-family': '"Open Sans", serif',
            width: 'calc((1px + 2px) * 2)'
        });
        expect(ɵstyleOf('color: red !important; top: 0')).toEqual({ color: 'red', top: '0' });
    });

    it('leaves an object as it is', () => {
        const style = { 'width.px': 10 };

        expect(ɵstyleOf(style)).toBe(style);
        expect(ɵstyleOf(null)).toBeNull();
        expect(ɵstyleOf(undefined)).toBeUndefined();
    });
});
