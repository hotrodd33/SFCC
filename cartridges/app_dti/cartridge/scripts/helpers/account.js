var base = module.superModule;

base.getCustomizationAccountId = function (accountDetails) {
    return accountDetails.customerNumber;
};

module.exports = base;
