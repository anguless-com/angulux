import type { SliderDesignTokens, SliderTokenSections } from '@anguless/angulux-themes/types/slider';

export const root: SliderTokenSections.Root = {
    transitionDuration: '{transition.duration}'
};

export const track: SliderTokenSections.Track = {
    borderRadius: '{content.border.radius}',
    size: '3px'
};

export const range: SliderTokenSections.Range = {
    background: '{primary.color}'
};

export const handle: SliderTokenSections.Handle = {
    width: '20px',
    height: '20px',
    borderRadius: '50%',
    background: '{primary.color}',
    hoverBackground: '{primary.hover.color}',
    content: {
        borderRadius: '50%',
        hoverBackground: '{content.background}',
        width: '16px',
        height: '16px',
        shadow: '0px 0.5px 0px 0px rgba(0, 0, 0, 0.08), 0px 1px 1px 0px rgba(0, 0, 0, 0.14)'
    },
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '{focus.ring.offset}',
        shadow: '{focus.ring.shadow}'
    }
};

export const colorScheme: SliderTokenSections.ColorScheme = {
    light: {
        track: {
            background: '{surface.300}'
        },
        handle: {
            content: {
                background: '{surface.0}'
            }
        }
    },
    dark: {
        track: {
            background: '{surface.700}'
        },
        handle: {
            content: {
                background: '{surface.900}'
            }
        }
    }
};

export default {
    root,
    track,
    range,
    handle,
    colorScheme
} satisfies SliderDesignTokens;
