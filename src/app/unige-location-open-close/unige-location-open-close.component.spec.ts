import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UnigeLocationOpenCloseComponent } from './unige-location-open-close.component';

describe('UnigeLocationOpenCloseComponent', () => {
  let component: UnigeLocationOpenCloseComponent;
  let fixture: ComponentFixture<UnigeLocationOpenCloseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UnigeLocationOpenCloseComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UnigeLocationOpenCloseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
