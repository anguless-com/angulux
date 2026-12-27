import type { ToggleButtonDesignTokens, ToggleButtonTokenSections } from '@anguless/angulux-themes/types/togglebutton';

export const root: ToggleButtonTokenSections.Root = {
    padding: '0.25rem',
    borderRadius: '{form.field.border.radius}',
    gap: '0.5rem',
    fontWeight: '500',
    disabledBackground: '{form.field.disabled.background}',
    disabledBorderColor: '{form.field.disabled.background}',
    disabledColor: '{form.field.disabled.color}',
    invalidBorderColor: '{form.field.invalid.border.color}',
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '{focus.ring.offset}',
        shadow: '{focus.ring.shadow}'
    },
    transitionDuration: '{form.field.transition.duration}',
    sm: {
        fontSize: '{form.field.sm.font.size}',
        padding: '0.25rem'
    },
    lg: {
        fontSize: '{form.field.lg.font.size}',
        padding: '0.25rem'
    }
};

export const icon: ToggleButtonTokenSections.Icon = {
    disabledColor: '{form.field.disabled.color}'
};

/*
 * The label is set in a track, so the padding of a field is shared between the two: a toggle button is as
 * tall as the field beside it in every size, and in a preset that changes the padding of a field. The
 * 0.25rem of the track comes first in the sum: with a reference on the left of a minus, the resolver takes
 * the two paddings for one expression and puts a calc() around both.
 */
export const content: ToggleButtonTokenSections.Content = {
    padding: 'calc(-0.25rem + {form.field.padding.y}) {form.field.padding.x}',
    borderRadius: '{border.radius.sm}',
    checkedShadow: '0px 1px 2px 0px rgba(0, 0, 0, 0.02), 0px 1px 2px 0px rgba(0, 0, 0, 0.04)',
    sm: {
        padding: 'calc(-0.25rem + {form.field.sm.padding.y}) {form.field.sm.padding.x}'
    },
    lg: {
        padding: 'calc(-0.25rem + {form.field.lg.padding.y}) {form.field.lg.padding.x}'
    }
};

export const colorScheme: ToggleButtonTokenSections.ColorScheme = {
    light: {
        root: {
            background: '{surface.100}',
            checkedBackground: '{surface.100}',
            hoverBackground: '{surface.100}',
            borderColor: '{surface.100}',
            color: '{surface.600}',
            hoverColor: '{surface.700}',
            checkedColor: '{surface.900}',
            checkedBorderColor: '{surface.100}'
        },
        content: {
            checkedBackground: '{surface.0}'
        },
        icon: {
            color: '{surface.600}',
            hoverColor: '{surface.700}',
            checkedColor: '{surface.900}'
        }
    },
    dark: {
        root: {
            background: '{surface.950}',
            checkedBackground: '{surface.950}',
            hoverBackground: '{surface.950}',
            borderColor: '{surface.950}',
            color: '{surface.400}',
            hoverColor: '{surface.300}',
            checkedColor: '{surface.0}',
            checkedBorderColor: '{surface.950}'
        },
        content: {
            checkedBackground: '{surface.800}'
        },
        icon: {
            color: '{surface.400}',
            hoverColor: '{surface.300}',
            checkedColor: '{surface.0}'
        }
    }
};

export default {
    root,
    icon,
    content,
    colorScheme
} satisfies ToggleButtonDesignTokens;
