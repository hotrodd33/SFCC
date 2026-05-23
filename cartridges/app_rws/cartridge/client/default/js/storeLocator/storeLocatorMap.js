/* global google map */
'use strict';

var storeLocatorLazyload = require('./storeLocatorLazyload');

/**
 * Creates a custom store marker icon element.
 * @param {Object} store - Store data object.
 * @param {number} markerIndex - Index of the marker.
 * @returns {HTMLElement} The marker icon element.
 */
function createStoreMarkerIcon(store, markerIndex) {
    var markerDiv = document.createElement("div");
    var span = document.createElement('span');
    var spanIndex = document.createElement('span');

    markerDiv.className = store.jsFilters;
    markerDiv.className += ' js-store-id-' + store.id;
    markerDiv.className += ' js-lazy-store';

    span.className = ' store-locator__' + store.icon;
    span.appendChild(spanIndex);
    markerDiv.appendChild(span);

    return markerDiv;
}

/**
 * Custom overlay for store marker.
 * @constructor
 * @param {google.maps.LatLng} position - Marker position.
 * @param {HTMLElement} content - Marker content element.
 * @param {google.maps.InfoWindow} infoWindow - InfoWindow instance.
 * @param {Object} store - Store data object.
 * @param {google.maps.Map} map - Google Map instance.
 */
function StoreMarkerOverlay(position, content, infoWindow, store, map) {
    this.position = position;
    this.content = content;
    this.id = store.id;
    this.infoWindow = infoWindow;
    this.map = map;
    this.div = null;
}

/**
 * Loads and returns the HTML for a store's details, using lazy loading if necessary.
 * @async
 * @param {string|number} storeID - The store's ID.
 * @returns {Promise<string>} The HTML content for the store.
 */
async function getStoreDetailsHtml(storeID) {
    var $el = $('.js-store-locator-results .js-store-id-' + storeID);
    if ($el.hasClass('js-lazy-store')) {
        var newContent = await storeLocatorLazyload.loadLazyStoreHtml($el);
        return newContent.html();
    }
    return $el.html();
}

StoreMarkerOverlay.prototype = new google.maps.OverlayView();
StoreMarkerOverlay.prototype.onAdd = function() {
    var self = this;
    this.div = document.createElement('div');
    this.div.className = 'custom-overlay';
    this.div.appendChild(this.content);

    this.div.addEventListener('click', async function() {
        var content = await getStoreDetailsHtml(self.id);
        self.infoWindow.setContent(content);
        self.infoWindow.setPosition(self.position);
        self.infoWindow.open(self.map);
    });

    this.getPanes().overlayImage.appendChild(this.div);
};
StoreMarkerOverlay.prototype.draw = function() {
    var projection = this.getProjection();
    var point = projection.fromLatLngToDivPixel(this.position);
    if (point && this.div) {
        this.div.style.left = point.x + 'px';
        this.div.style.top = point.y + 'px';
        this.div.style.position = 'absolute';
    }
};
StoreMarkerOverlay.prototype.onRemove = function() {
    if (this.div) {
        this.div.parentNode.removeChild(this.div);
        this.div = null;
    }
};

/**
 * Adds a custom store marker overlay to the map.
 * @param {google.maps.Map} map - Google Map instance.
 * @param {Object} store - Store data object.
 * @param {google.maps.LatLng} position - Marker position.
 * @param {number} markerIndex - Index of the marker.
 * @param {google.maps.InfoWindow} infoWindow - InfoWindow instance.
 * @returns {StoreMarkerOverlay} The overlay instance.
 */
function addStoreMarkerOverlay(map, store, position, markerIndex, infoWindow) {
    var content = createStoreMarkerIcon(store, markerIndex);
    var overlay = new StoreMarkerOverlay(position, content, infoWindow, store, map);
    overlay.setMap(map);
    return overlay;
}

/**
 * Adds all store markers to the map.
 * @param {google.maps.Map} map - Google Map instance.
 * @param {Array<Object>} storeLocations - Array of store location objects.
 * @param {google.maps.InfoWindow} infoWindow - InfoWindow instance.
 */
function addStoreMarkers(map, storeLocations, infoWindow) {
    $.each(storeLocations, function (markerIndex, store) {
        var position = new google.maps.LatLng(store.lat, store.lng);
        addStoreMarkerOverlay(map, store, position, markerIndex, infoWindow);
    });
}

