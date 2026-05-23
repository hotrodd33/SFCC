var server = require('server');
server.extend(module.superModule);

server.append('Show', function (req, res, next) {
    var URLUtils = require('dw/web/URLUtils');
    if (req.querystring.cgid && res.viewData.product) {
        var product = res.viewData.product;
        res.setViewData({
            urls: {
                product: URLUtils.url('Product-Show', 'pid', product.id, 'cgid', req.querystring.cgid).relative().toString(),
                quickView: URLUtils.url('Product-ShowQuickView', 'pid', product.id)
            }
        });
    }

    next();
});

module.exports = server.exports();
