import { uuid } from '@anguless/angulux-utils';

export var lastId = 0;

/**
 * An id for an element, `pn_id_` and a number by default.
 *
 * The number comes from the same counter as `uuid` of `@anguless/angulux-utils`, which most components use for their
 * ids with the same prefix. It had a counter of its own, so the two handed out the same id: on a page with a Table
 * whose caption has an id (from `uuid`) and a column filter menu (from this), both were `pn_id_7`.
 */
export function UniqueComponentId(prefix = 'pn_id_') {
    lastId++;

    return uuid(prefix);
}
