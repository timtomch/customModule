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

  constructor() {
    console.log('RnvELPHomeComponent constructor - hostComponent not yet available');
  }

  ngOnInit() {
    console.log('=== RnvELPHomeComponent Initialization ===');
    
    // Create selector for homepageBGImage
    const selectViewConfig = createFeatureSelector<any>('viewConfig');
    const selectHomepageBGImage = createSelector(
      selectViewConfig,
      (viewConfig: any) => viewConfig?.config?.customization?.homepage?.homepageBGImage
    );
    
    // Subscribe to changes
    this.store.select(selectHomepageBGImage).subscribe(bgImage => {
      console.log('Current homepageBGImage from store:', bgImage);
    });
    
    // Expose for console access
    (window as any).rnvELPComponent = this;
    (window as any).rnvELPStore = this.store;
    console.log('Component exposed to window.rnvELPComponent');
    console.log('Store exposed to window.rnvELPStore');
  }

  changeBackgroundImage(newImagePath: string) {
    console.log('Attempting to change background image to:', newImagePath);
    
    // Try to access and mutate the store state directly
    this.store.subscribe(state => {
      try {
        const storeState = state as any;
        
        // Navigate to the property
        if (storeState?.viewConfig?.config?.customization?.homepage) {
          const oldValue = storeState.viewConfig.config.customization.homepage.homepageBGImage;
          
          // Directly mutate the store state
          storeState.viewConfig.config.customization.homepage.homepageBGImage = newImagePath;
          
          console.log('✓ Store state mutated!');
          console.log('Old value:', oldValue);
          console.log('New value:', storeState.viewConfig.config.customization.homepage.homepageBGImage);
          
          // Trigger change detection in case components are watching
          this.cdr.markForCheck();
          
          // Log to verify the change persisted
          setTimeout(() => {
            this.store.subscribe(updatedState => {
              const updated = (updatedState as any)?.viewConfig?.config?.customization?.homepage?.homepageBGImage;
              console.log('Verified new value in store:', updated);
            });
          }, 100);
        } else {
          console.log('Could not find viewConfig.config.customization.homepage in store state');
        }
      } catch (error) {
        console.error('Error changing background image:', error);
      }
    });
  }

  testChangeBackground() {
    this.changeBackgroundImage('custom/MOCKINST-MOCKVID/assets/homepage/test_background.svg');
  }
}
