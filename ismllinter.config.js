// Please check all available configurations and rules
// at https://www.npmjs.com/package/isml-linter.

const config = {
    "rootDir": "./cartridges",
    "ignore": [
        "app_b2b",
        "app_b2b2c",
        "app_dti",
        "app_irishsetter",
        "app_marketing_tiles",
        "app_rws",
        "app_vasque",
        "int_gtm_sfra",
        "int_order_dynamics",
        "int_silverpop",
        "int_ups",
        "int_vertex"
    ],
    'rules': {

        // Line by line rules;
        // 'enforce-isprint'  : {}, // Known issue, will be fixed on v6.0.0;
        'enforce-require'     : {},
        'no-br'               : {},
        'no-git-conflict'     : {},
        'no-import-package'   : {},
        'no-inline-style'     : {},
        // 'no-isscript'         : {},
        'no-space-only-lines' : {},
        'no-tabs'             : {},
        'no-trailing-spaces'  : {},
        'max-lines'           : {},

        // Tree rules;
        'indent'               : {},
        'no-redundant-context' : {},
        'leading-iscontent'    : {},
        'max-depth'            : { value: 20 },
        'no-embedded-isml'     : {},
        'no-hardcode'          : {},
        'no-require-in-loop'   : {},
        'one-element-per-line' : {
            except: ['iscomment']
        },
        'leading-iscache'      : {},
        'no-deprecated-attrs'  : {},
        'contextual-attrs'     : {},
        'custom-tags'          : {},
        // 'eslint-to-isscript'   : {},
        // 'no-iselse-slash'      : {},
        'empty-eof'            : {},
        // 'align-isset'          : {},
        'disallow-tags'        : {
            // values : ['isscript', 'br', 'style', 'iframe']
        },
        'enforce-security'     : {},
        'strict-void-elements' : {},

        // Other
        // 'lowercase-filename' : {}
    }
};

module.exports = config;
