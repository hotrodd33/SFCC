
var base = module.superModule;

var basePlaceOrder = base.placeOrder;

// RW customization over link_cybersource cartridge.
// The fraudDetectionStatus of 'flag' should result in an accept.
// This sets the order status to Order.CONFIRMATION_STATUS_CONFIRMED in SFRA
base.placeOrder = function (order, fraudDetectionStatus) {
    if (fraudDetectionStatus.status === 'flag' || fraudDetectionStatus.status === 'review') {
        fraudDetectionStatus.status = 'accept';
    }

    return basePlaceOrder(order, fraudDetectionStatus);
};

module.exports = base;
