'use strict';

var Site = require('dw/system/Site');

var site = Site.getCurrent();

var ADDRESS_VALIDATION = 'nonvalidate';
var LABEL_IMAGE_FORMAT = 'GIF';
var HTTP_USER_AGENT = 'Mozilla/4.5';
var SERVICE_CODE = '03';
var SERVICE_DESCRIPTION = 'UPS Ground';
var TRANSPORTATION_CHARGE_CODE = '01'; // Transportation
var PACKAGING_CODE = '02';
var PACKAGING_DESCRIPTION = 'Customer Supplied Package';

// Saving preference data here for ease of access throughout this model
const PREFERENCE_DATA = {
    name: site.getCustomPreferenceValue('UPS_Shipper_Name'),
    attentionName: site.getCustomPreferenceValue('UPS_Shipper_Attention_Name'),
    companyDisplayableName: site.getCustomPreferenceValue('UPS_Shipper_Name'),
    shipperNumber: site.getCustomPreferenceValue('UPS_Shipper_Number'),
    address1: site.getCustomPreferenceValue('UPS_Shipper_Address1'),
    address2: site.getCustomPreferenceValue('UPS_Shipper_Address2'),
    city: site.getCustomPreferenceValue('UPS_Shipper_City'),
    stateProvinceCode: site.getCustomPreferenceValue('UPS_Shipper_StateCode'),
    postalCode: site.getCustomPreferenceValue('UPS_Shipper_PostalCode'),
    countryCode: site.getCustomPreferenceValue('UPS_Shipper_CountryCode')
};

function Address(address) {
    this.AddressLine = [address.address1, address.address2];
    this.City = address.city;
    this.StateProvinceCode = address.stateCode;
    this.PostalCode = address.postalCode;
    this.CountryCode = address.countryCode.value;
}

function Shipper(shipFromAddress) {
    this.Name = shipFromAddress.firstName + ' ' + shipFromAddress.lastName;
    this.ShipperNumber = PREFERENCE_DATA.shipperNumber;
    this.Address = new Address(shipFromAddress);
}

function ShipTo(shipToAddress) {
    this.Name = PREFERENCE_DATA.name;
    this.AttentionName = PREFERENCE_DATA.attentionName;
    this.Address = new Address(shipToAddress);
}

function ShipFrom(shipToAddress) {
    this.Name = PREFERENCE_DATA.name;
    this.AttentionName = PREFERENCE_DATA.attentionName;
    this.Address = new Address(shipToAddress);
}

/**
 * Values are:
 *      01 = Next Day Air
 *      02 = 2nd Day Air
 *      03 = Ground
 *      07 = Express
 *      08 = Expedited
 *      11 = UPS Standard
 *      12 = 3 Day Select
 *      13 = Next Day Air Saver
 *      14 = Next Day Air Early AM
 *      54 = Express Plus
 *      59 = 2nd Day Air A.M.
 *      65 = UPS Saver
 *      M2 = First Class Mail
 *      M3 = Priority Mail
 *      M4 = Expedited MaiI Innovations
 *      M5 = Priority Mail Innovations
 *      M6 = Economy Mail Innovations
 *      82 = UPS Today Standard
 *      83 = UPS Today Dedicated Courier
 *      84 = UPS Today Intercity
 *      85 = UPS Today Express
 *      86 = UPS Today Express Saver
 *      96 = UPS Worldwide Express Freight.
 * Note:
 *      Only service code 03 is used for Ground Freight Pricing shipments
 */
function Service() {
    this.Code = SERVICE_CODE;
    this.Description = SERVICE_DESCRIPTION;
}

function BillShipper() {
    this.AccountNumber = PREFERENCE_DATA.shipperNumber;
}

/**
 * Values are
 *      01 = Transportation,
 *      02 = Duties and Taxes
 *
 * A shipment charge type of 01 = Transportation is required.
 * A shipment charge type of 02 = Duties and Taxes is not required;
 *      however, this charge type is invalid for Qualified Domestic
 *      Shipments. A Qualified Domestic Shipment is any shipment in
 *      which one of the following applies:
 *          1) The origin and destination country is the same
 *          2) US to PR shipment
 *          3) PR to US shipment
 *          4) The origin and destination country are both European
 *              Union Countries and the GoodsNotInFreeCirculation
 *              indicator is not present
 *          5) The origin and destination IATA code is the same
 */
