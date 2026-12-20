import { definePreset } from '@anguless/angulux-themes';
import Lux from '@anguless/angulux-themes/lux';

export const AppPreset = definePreset(Lux, {
    components: {
        button: {
            css: ({ dt }) => `
.p-button.p-button-success { background: ${dt('button.success.background')}; }
.p-mine { color: var(--p-primary-color); }
`
        }
    }
});
