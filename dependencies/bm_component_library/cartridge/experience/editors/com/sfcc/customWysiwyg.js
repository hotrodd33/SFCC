'use strict';

var Resource = require('dw/web/Resource');
var HashMap = require('dw/util/HashMap');

module.exports.init = function (editor) {
    // add some localizations

    var localization = {
        placeholder: 'Add your content here',
        description: 'An advanced HTML editor'
    };

    editor.configuration.put('localization', Object.keys(localization).reduce(function (acc, key) {
        acc.put(key, Resource.msg(key, 'experience.editors.com.sfcc.customWysiwyg', localization[key]));
        return acc;
    }, new HashMap()));

    /**
    // add some resources only required for a lot of unicorns
    if ((editor.configuration.options.config.length + editor.configuration.options.init.length) > 10) {
        editor.resources.styles.push("/experience/editors/com/sfcc/magical-extreme.css");
    }
    */
};
