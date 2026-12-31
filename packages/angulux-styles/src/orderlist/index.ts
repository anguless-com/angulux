export const style = /*css*/ `
    .p-orderlist {
        display: flex;
        gap: dt('orderlist.gap');
    }

    .p-orderlist .p-listbox {
        flex: 1 1 auto;
        min-width: 0;
    }

    .p-orderlist-controls {
        display: flex;
        flex-direction: column;
        justify-content: center;
        gap: dt('orderlist.controls.gap');
    }

    .p-orderlist-stacked {
        flex-direction: column;
    }

    .p-orderlist-stacked .p-orderlist-controls {
        flex-direction: row;
    }

    @media (max-width: 40rem) {
        .p-orderlist {
            flex-direction: column;
        }

        .p-orderlist-controls {
            flex-direction: row;
        }
    }
`;
