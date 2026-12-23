import { Pipe, PipeTransform, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { UnigeDBCategoriesComponent } from './unige-db-categories.component';

let rejectPipeCreation = false;

@Pipe({ name: 'translate', standalone: true, pure: false })
class FailingTranslatePipe implements PipeTransform {
  constructor(private translate: TranslateService) {
    if (rejectPipeCreation) {
      throw new Error('NG0203');
    }
  }

  transform(key: string): string {
    return this.translate.instant(key);
  }
}

describe('UnigeDBCategoriesComponent', () => {
  let component: UnigeDBCategoriesComponent;
  let fixture: ComponentFixture<UnigeDBCategoriesComponent>;
  let translate: TranslateService;
  const linkedCategories = signal<{ name: string }[]>([]);

  beforeEach(async () => {
    rejectPipeCreation = false;
    linkedCategories.set([]);
    await TestBed.configureTestingModule({
      imports: [UnigeDBCategoriesComponent, TranslateModule.forRoot()]
    })
    .overrideComponent(UnigeDBCategoriesComponent, {
      set: { imports: [FailingTranslatePipe] }
    })
    .compileComponents();

    translate = TestBed.inject(TranslateService);
    translate.setTranslation('fr', {
      dbcategories: { title: 'Catégories', Français: 'Français', Médecine: 'Médecine' },
      unige: { databasesearch: { db: 'Bases de données', dic: 'Dictionnaires', enc: 'Encyclopédies', ore: 'Ouvrages' } }
    });
    translate.use('fr');
    fixture = TestBed.createComponent(UnigeDBCategoriesComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('hostComponent', { linkedCategories });
    fixture.detectChanges();
  });

  it('builds and renders the configured subcategories', () => {
    const french = component.dbOverrideCategories().find(category => category.key === 'Français');
    expect(french?.subcategories.map(subcategory => subcategory.code)).toEqual(['DIC_FRA', 'ENC_FRA', 'ORE_FRA']);

    const summary = Array.from(fixture.nativeElement.querySelectorAll('summary') as NodeListOf<HTMLElement>)
      .find(element => element.textContent?.trim() === 'Français');
    expect(summary?.parentElement?.querySelectorAll('ul > li').length).toBe(4);
  });

  it('updates labels and links without creating translation pipes on a language change', () => {
    const summary = Array.from(fixture.nativeElement.querySelectorAll('summary') as NodeListOf<HTMLElement>)
      .find(element => element.textContent?.trim() === 'Français');
    const details = summary?.parentElement as HTMLDetailsElement;
    details.open = true;

    translate.setTranslation('en', {
      dbcategories: { title: 'Categories', Français: 'French' },
      unige: { databasesearch: { db: 'Databases', dic: 'Dictionaries', enc: 'Encyclopedias', ore: 'Reference works' } }
    });
    rejectPipeCreation = true;
    translate.use('en');
    fixture.detectChanges();

    const french = component.dbOverrideCategories().find(category => category.key === 'Français');
    expect(french?.term).toBe('French');
    expect(french?.url).toContain('&lang=en&');
    expect(french?.subcategories[0].term).toBe('Dictionaries');
    expect(french?.subcategories[0].url).toContain('&lang=en&');
    expect(fixture.nativeElement.querySelector('h3').textContent.trim()).toBe('Categories');
    expect(summary?.textContent?.trim()).toBe('French');
    expect(details.open).toBeTrue();
    expect(details.querySelector('a')?.textContent?.trim()).toBe('Databases');
    expect(details.querySelector('a')?.getAttribute('href')).toContain('&lang=en&');

    linkedCategories.set([{ name: 'New category' }]);
    fixture.detectChanges();
    expect(component.dbOverrideCategories().some(category => category.key === 'New category')).toBeTrue();
  });

  it('updates labels when translations arrive for the current language', () => {
    translate.setTranslation('fr', {
      dbcategories: { title: 'Nouvelles catégories', Français: 'Langue française' },
      unige: { databasesearch: { db: 'Nouvelles bases' } }
    });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('h3').textContent.trim()).toBe('Nouvelles catégories');
    expect(component.dbOverrideCategories().find(category => category.key === 'Français')?.term).toBe('Langue française');
    expect(fixture.nativeElement.querySelector('details a').textContent.trim()).toBe('Nouvelles bases');
  });
});
