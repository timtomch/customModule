import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RnvELPHomeComponent } from './rnv-elphome.component';

describe('RnvELPHomeComponent', () => {
  let component: RnvELPHomeComponent;
  let fixture: ComponentFixture<RnvELPHomeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RnvELPHomeComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RnvELPHomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
