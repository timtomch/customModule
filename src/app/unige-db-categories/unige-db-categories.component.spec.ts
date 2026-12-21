import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UnigeDBCategoriesComponent } from './unige-db-categories.component';

describe('UnigeDBCategoriesComponent', () => {
  let component: UnigeDBCategoriesComponent;
  let fixture: ComponentFixture<UnigeDBCategoriesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UnigeDBCategoriesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UnigeDBCategoriesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