/**
 * Creates and returns a styled Google Map instance.
 * @param {jQuery} $mapContainer - jQuery object for the map container element.
 * @returns {google.maps.Map} The Google Map instance.
 */
function createGoogleMap($mapContainer) {
    const MAP_STYLE_SETTINGS = [
        {
            featureType: "poi.business",
            stylers: [{ visibility: "off" }]
        }
    ];
    const MAP_OPTIONS = {
        scrollwheel: false,
        zoom: 10,
        minZoom: 6,
        maxZoom: 18,
        mapId: 'default',
        mapTypeControl: false,
        fullscreenControl: false,
        streetViewControl: false
    };

    const map = new google.maps.Map($mapContainer[0], MAP_OPTIONS);
    map.mapTypes.set('default', new google.maps.StyledMapType(MAP_STYLE_SETTINGS));
    return map;
}

/**
 * Ensures a given LatLng is visible on the map while keeping the center unchanged.
 * @param {google.maps.Map} map - Google Map instance.
 * @param {google.maps.LatLng} centerLatLng - Center LatLng.
 * @param {google.maps.LatLng} storeLatLng - Store LatLng to ensure visibility.
 */
function ensureLatLngVisibleKeepCenter(map, centerLatLng, storeLatLng) {
    const bounds = new google.maps.LatLngBounds();
    bounds.extend(centerLatLng);
    bounds.extend(storeLatLng);

    google.maps.event.addListenerOnce(map, 'bounds_changed', function() {
        const zoom = map.getZoom();
        map.setCenter(centerLatLng);
        map.setZoom(zoom);
    });

    map.fitBounds(bounds);
}

/**
 * Draws a marker for the current location and ensures both center and store are visible.
 * @param {google.maps.Map} map - Google Map instance.
 * @param {google.maps.LatLng} centerLatLng - Center LatLng.
 * @param {google.maps.LatLng} storeLatLng - Store LatLng.
 */
function addCurrentLocation(map, centerLatLng, storeLatLng) {
    new google.maps.marker.AdvancedMarkerElement({
        position: { lat: centerLatLng.lat(),  lng: centerLatLng.lng() },
        map: map,
        title: "Current Location"
    });

    ensureLatLngVisibleKeepCenter(map, centerLatLng, storeLatLng);
}

/**
 * Attaches event listeners to the map, including the 'idle' event to trigger filter updates.
 * @param {google.maps.Map} map - Google Map instance.
 */
function attachMapEventListeners(map) {
    map.addListener("idle", function() {
        $('body').trigger('update:filters');
    });
}

/**
 * Runs logic when the map is ready and overlays are present.
 * @param {Object} data - Data object containing stores, showMap, lat, long, etc.
 */
function runWhenMapReady(data) {
    function handler() {
        if (data.stores && data.showMap) {
            var lat = data.lat;
            var long = data.long;
            var store = data.stores[5];
            var centerLatLng = new google.maps.LatLng(lat, long);
            var storeLatLng = new google.maps.LatLng(store.lat, store.lng);

            window.map.setCenter(centerLatLng);
            addCurrentLocation(window.map, centerLatLng, storeLatLng);
        }
    }

    if (window.map) {
        if (window.map.getDiv().querySelectorAll('.custom-overlay').length) {
            handler();
        } else {
            google.maps.event.addListenerOnce(window.map, 'tilesloaded', handler);
        }
    } else {
        setTimeout(() => runWhenMapReady(data), 100);
    }
}

$(document).on('update:map', function (e, data) {
    runWhenMapReady(data);
});

/**
 * Initializes the store locator Google Map, adds store markers, and attaches event listeners.
 * Reads latitude, longitude, and store locations from the DOM.
 * Sets up the global `window.map` instance.
 *
 * @async
 * @function setupStoreLocatorMap
 * @returns {Promise<void>}
 */
$(async function setupStoreLocatorMap() {
    var $mapContainer = $('.map-canvas');
    var latitude = parseFloat($('#lat').val());
    var longitude = parseFloat($('#long').val());
    var storeLocations = $mapContainer.data('locations');
    var infoWindow = new google.maps.InfoWindow();
    var map = createGoogleMap($mapContainer);

    map.setCenter(new google.maps.LatLng(latitude, longitude));
    addStoreMarkers(map, storeLocations, infoWindow);
    attachMapEventListeners(map);

    window.map = map;
});
