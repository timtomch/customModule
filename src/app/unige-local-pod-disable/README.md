# Modifiy the Rapido form for the Geneva POD

The purpose of this component is to modify the Rapido form if the conditions correspond to the Geneva POD, which has been set up to cancel requests between participating Geneva IZs. This POD is the only one that uses a delivery time of 1 day, so we can use this time parameter to disable the "Request" button and display an explanatory message. 

Specifically, once a delivery location has been chosen on the drop down menu, the component checks the value of
`chosenOfferInformation?.offerInformation?.supplyTime`. If it is `== 1`, 
then the label "unige_rapido_pod" is displayed underneath the Rapido form and the "Request" button is disabled.

If the `supplyTime` value is different than 1 or undefined, the form is left as-is.

Regular display for pick-up libraries outside of Geneva:
![Screenshot of the Primo catalogue showing the rapido form without the modifications of this code.](unige-local-pod-disable-displayNONGE.png)

Disabled request for Geneva libraries:
![Screenshot of the Primo catalogue showing the rapido form with the modifications of this code.](unige-local-pod-disable-displayGE.png)


Binding directive: `nde-ngrs-offer-drawer-bottom`

## Usage

### Enable the component

To enable this component, copy it inside your view's `src/app` folder and edit `custom1-module/customComponentMappings.ts` to include the following statements:

```JavaScript
import { UnigeLocalPodDisableComponent } from "../unige-local-pod-disable/unige-local-pod-disable.component";

// Define the map
export const selectorComponentMap = new Map<string, any>([
    ['nde-ngrs-offer-drawer-bottom', UnigeLocalPodDisableComponent]
]);
```

The view code then needs to be compiled using `npm run build` before deployment. 
Refer to the [ExLibris customModule documentation](https://github.com/ExLibrisGroup/customModule) for details.

### Dependencies

This component requires the following labels to be defined in order to properly display text in the correct language.
Any HTML styling is removed upon display, use a CSS rule for the `unige-rapido-pod` class to style the message.

```
ViewIt Labels: unige_rapido_pod

EN : Document available in the Geneva area (see section "Pick up on site at other libraries"): please visit the library to borrow or consult it.
FR : Document disponible sur le Canton de Genève (voir section « Retrait sur place dans d’autres bibliothèques ») : veuillez vous rendre sur place pour l’emprunter ou le consulter.
```

## Known issues

None.

## Changelog

* 2026-12-23 [TG] Released component for internal testing.