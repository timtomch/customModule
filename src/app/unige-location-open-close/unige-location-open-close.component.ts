import { Component, Input, inject } from '@angular/core';
import { AssetsPublicPathDirective } from '../services/assets-public-path.directive';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'custom-unige-location-open-close',
  standalone: true,
  imports: [AssetsPublicPathDirective, TranslateModule],
  templateUrl: './unige-location-open-close.component.html',
  styleUrl: './unige-location-open-close.component.scss'
})
export class UnigeLocationOpenCloseComponent {
  @Input() private hostComponent!: any;
  private readonly translate = inject(TranslateService);
  public displayLocationIcon!: boolean;
  public displayCloseIcon!: boolean;
  private locationCode: string | undefined;
  private libraryCode: string | undefined;
  private closedLocationsList: string[] | undefined;

  ngOnInit() {
    console.log('=== UnigeLocationOpenCloseComponent Initialization ===');
    console.log('Host component:', this.hostComponent);

    this.locationCode = this.hostComponent?.location?.subLocationCode;
    this.libraryCode = this.hostComponent?.location?.organization;
    this.closedLocationsList = this.translate.instant('unige.closed.locations.list').split(',');
    
    this.displayLocationIcon = this.libraryCode == '41SLSP_UGE';
    this.displayCloseIcon = this.closedLocationsList?.includes(this.locationCode || '') || false;
  }

}
