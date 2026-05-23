'use strict';

var base = module.superModule;

function store(storeObject) {
    if (storeObject) {
        base.call(this, storeObject);
        this.warehouse = storeObject.ID;
        this.onlineFlag = Boolean(storeObject.custom.warehouseOnlineFlag);
        this.countryCode = storeObject.countryCode.value;
        this.countryDescription = storeObject.custom.warehouseCountryDescription || storeObject.countryCode.displayValue;
        this.divisionCode = storeObject.custom.warehouseDivision;
        this.description = storeObject.name;
        this.orderType = storeObject.custom.warehouseOrderType.getValue();
        this.factoryDirect = Boolean(storeObject.custom.warehouseFactoryDirect);

        var sessionSelected = String(session.custom.selectedWarehouses);
        var selectedWarehouses = !empty(sessionSelected) ? JSON.parse(sessionSelected) : [];
        this.selected = Boolean(selectedWarehouses.indexOf(storeObject.ID) !== -1);
        this.inventoryList = storeObject.inventoryList;
        this.customizationAccountId = storeObject.custom.warehouseCustomizationAccountId.value;
    }
}

module.exports = store;
