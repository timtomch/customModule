import { Component, Input, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { Store, createFeatureSelector, createSelector } from '@ngrx/store';
import { AssetsPublicPathDirective } from '../services/assets-public-path.directive';

@Component({
  selector: 'custom-rnv-elphome',
  standalone: true,
  imports: [AssetsPublicPathDirective],
  templateUrl: './rnv-elphome.component.html',
  styleUrls: ['./rnv-elphome.component.scss']
})
export class RnvELPHomeComponent implements OnInit {
  @Input() hostComponent!: any;
  private store = inject(Store);
  private cdr = inject(ChangeDetectorRef);

  ngOnInit() {
    console.log('=== RnvELPHomeComponent Initialization ===');

    console.log('Host component:', this.hostComponent);
  
  }
}
