import type { DockDesignTokens, DockTokenSections } from '@anguless/angulux-themes/types/dock';

export const root: DockTokenSections.Root = {
    background: '{content.background}',
    borderColor: '{content.border.color}',
    padding: '0.5rem',
    borderRadius: '{border.radius.xl}'
};

export const item: DockTokenSections.Item = {
    borderRadius: '{content.border.radius}',
    padding: '0.5rem',
    size: '3rem',
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '{focus.ring.offset}',
        shadow: '{focus.ring.shadow}'
    }
};

export default {
    root,
    item
} satisfies DockDesignTokens;
