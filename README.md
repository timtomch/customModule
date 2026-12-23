# swisscovery UNIGE VU3 NDE

This repository contains the code for the Primo NDE **development** view of swisscovery UNIGE interface. This view is publicly accessible
[on our sandbox](https://slsp-unige-psb.primo.exlibrisgroup.com/nde/home?vid=41SLSP_UGE:VU3_NDE).

This view is intended to be used while inheriting the customizations of the SLSP Central Package, including styling.
However, custom components will work independently of the central package unless noted otherwise. 
If used without the central package, CSS styling may need to be adapted.

## Local customizations
The following components have been customized or developed specifically for UNIGE. 
Refer to the README inside each of them for more documentation on how they work.

* [Display open/closed stacks notice in Primo](src/app/unige-location-open-close) (adapted from USI)
* [Rebuild category browse menu on databases list](src/app/unige-db-categories/)
* [Modifiy the Rapido form for the Geneva POD](src/app/unige-local-pod-disable/)
* [Only display French and English on the languages dropdown menu](src/app/unige-change-language-order/) (override of the SLSP central package)
* Display latest library news on Primo landing page - IN DEVELOPMENT
* Autofill blank ILL form using openURL parameters - IN DEVELOPMENT
* Off-campus message for subscribed resources - IN DEVELOPMENT
* E-mail feedback prompt for e-resources access issues - IN DEVELOPMENT

### Contributors
 * Thomas Guignard (thomas@tgconsulting.ca)
 * Pablo Iriarte (pablo.iriarte@unige.ch)
 * Eric Silva Quintana (eric.silvaquintana@unige.ch)