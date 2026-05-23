/* global PIPELET_ERROR */

/**
 * https://help.salesforce.com/s/issue?id=a028c00000gAwGXAA0
 *
 * Status In Review Created Mar 10, 2020 Last Updated Mar 14, 2023 Reports 29
 *
 * Summary
 *
 * What are the alternative solution for deprecated SendGoogleSiteMap pipelet?
 * The SendGoogleSiteMap reads a generated xml sitemap from the file specified by FileName, and copies it into the request output stream.
 * The pipelet can therefore be used to directly serve sitemap requests with http(s).
 *
 * Steps to Reproduce
 *
 * SendGoogleSiteMap is a pipelet being used in storefront pipeline SiteMap.
 * The purpose of this pipeline is to handle site map requests from search engines.
 * It uses the pipelet to search the required file and serve it directly on response stream.
 *
 * Workaround
 *
 * Customer can still use the SendGoogleSiteMap pipelet. There is currently no alternative solution available.
 */
exports.Google = function () {
    var SendGoogleSiteMapResult = new dw.system.Pipelet('SendGoogleSiteMap').execute({
        FileName: request.httpParameterMap.name.stringValue
    });
    if (SendGoogleSiteMapResult.result === PIPELET_ERROR) {
        response.setStatus(404);
    } else {
        response.setStatus(200);
    }
};

exports.Google.public = true;