function TransportationCharge() {
    this.Type = TRANSPORTATION_CHARGE_CODE;
    this.BillShipper = new BillShipper();
}

function PaymentInformation() {
    this.ShipmentCharge = new TransportationCharge();
}

/**
 * Package type values are:
 *      01 = UPS Letter
 *      02 = Customer Supplied Package
 *      03 = Tube
 *      04 = PAK
 *      21 = UPS Express Box
 *      24 = UPS 25KG Box
 *      25 = UPS 10KG Box
 *      30 = Pallet
 *      2a = Small Express Box
 *      2b = Medium Express Box
 *      2c = Large Express Box
 *      56 = Flats
 *      57 = Parcels
 *      58 = BPM
 *      59 = First Class
 *      60 = Priority
 *      61 = Machinable
 *      62 = Irregulars
 *      63 = Parcel Post
 *      64 = BPM Parcel
 *      65 = Media Mail
 *      66 = BPM Flat
 *      67 = Standard Flat.
 * Note: Only packaging type code 02 is applicable to Ground Freight Pricing.
 *       Package type 24, or 25 or 30 is only allowed for shipment without
 *       return service. Packaging type must be valid for all the following:
 *          ShipTo country,
 *          ShipFrom country,
 *          a shipment going from ShipTo country to ShipFrom country,
 *          all Accessories at both the shipment and package level,
 *          and the shipment service type.
 *       UPS will not accept raw wood pallets and please refer the UPS
 *       packaging guidelines for pallets on UPS.com.
 */
function Packaging() {
    this.Code = PACKAGING_CODE;
    this.Description = PACKAGING_DESCRIPTION;
}

/**
 * Package weight unit of measurement code. Codes are: LBS = Pounds, KGS = Kilograms.
 */
function ShipUnitOfMeasurement() {
    this.Code = 'LBS';
    this.Description = 'Pounds';
}

function PackageWeight() {
    this.UnitOfMeasurement = new ShipUnitOfMeasurement();
    this.Weight = '1';
}

function ReferenceNumber(orderNo) {
    this.BarCodeIndicator = '';
    this.setCode = '';
    this.Value = orderNo.slice(0, 14);
}

function Package(orderNo) {
    this.Description = 'Return by customer';
    this.Packaging = new Packaging();
    this.PackageWeight = new PackageWeight();
    this.ReferenceNumber = new ReferenceNumber(orderNo);
}

/**
 * Label print method code that the Labels are to be generated for EPL2
 * formatted Labels use EPL, for SPL formatted Labels use SPL, for ZPL
 * formatted Labels use ZPL and for image formats use GIF, for Star Printer
 * format formatted Labels use STARPL.
 */
function LabelImageFormat() {
    this.Code = LABEL_IMAGE_FORMAT;
    this.Description = '';
}

function LabelSpecification() {
    this.LabelImageFormat = new LabelImageFormat();
    this.HTTPUserAgent = HTTP_USER_AGENT;
}

function Shipment(orderNo, shipFromAddress, shipToAddress) {
    this.Shipper = new Shipper(shipFromAddress);
    this.ShipTo = new ShipTo(shipToAddress);
    this.ShipFrom = new ShipFrom(shipToAddress);
    this.Service = new Service(shipFromAddress);
    this.PaymentInformation = new PaymentInformation(shipFromAddress);
    this.Package = new Package(orderNo);
}

/**
 * nonvalidate = No street level address validation would be performed,
 *               but Postal Code/State combination validation would still
 *               be performed.
 * validate =    Fail on failed street level address validation.
 * Defaults to validate.
 */
function Request() {
    this.RequestOption = ADDRESS_VALIDATION;
}

/* Public Member Functions
   ========================================================================== */

function ShipmentRequest(orderNo, shipFromAddress, shipToAddress) {
    this.ShipmentRequest = {
        Request: new Request(),
        Shipment: new Shipment(orderNo, shipFromAddress, shipToAddress),
        LabelSpecification: new LabelSpecification()
    };
}

module.exports = ShipmentRequest;
