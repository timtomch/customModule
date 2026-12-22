import { DOCUMENT } from '@angular/common';
import { Component, Input, NgZone, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { Subscription } from 'rxjs';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'custom-unige-local-pod-disable',
  standalone: true,
  imports: [TranslateModule],
  templateUrl: './unige-local-pod-disable.component.html',
  styleUrl: './unige-local-pod-disable.component.scss'
})
export class UnigeLocalPodDisableComponent {
  private store = inject(Store);
  private document = inject(DOCUMENT);
  private zone = inject(NgZone);
  private latestOfferInfoTime: unknown;
  private storeSubscription?: Subscription;
  private buttonObserver?: MutationObserver;
  public disableLocalPod = false;
  @Input() private hostComponent!: any;

  ngOnInit() {
    console.log('[UnigeLocalPodDisableComponent] Init');
    console.log('Host component:', this.hostComponent);
    console.log('Store:', this.store);
    this.storeSubscription = this.store.subscribe(state => {
      this.latestOfferInfoTime = state['ngrs-general']?.chosenOfferInformation?.offerInformation?.supplyTime;
      console.log('Latest offer info time:', this.latestOfferInfoTime);

      if (this.latestOfferInfoTime == 1) {
        this.disableLocalPod = true;
        this.observeRequestButton();
      } else {
        this.disableLocalPod = false;
        this.buttonObserver?.disconnect();
        this.buttonObserver = undefined;
      }
    });
  }
  ngOnDestroy() {
    this.storeSubscription?.unsubscribe();
    this.buttonObserver?.disconnect();
  }

  private observeRequestButton() {
    if (this.buttonObserver) {
      return;
    }

    this.zone.runOutsideAngular(() => {
      this.buttonObserver = new MutationObserver(() => this.disableRequestButton());
      this.buttonObserver.observe(this.document.documentElement, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['disabled']
      });
      this.disableRequestButton();
    });
  }

  // Selector inspired by slsp-multivolume-request custom component (from central package)
  private disableRequestButton() {
    const btn = this.document.querySelector<HTMLButtonElement>('nde-base-request-form button.submit-btn.mdc-button.mat-mdc-unelevated-button.mat-mdc-button-base');
    if (btn && !btn.disabled) {
      btn.disabled = true;
    }
  }
}
