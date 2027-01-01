export const style = /*css*/ `
    .p-picklist {
        display: flex;
        gap: dt('picklist.gap');
    }

    .p-picklist-controls {
        display: flex;
        flex-direction: column;
        justify-content: center;
        gap: dt('picklist.controls.gap');
    }

    .p-picklist-list-container {
        flex: 1 1 50%;
        min-width: 0;
    }

    .p-picklist .p-listbox {
        height: 100%;
    }

    .p-picklist-transfer-controls svg.p-button-icon:dir(rtl) {
        rotate: 180deg;
    }

    .p-picklist-stacked {
        flex-direction: column;
    }

    .p-picklist-stacked .p-picklist-controls {
        flex-direction: row;
    }

    .p-picklist-stacked .p-picklist-transfer-controls svg.p-button-icon {
        rotate: 90deg;
    }

    @media (max-width: 40rem) {
        .p-picklist {
            flex-direction: column;
        }

        .p-picklist-controls {
            flex-direction: row;
        }

        .p-picklist .p-picklist-transfer-controls svg.p-button-icon {
            rotate: 90deg;
        }
    }
`;
