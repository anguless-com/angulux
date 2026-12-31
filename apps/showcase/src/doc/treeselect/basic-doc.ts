import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TreeNode } from '@anguless/angulux/api';
import { TreeSelectModule } from '@anguless/angulux/treeselect';

@Component({
    selector: 'agl-treeselect-basic-doc',
    imports: [FormsModule, TreeSelectModule],
    template: `
        <div class="card">
            <label for="treeselect-folder">Folder</label>
            <agl-treeselect inputId="treeselect-folder" [(ngModel)]="folder" [options]="folders" placeholder="Choose a folder" [showClear]="true" />
        </div>
    `
})
export class BasicDoc {
    folder: TreeNode | null = null;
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
