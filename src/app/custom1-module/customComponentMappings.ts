import { UnigeLocationOpenCloseComponent } from "../unige-location-open-close/unige-location-open-close.component";
import { UnigeDBCategoriesComponent } from "../unige-db-categories/unige-db-categories.component";
import { UnigeChangeLanguageOrderComponent } from "../unige-change-language-order/unige-change-language-order.component";

// Define the map
export const selectorComponentMap = new Map<string, any>([
    ['nde-location-bottom', UnigeLocationOpenCloseComponent],
    ['nde-categories', UnigeDBCategoriesComponent],
    ['nde-language-selector-presenter-after', UnigeChangeLanguageOrderComponent]
]);
