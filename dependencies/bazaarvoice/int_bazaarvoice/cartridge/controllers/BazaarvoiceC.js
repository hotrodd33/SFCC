'use strict';

var currentSitePreferences = require('dw/system/Site').getCurrent();
var Cartridge = currentSitePreferences.getCustomPreferenceValue('bvControllerCartridge').toString();
var app = require(Cartridge + '/cartridge/scripts/app');
var guard = require(Cartridge + '/cartridge/scripts/guard');
/**
 * Controller that renders the home page.
 * Custom: Renamed this controller in order to use SFRA style controller
 *
 * @module controllers/Bazaarvoice
 */
function container() {
    app.getView().render('bv/container/container');
}

/*
 * Export the publicly available controller methods
 */
/** Renders the home page.
 * @see module:controllers/Bazaarvoice-Container */
exports.Container = guard.ensure(['get'], container);
