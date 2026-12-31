import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TreeNode } from '@anguless/angulux/api';
import { TreeSelectModule } from '@anguless/angulux/treeselect';

@Component({
    selector: 'agl-treeselect-checkbox-doc',
    imports: [FormsModule, TreeSelectModule],
    template: `
        <div class="card card-block">
            <label for="treeselect-folders">Folders</label>
            <agl-treeselect inputId="treeselect-folders" [(ngModel)]="chosen" [options]="folders" selectionMode="checkbox" display="chip" placeholder="Choose folders" [filter]="true" [fluid]="true" />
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
