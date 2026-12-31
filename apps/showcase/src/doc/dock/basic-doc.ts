import { Component } from '@angular/core';
import { MenuItem } from '@anguless/angulux/api';
import { DockModule } from '@anguless/angulux/dock';

@Component({
    selector: 'agl-dock-basic-doc',
    imports: [DockModule],
    template: `
        <div class="card card-block" style="position: relative; height: 14rem">
            <agl-dock ariaLabel="Programs" [model]="programs" />
        </div>
    `
})
export class BasicDoc {
    programs: MenuItem[] = [
        { label: 'Files', icon: 'pi pi-folder' },
        { label: 'Mail', icon: 'pi pi-envelope', badge: '3' },
        { label: 'Photos', icon: 'pi pi-image' },
        { label: 'Settings', icon: 'pi pi-cog' }
    ].map((item) => ({ ...item, tooltipOptions: { tooltipLabel: item.label, tooltipPosition: 'top' as const } }));
}
