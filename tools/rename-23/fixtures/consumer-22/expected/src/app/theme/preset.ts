import { definePreset } from '@anguless/angulux-themes';
import Lux from '@anguless/angulux-themes/lux';

export const AppPreset = definePreset(Lux, {
    components: {
        button: {
            css: ({ dt }) => `
.agl-button.agl-button-success { background: ${dt('button.success.background')}; }
.p-mine { color: var(--agl-primary-color); }
`
        }
    }
});
