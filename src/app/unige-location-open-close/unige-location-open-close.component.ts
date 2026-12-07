import { Component, Input } from '@angular/core';
import { AssetsPublicPathDirective } from '../services/assets-public-path.directive';

@Component({
  selector: 'custom-unige-location-open-close',
  standalone: true,
  imports: [AssetsPublicPathDirective],
  templateUrl: './unige-location-open-close.component.html',
  styleUrl: './unige-location-open-close.component.scss'
})
export class UnigeLocationOpenCloseComponent {
  @Input() private hostComponent!: any;
  public displayLocationIcon!: boolean;
  public displayCloseIcon!: boolean;

  ngOnInit() {
    console.log('=== UnigeLocationOpenCloseComponent Initialization ===');
    console.log('Host component:', this.hostComponent);

    this.displayLocationIcon = true;
    this.displayCloseIcon = true;
  }

}
