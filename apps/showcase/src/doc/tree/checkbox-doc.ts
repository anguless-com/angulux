import { Component } from '@angular/core';
import { TreeNode } from '@anguless/angulux/api';
import { TreeModule } from '@anguless/angulux/tree';

@Component({
    selector: 'agl-tree-checkbox-doc',
    imports: [TreeModule],
    template: `
        <div class="card card-block">
            <agl-tree ariaLabel="Folders to copy" [value]="folders" selectionMode="checkbox" [(selection)]="chosen" />
        </div>
    `
})
export class CheckboxDoc {
    chosen: TreeNode[] = [];
    folders: TreeNode[] = [
        {
            key: 'work',
            label: 'Work',
            icon: 'pi pi-folder',
            expanded: true,
            children: [
                { key: 'plans', label: 'Plans', icon: 'pi pi-file' },
                { key: 'notes', label: 'Notes', icon: 'pi pi-file' }
            ]
        },
        { key: 'home', label: 'Home', icon: 'pi pi-folder', children: [{ key: 'bills', label: 'Bills', icon: 'pi pi-file' }] },
        { key: 'music', label: 'Music', icon: 'pi pi-folder', children: [{ key: 'songs', label: 'Songs', icon: 'pi pi-file' }] }
    ];
}
