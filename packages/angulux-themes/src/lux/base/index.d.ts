/**
 *
 * Lux Base Tokens
 *
 * @module base
 *
 */
import type { ColorScale } from '@anguless/angulux-styled';

/**
 * Design Token Sections
 */
export declare namespace LuxBaseTokenSections {
    interface Primitive {
        borderRadius?: {
            none?: string;
            xs?: string;
            sm?: string;
            md?: string;
            lg?: string;
            xl?: string;
        };
        emerald?: ColorScale;
        green?: ColorScale;
        lime?: ColorScale;
        red?: ColorScale;
        orange?: ColorScale;
        amber?: ColorScale;
        yellow?: ColorScale;
        teal?: ColorScale;
        cyan?: ColorScale;
        sky?: ColorScale;
        blue?: ColorScale;
        indigo?: ColorScale;
        violet?: ColorScale;
        purple?: ColorScale;
        fuchsia?: ColorScale;
        pink?: ColorScale;
        rose?: ColorScale;
        slate?: ColorScale;
        gray?: ColorScale;
        zinc?: ColorScale;
        neutral?: ColorScale;
        stone?: ColorScale;
    }

    interface Semantic {
        transitionDuration?: string;
        focusRing?: {
            width?: string;
            style?: string;
            color?: string;
            offset?: string;
            shadow?: string;
        };
        disabledOpacity?: string;
        iconSize?: string;
        anchorGutter?: string;
        primary?: ColorScale;
        formField?: {
            fontSize?: string;
            paddingX?: string;
            paddingY?: string;
            sm?: {
                fontSize?: string;
                paddingX?: string;
                paddingY?: string;
            };
            lg?: {
                fontSize?: string;
                paddingX?: string;
                paddingY?: string;
            };
            borderRadius?: string;
            focusRing?: {
                width?: string;
                style?: string;
                color?: string;
                offset?: string;
                shadow?: string;
            };
            transitionDuration?: string;
        };
        list?: {
            padding?: string;
            gap?: string;
            header?: {
                padding?: string;
            };
            option?: {
                padding?: string;
                borderRadius?: string;
            };
            optionGroup?: {
                padding?: string;
                fontWeight?: string;
            };
        };
        content?: {
            borderRadius?: string;
        };
        mask?: {
            transitionDuration?: string;
        };
        /**
         * How the floating layers come and go. A layer arrives on `enterEasing`, which decelerates,
         * and leaves on `leaveEasing`, which accelerates, in a shorter time than it took to arrive.
         * `overlay` is a panel anchored to a control (select, menu, popover, date picker), `modal` a
         * dialog, `drawer` a drawer, and `mask` the dimmed page behind a modal layer as it clears.
         * Lux applies them in its own CSS, so they reach a preset built on Lux; under any other
         * preset each layer keeps the timing of its component's style.
         */
        motion?: {
            enterEasing?: string;
            leaveEasing?: string;
            overlay?: {
                enterDuration?: string;
                leaveDuration?: string;
            };
            modal?: {
                enterDuration?: string;
                leaveDuration?: string;
            };
            drawer?: {
                enterDuration?: string;
                leaveDuration?: string;
                enterEasing?: string;
            };
            mask?: {
                leaveDuration?: string;
            };
        };
        navigation?: {
            list?: {
                padding?: string;
                gap?: string;
            };
            item?: {
                padding?: string;
                borderRadius?: string;
                gap?: string;
            };
            submenuLabel?: {
                padding?: string;
                fontWeight?: string;
            };
            submenuIcon?: {
                size?: string;
            };
        };
        overlay?: {
            select?: {
                borderRadius?: string;
                shadow?: string;
            };
            popover?: {
                borderRadius?: string;
                padding?: string;
                shadow?: string;
            };
            modal?: {
                borderRadius?: string;
                padding?: string;
                shadow?: string;
            };
            navigation?: {
                shadow?: string;
            };
        };
        colorScheme?: {
            light?: {
                surface?: ColorScale;
                primary?: {
                    color?: string;
                    contrastColor?: string;
                    hoverColor?: string;
                    activeColor?: string;
                };
                highlight?: {
                    background?: string;
                    focusBackground?: string;
                    color?: string;
                    focusColor?: string;
                };
                mask?: {
                    background?: string;
                    color?: string;
                };
                formField?: {
                    background?: string;
                    disabledBackground?: string;
                    filledBackground?: string;
                    filledHoverBackground?: string;
                    filledFocusBackground?: string;
                    borderColor?: string;
                    hoverBorderColor?: string;
                    focusBorderColor?: string;
                    invalidBorderColor?: string;
                    color?: string;
                    disabledColor?: string;
                    placeholderColor?: string;
                    invalidPlaceholderColor?: string;
                    floatLabelColor?: string;
                    floatLabelFocusColor?: string;
                    floatLabelActiveColor?: string;
                    floatLabelInvalidColor?: string;
                    iconColor?: string;
                    shadow?: string;
                };
                text?: {
                    color?: string;
                    hoverColor?: string;
                    mutedColor?: string;
                    hoverMutedColor?: string;
                };
                content?: {
                    background?: string;
                    hoverBackground?: string;
                    borderColor?: string;
                    color?: string;
                    hoverColor?: string;
                };
                overlay?: {
                    /**
                     * The colours of the shadows of `semantic.overlay`: the thin one at the edge, the wide one
                     * under a panel, and the wide one under a dialog or a drawer. A dark page needs them far
                     * stronger: a panel has the fill of the card or the dialog it opens over.
                     */
                    shade?: {
                        near?: string;
                        far?: string;
                        modal?: string;
                    };
                    select?: {
                        background?: string;
                        borderColor?: string;
                        color?: string;
                    };
                    popover?: {
                        background?: string;
                        borderColor?: string;
                        color?: string;
                    };
                    modal?: {
                        background?: string;
                        borderColor?: string;
                        color?: string;
                    };
                };
                list?: {
                    option?: {
                        focusBackground?: string;
                        selectedBackground?: string;
                        selectedFocusBackground?: string;
                        color?: string;
                        focusColor?: string;
                        selectedColor?: string;
                        selectedFocusColor?: string;
                        icon?: {
                            color?: string;
                            focusColor?: string;
                        };
                    };
                    optionGroup?: {
                        background?: string;
                        color?: string;
                    };
                };
                navigation?: {
                    item?: {
                        focusBackground?: string;
                        activeBackground?: string;
                        color?: string;
                        focusColor?: string;
                        activeColor?: string;
                        icon?: {
                            color?: string;
                            focusColor?: string;
                            activeColor?: string;
                        };
                    };
                    submenuLabel?: {
                        background?: string;
                        color?: string;
                    };
                    submenuIcon?: {
                        color?: string;
                        focusColor?: string;
                        activeColor?: string;
                    };
                };
            };
            dark?: {
                surface?: ColorScale;
                primary?: {
                    color?: string;
                    contrastColor?: string;
                    hoverColor?: string;
                    activeColor?: string;
                };
                highlight?: {
                    background?: string;
                    focusBackground?: string;
                    color?: string;
                    focusColor?: string;
                };
                mask?: {
                    background?: string;
                    color?: string;
                };
                formField?: {
                    background?: string;
                    disabledBackground?: string;
                    filledBackground?: string;
                    filledHoverBackground?: string;
                    filledFocusBackground?: string;
                    borderColor?: string;
                    hoverBorderColor?: string;
                    focusBorderColor?: string;
                    invalidBorderColor?: string;
                    color?: string;
                    disabledColor?: string;
                    placeholderColor?: string;
                    invalidPlaceholderColor?: string;
                    floatLabelColor?: string;
                    floatLabelFocusColor?: string;
                    floatLabelActiveColor?: string;
                    floatLabelInvalidColor?: string;
                    iconColor?: string;
                    shadow?: string;
                };
                text?: {
                    color?: string;
                    hoverColor?: string;
                    mutedColor?: string;
                    hoverMutedColor?: string;
                };
                content?: {
                    background?: string;
                    hoverBackground?: string;
                    borderColor?: string;
                    color?: string;
                    hoverColor?: string;
                };
                overlay?: {
                    /**
                     * The colours of the shadows of `semantic.overlay`: the thin one at the edge, the wide one
                     * under a panel, and the wide one under a dialog or a drawer. A dark page needs them far
                     * stronger: a panel has the fill of the card or the dialog it opens over.
                     */
                    shade?: {
                        near?: string;
                        far?: string;
                        modal?: string;
                    };
                    select?: {
                        background?: string;
                        borderColor?: string;
                        color?: string;
                    };
                    popover?: {
                        background?: string;
                        borderColor?: string;
                        color?: string;
                    };
                    modal?: {
                        background?: string;
                        borderColor?: string;
                        color?: string;
                    };
                };
                list?: {
                    option?: {
                        focusBackground?: string;
                        selectedBackground?: string;
                        selectedFocusBackground?: string;
                        color?: string;
                        focusColor?: string;
                        selectedColor?: string;
                        selectedFocusColor?: string;
                        icon?: {
                            color?: string;
                            focusColor?: string;
                        };
                    };
                    optionGroup?: {
                        background?: string;
                        color?: string;
                    };
                };
                navigation?: {
                    item?: {
                        focusBackground?: string;
                        activeBackground?: string;
                        color?: string;
                        focusColor?: string;
                        activeColor?: string;
                        icon?: {
                            color?: string;
                            focusColor?: string;
                            activeColor?: string;
                        };
                    };
                    submenuLabel?: {
                        background?: string;
                        color?: string;
                    };
                    submenuIcon?: {
                        color?: string;
                        focusColor?: string;
                        activeColor?: string;
                    };
                };
            };
        };
    }
}

/**
 *
 * _Lux Base Tokens_
 *
 * @group presets/lux
 * @module base
 *
 */
export interface LuxBaseDesignTokens {
    primitive?: LuxBaseTokenSections.Primitive;
    semantic?: LuxBaseTokenSections.Semantic;
}

declare const primitive: LuxBaseTokenSections.Primitive;
declare const semantic: LuxBaseTokenSections.Semantic;
declare const _default: {
    primitive: LuxBaseTokenSections.Primitive;
    semantic: LuxBaseTokenSections.Semantic;
};

export { _default as default, primitive, semantic };
