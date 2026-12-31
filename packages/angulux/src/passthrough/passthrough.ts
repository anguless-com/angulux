/** How `usePassThrough` puts two sets of options together. */
export interface PassThroughMergeOptions {
    /** Whether a part that only one of the two sets names keeps its options. */
    mergeSections?: boolean;
    /** Whether the attributes and classes of a part come from both sets. */
    mergeProps?: boolean;
}

/**
 * Puts pass-through options of an application over others, such as the ones of a set of styles.
 * @param pt1 The options to begin from.
 * @param pt2 The ones that go over them.
 * @param ptOptions How the two are put together.
 */
export function usePassThrough<A extends object, B extends object>(pt1: A = {} as A, pt2: B = {} as B, ptOptions?: PassThroughMergeOptions) {
    return {
        _usept: ptOptions,
        originalValue: pt1,
        value: { ...pt1, ...pt2 }
    };
}
