/**
 * Write a simple XML element
 * @param {dw.io.XMLIndentingStreamWriter} xmlWriter XML Writer
 * @param {string} elementName The name of the XML element
 * @param {string} content The content of the element
 */
function writeSimpleElement(xmlWriter, elementName, content) {
    xmlWriter.writeStartElement(elementName);
    xmlWriter.writeCharacters(content);
    xmlWriter.writeEndElement();
}

/**
 * Write a CDATA XML element
 * @param {dw.io.XMLIndentingStreamWriter} xmlWriter XML Writer
 * @param {string} elementName The name of the XML element
 * @param {string} content The content of the element
 */
function writeCDataElement(xmlWriter, elementName, content) {
    xmlWriter.writeStartElement(elementName);
    xmlWriter.writeCData(content);
    xmlWriter.writeEndElement();
}

/**
 * Write a product to the Google Merchant Feed
 * @param {dw.io.XMLIndentingStreamWriter} xmlWriter Writer to write product to
 * @param {Object} g Object created from productFeedFactory.getObject()
 */
function writeProduct(xmlWriter, g) {
    if (!g || !g.id || !g.title || !g.description) {
        throw new Error('Missing required product fields for writing to the feed.');
    }

    xmlWriter.writeStartElement('item');

    // Required fields
    writeSimpleElement(xmlWriter, 'g:id', g.id);
    writeCDataElement(xmlWriter, 'g:title', g.title);
    writeCDataElement(xmlWriter, 'g:description', g.description);
    writeCDataElement(xmlWriter, 'g:link', g.link);
    writeSimpleElement(xmlWriter, 'g:condition', g.condition);
    writeSimpleElement(xmlWriter, 'g:age_group', g.age_group);
    writeSimpleElement(xmlWriter, 'g:gender', g.gender);
    writeSimpleElement(xmlWriter, 'g:item_group_id', g.item_group_id);
    writeSimpleElement(xmlWriter, 'g:availability', g.availability);
    writeCDataElement(xmlWriter, 'g:image_link', g.image_link);
    writeCDataElement(xmlWriter, 'g:gtin', g.gtin);
    writeSimpleElement(xmlWriter, 'g:mpn', g.mpn);
    writeSimpleElement(xmlWriter, 'g:brand', g.brand);
    writeSimpleElement(xmlWriter, 'g:display_ads_title', g.display_ads_title);
    writeSimpleElement(xmlWriter, 'g:google_product_category', g.google_product_category);

    // Optional fields with conditional checks
    if (g.color) writeSimpleElement(xmlWriter, 'g:color', g.color);
    if (g.material) writeCDataElement(xmlWriter, 'g:material', g.material);
    if (g.size) writeSimpleElement(xmlWriter, 'g:size', g.size);

    if (g.price) {
        writeSimpleElement(xmlWriter, 'g:price', g.price);

        if (g.sale_price) {
            writeSimpleElement(xmlWriter, 'g:sale_price', g.sale_price);

            if (g.sale_price_effective_date) {
                writeSimpleElement(xmlWriter, 'g:sale_price_effective_date', g.sale_price_effective_date);
            }
        }
    }

    xmlWriter.writeEndElement(); // Closes item
}

/**
 * Start a Google Merchant XML Feed
 * @param {dw.io.XMLIndentingStreamWriter} xmlWriter Writer to start feed
 * @param {Object} params Parameters containing store title and description
 */
function startDocument(xmlWriter, params) {
    var URLUtils = require('dw/web/URLUtils');

    if (!params || !params.storeTitle || !params.storeDescription) {
        throw new Error('Missing required parameters for starting the document.');
    }

    xmlWriter.writeStartDocument();
    xmlWriter.writeStartElement('rss');
    xmlWriter.writeAttribute('version', '2.0');
    xmlWriter.writeNamespace('g', 'http://base.google.com/ns/1.0');
    xmlWriter.writeStartElement('channel');

    xmlWriter.writeStartElement('title');
    xmlWriter.writeCharacters(params.storeTitle);
    xmlWriter.writeEndElement();

    xmlWriter.writeStartElement('link');
    xmlWriter.writeCharacters(URLUtils.httpsHome().toString());
    xmlWriter.writeEndElement();

    xmlWriter.writeStartElement('description');
    xmlWriter.writeCharacters(params.storeDescription);
    xmlWriter.writeEndElement();
}

/**
 * End a Google Merchant XML Feed
 * @param {dw.io.XMLIndentingStreamWriter} xmlWriter Writer to end feed
 */
function endDocument(xmlWriter) {
    try {
        xmlWriter.writeEndElement(); // Closes channel
        xmlWriter.writeEndElement(); // Closes rss
        xmlWriter.writeEndDocument();
    } catch (e) {
        throw new Error('Error ending the document: ' + e.message);
    }
}

module.exports = {
    startDocument: startDocument,
    endDocument: endDocument,
    writeProduct: writeProduct
};
