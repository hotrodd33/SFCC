var baseDecorators = module.superModule;

baseDecorators.unitOfMeasure = require('*/cartridge/models/product/decorators/unitOfMeasure');
baseDecorators.orderPrice = require('*/cartridge/models/product/decorators/orderPrice');
baseDecorators.orderEntry = require('*/cartridge/models/product/decorators/orderEntry');
baseDecorators.userHasAccess = require('*/cartridge/models/product/decorators/userHasAccess');
baseDecorators.isCustomizable = require('*/cartridge/models/product/decorators/isCustomizable');
baseDecorators.materials = require('*/cartridge/models/product/decorators/materials');
baseDecorators.compliance = require('*/cartridge/models/product/decorators/compliance');
baseDecorators.customizations = require('*/cartridge/models/product/decorators/customizations');

module.exports = baseDecorators;
