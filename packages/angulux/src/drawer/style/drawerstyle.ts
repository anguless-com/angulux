import { Injectable } from '@angular/core';
import { style as drawer_style } from '@anguless/angulux-styles/drawer';
import { BaseStyle } from '@anguless/angulux/base';

// `transform: none` on .p-drawer below: no transform at rest. The base rule sets
// translate3d(0, 0, 0), and any transform makes the element the containing block of its
// position: fixed descendants, so a dialog opened inside the drawer was laid out in the drawer's
// box, mask included (#257). The enter and leave keyframes still animate transform, from and to
// none. The note is out here because a comment inside the string ships in every bundle.
const style = /*css*/ `
${drawer_style}

/** For AnguluxConfig **/
.p-drawer {
    position: fixed;
    transform: none;
}

.p-drawer-left {
    top: 0;
    left: 0;
    width: 20rem;
    height: 100%;
    border-inline-end-width: 1px;
}

.p-drawer-right {
    top: 0;
    right: 0;
    width: 20rem;
    height: 100%;
    border-inline-start-width: 1px;
}

.p-drawer-top {
    top: 0;
    left: 0;
    width: 100%;
    height: 10rem;
    border-block-end-width: 1px;
}

.p-drawer-bottom {
    bottom: 0;
    left: 0;
    width: 100%;
    height: 10rem;
    border-block-start-width: 1px;
}

.p-drawer-full {
    width: 100%;
    height: 100%;
    top: 0;
    left: 0;
    -webkit-transition: none;
    transition: none;
}

/* Animations */
.p-drawer-enter-left {
    animation-name: p-animate-drawer-enter-left;
}

.p-drawer-leave-left {
    animation-name: p-animate-drawer-leave-left;
}

.p-drawer-enter-right {
    animation-name: p-animate-drawer-enter-right;
}

.p-drawer-leave-right {
    animation-name: p-animate-drawer-leave-right;
}

.p-drawer-enter-top {
    animation-name: p-animate-drawer-enter-top;
}

.p-drawer-leave-top {
    animation-name: p-animate-drawer-leave-top;
}

.p-drawer-enter-bottom {
    animation-name: p-animate-drawer-enter-bottom;
}

.p-drawer-leave-bottom {
    animation-name: p-animate-drawer-leave-bottom;
}

.p-drawer-enter-full {
    animation-name: p-animate-drawer-enter-full;
}

.p-drawer-leave-full {
    animation-name: p-animate-drawer-leave-full;
}

.p-drawer-enter-left, .p-drawer-enter-right, .p-drawer-enter-top, .p-drawer-enter-bottom, .p-drawer-enter-full {
    animation-duration: dt('motion.drawer.enter.duration', '0.5s');
    animation-timing-function: dt('motion.drawer.enter.easing', 'cubic-bezier(0.32, 0.72, 0, 1)');
}

.p-drawer-leave-left, .p-drawer-leave-right, .p-drawer-leave-top, .p-drawer-leave-bottom, .p-drawer-leave-full {
    animation-duration: dt('motion.drawer.leave.duration', '0.5s');
    animation-timing-function: dt('motion.leave.easing', 'cubic-bezier(0.32, 0.72, 0, 1)');
}
`;

const classes = {
    mask: ({ instance }) => ['p-drawer-mask', { [`p-overlay-mask p-overlay-mask-enter-active`]: instance.modal }, { 'p-drawer-full': instance.fullScreen() }],
    root: ({ instance }) => [
        'p-drawer p-component',
        {
            'p-drawer-full': instance.fullScreen(),
            'p-drawer-open': instance.visible
        },
        `p-drawer-${instance.position()}`
    ],
    header: 'p-drawer-header',
    title: 'p-drawer-title',
    pcCloseButton: 'p-drawer-close-button',
    content: 'p-drawer-content',
    footer: 'p-drawer-footer'
};

@Injectable()
export class DrawerStyle extends BaseStyle {
    name = 'drawer';

    style = style;

    classes = classes;
}

/**
 *
 * Drawer is a panel component displayed as an overlay at the edges of the screen.
 *
 * @module drawerstyle
 *
 */
export enum DrawerClasses {
    /**
     * Class name of the mask element
     */
    mask = 'p-drawer-mask',
    /**
     * Class name of the root element
     */
    root = 'p-drawer',
    /**
     * Class name of the header element
     */
    header = 'p-drawer-header',
    /**
     * Class name of the title element
     */
    title = 'p-drawer-title',
    /**
     * Class name of the close button element
     */
    pcCloseButton = 'p-drawer-close-button',
    /**
     * Class name of the content element
     */
    content = 'p-drawer-content'
}

export interface DrawerStyle extends BaseStyle {}
