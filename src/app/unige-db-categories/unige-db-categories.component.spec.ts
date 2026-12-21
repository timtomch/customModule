import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';

import { UnigeDBCategoriesComponent } from './unige-db-categories.component';

describe('UnigeDBCategoriesComponent', () => {
  let component: UnigeDBCategoriesComponent;
  let fixture: ComponentFixture<UnigeDBCategoriesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UnigeDBCategoriesComponent, TranslateModule.forRoot()]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UnigeDBCategoriesComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('hostComponent', { linkedCategories: () => [] });
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('builds subcategories for each configured reference work type', () => {
    expect(component.dbOverrideCategories.find(category => category.term === 'Français')?.subcategories).toEqual([
      { term: 'unige.databasesearch.enc', code: 'ENC_FRA' },
      { term: 'unige.databasesearch.ore', code: 'ORE_FRA' }
    ]);
  });

  it('includes only the reference work types configured for a category', () => {
    expect(component.dbOverrideCategories.find(category => category.term === 'Médecine et santé')?.subcategories).toEqual([
      { term: 'unige.databasesearch.ore', code: 'ORE_MED' }
    ]);
  });

  it('renders categories and their nested subcategories', () => {
    const categoryItems: NodeListOf<HTMLLIElement> = fixture.nativeElement.querySelectorAll(
      '.unige-db-categories > ul > li'
    );
    expect(categoryItems.length).toBe(component.dbOverrideCategories.length);
    const frenchCategory = Array.from(categoryItems).find(item => item.firstChild?.textContent?.trim() === 'Français');
    expect(frenchCategory?.querySelectorAll('ul > li').length).toBe(2);
  });
});
