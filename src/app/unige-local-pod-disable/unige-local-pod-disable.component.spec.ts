import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UnigeLocalPodDisableComponent } from './unige-local-pod-disable.component';

describe('UnigeLocalPodDisableComponent', () => {
  let component: UnigeLocalPodDisableComponent;
  let fixture: ComponentFixture<UnigeLocalPodDisableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UnigeLocalPodDisableComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UnigeLocalPodDisableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
