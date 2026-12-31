import { Injectable } from '@angular/core';
import { style } from '@anguless/angulux-styles/overlaybadge';
import { BaseStyle } from '@anguless/angulux/base';

const classes = {
    root: 'p-overlaybadge'
};

@Injectable()
export class OverlayBadgeStyle extends BaseStyle {
    name = 'overlaybadge';

    style = style;

    classes = classes;
}
