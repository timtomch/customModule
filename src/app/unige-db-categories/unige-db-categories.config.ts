export const unigeDbCategoriesConfig = {
    // List of subject codes present in 960$$a for online encyclopedias (enc) and reference works (ore).
        // Codes are associated with a term in the databases subject domains. Only codes explicitely defined
        // here will be displayed.
        baseurl_native : 'dbsearch?query=&tab=jsearch_slot&search_scope=jsearch_scope&offset=0&sortby=title&lang=fr&vid=41SLSP_UGE:VU3_NDE&databases=category,',
        baseurl_add : 'search?tab=LibraryCatalog&search_scope=MyInstitution&mode=advanced&lang=fr&vid=41SLSP_UGE:VU3_NDE&query=lds48,contains,',
        // Host categories that must not be displayed
        excludedCategories: ['Liste AZ'],
        refcode: {
            'Anthropologie': {
                enc: 'ENC_ANT'
            },
            'Biologie': {
                enc: 'ENC_BIO'
            },
            'Français': {
                enc: 'ENC_FRA',
                ore: 'ORE_FRA'
            },
            'Médecine et santé': {
                ore: 'ORE_MED'
            },
            'Sciences économiques': {
                enc: 'ENC_ECO'
            },
            'Sciences sociales': {
                enc: 'ENC_SOC'
            }
        }
}