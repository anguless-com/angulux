import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MenuItem } from '@anguless/angulux/api';
import { DockModule } from '@anguless/angulux/dock';
import { SelectButtonModule } from '@anguless/angulux/selectbutton';

@Component({
    selector: 'agl-dock-position-doc',
    imports: [DockModule, FormsModule, SelectButtonModule],
    template: `
        <div class="card card-block">
            <agl-selectbutton aria-label="Side" [options]="sides" [(ngModel)]="side" [allowEmpty]="false" />
            <div style="position: relative; height: 14rem; margin-top: 1rem">
                <agl-dock ariaLabel="Places" [position]="side" [model]="places" />
            </div>
        </div>
    `
})
export class PositionDoc {
    sides: ('top' | 'right' | 'bottom' | 'left')[] = ['top', 'right', 'bottom', 'left'];
    side: 'top' | 'right' | 'bottom' | 'left' = 'left';
    places: MenuItem[] = [
        { label: 'Home', icon: 'pi pi-home' },
        { label: 'Map', icon: 'pi pi-map' },
        { label: 'Search', icon: 'pi pi-search' }
    ];
}
