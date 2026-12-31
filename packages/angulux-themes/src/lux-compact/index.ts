import { definePreset } from '@anguless/angulux-styled';
import Lux from '@anguless/angulux-themes/lux';
import type { Preset } from '@anguless/angulux-themes/types';

/*
 * Lux with less padding, for screens that are mostly tables and forms.
 *
 * It is Lux plus the overrides below and nothing else: every colour, radius and shadow is Lux's.
 * A field, a button, a select and a toggle button are 4px shorter than in Lux, an option of a list,
 * an item of a menu and a node of a tree 4px shorter, and a row of a table or a tree table, a header of an
 * accordion or a panel, or a breadcrumb, 8px shorter
 * (e2e/lux-shape.spec.ts, e2e/lux-layers.spec.ts and e2e/invariants-lux-size.spec.ts measure them).
 * The totals depend on the line height of the font; the differences do not. The text size does not change: a field keeps form.field.font.size, and
 * everything else keeps the size of the text around it.
 *
 * Not the default, on purpose. A 32px control and a 28px menu item are comfortable with a mouse and
 * small under a finger, so an application chooses this for the screens where it fits.
 */
export const compact: Preset = {
    semantic: {
        formField: {
            paddingX: '0.625rem',
            paddingY: '0.375rem'
        },
        list: {
            option: {
                padding: '0.25rem 0.5rem'
            }
        },
        navigation: {
            item: {
                padding: '0.4375rem 0.5rem'
            }
        }
    },
    components: {
        accordion: {
            header: {
                padding: '0.875rem 1rem'
            },
            content: {
                padding: '0 1rem 0.875rem 1rem'
            }
        },
        breadcrumb: {
            root: {
                padding: '0.75rem 1rem'
            }
        },
        datatable: {
            header: {
                padding: '0.75rem'
            },
            headerCell: {
                padding: '0.5rem 0.75rem'
            },
            bodyCell: {
                padding: '0.625rem 0.75rem'
            },
            footerCell: {
                padding: '0.5rem 0.75rem'
            },
            footer: {
                padding: '0.75rem'
            }
        },
        panel: {
            header: {
                padding: '0.875rem 1rem'
            },
            toggleableHeader: {
                padding: '0.875rem 1rem'
            },
            content: {
                padding: '0 1rem 0.875rem 1rem'
            },
            footer: {
                padding: '0 1rem 0.875rem 1rem'
            }
        },
        tree: {
            node: {
                padding: '0.125rem 0.5rem'
            }
        },
        treetable: {
            header: {
                padding: '0.75rem'
            },
            headerCell: {
                padding: '0.5rem 0.75rem'
            },
            bodyCell: {
                padding: '0.625rem 0.75rem'
            },
            footerCell: {
                padding: '0.5rem 0.75rem'
            },
            footer: {
                padding: '0.75rem'
            }
        },
        card: {
            body: {
                padding: '1rem'
            }
        }
    }
};

export default definePreset<Preset>(Lux, compact);
