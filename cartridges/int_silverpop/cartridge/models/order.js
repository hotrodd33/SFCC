var base = module.superModule;

function OrderModel(lineItemContainer, options) {
    base.call(this, lineItemContainer, options);

    this.subscribe = lineItemContainer.custom.subscribe;
}

module.exports = OrderModel;
