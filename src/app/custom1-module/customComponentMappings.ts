import { UnigeLocationOpenCloseComponent } from "../unige-location-open-close/unige-location-open-close.component";
import { UnigeDBCategoriesComponent } from "../unige-db-categories/unige-db-categories.component";

// Define the map
export const selectorComponentMap = new Map<string, any>([
    ['nde-location-bottom', UnigeLocationOpenCloseComponent],
    ['nde-categories-top', UnigeDBCategoriesComponent]
]);
