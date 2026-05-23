
package webreferences2.LookupTaxAreas80;

import java.util.Calendar;
import javax.xml.bind.annotation.XmlAccessType;
import javax.xml.bind.annotation.XmlAccessorType;
import javax.xml.bind.annotation.XmlAttribute;
import javax.xml.bind.annotation.XmlElement;
import javax.xml.bind.annotation.XmlElements;
import javax.xml.bind.annotation.XmlSchemaType;
import javax.xml.bind.annotation.XmlType;
import javax.xml.bind.annotation.adapters.XmlJavaTypeAdapter;


/**
 * <p>Java class for TaxAreaLookupType complex type.
 * 
 * <p>The following schema fragment specifies the expected content contained within this class.
 * 
 * <pre>
 * &lt;complexType name="TaxAreaLookupType">
 *   &lt;complexContent>
 *     &lt;restriction base="{http://www.w3.org/2001/XMLSchema}anyType">
 *       &lt;choice minOccurs="0">
 *         &lt;element name="TaxAreaId" type="{urn:vertexinc:o-series:tps:8:0}TaxAreaIdType"/>
 *         &lt;element ref="{urn:vertexinc:o-series:tps:8:0}PostalAddress"/>
 *         &lt;element name="ExternalJurisdiction">
 *           &lt;complexType>
 *             &lt;complexContent>
 *               &lt;restriction base="{http://www.w3.org/2001/XMLSchema}anyType">
 *                 &lt;sequence>
 *                   &lt;element name="ExternalJurisdictionCode" type="{urn:vertexinc:o-series:tps:8:0}ExternalJurisdictionCodeType"/>
 *                   &lt;element name="Country">
 *                     &lt;simpleType>
 *                       &lt;restriction base="{http://www.w3.org/2001/XMLSchema}string">
 *                         &lt;minLength value="1"/>
 *                         &lt;maxLength value="60"/>
 *                       &lt;/restriction>
 *                     &lt;/simpleType>
 *                   &lt;/element>
 *                 &lt;/sequence>
 *               &lt;/restriction>
 *             &lt;/complexContent>
 *           &lt;/complexType>
 *         &lt;/element>
 *       &lt;/choice>
 *       &lt;attribute name="asOfDate" type="{http://www.w3.org/2001/XMLSchema}date" />
 *       &lt;attribute name="lookupId">
 *         &lt;simpleType>
 *           &lt;restriction base="{http://www.w3.org/2001/XMLSchema}string">
 *             &lt;minLength value="1"/>
 *             &lt;maxLength value="40"/>
 *           &lt;/restriction>
 *         &lt;/simpleType>
 *       &lt;/attribute>
 *     &lt;/restriction>
 *   &lt;/complexContent>
 * &lt;/complexType>
 * </pre>
 * 
 * 
 */
@XmlAccessorType(XmlAccessType.FIELD)
@XmlType(name = "TaxAreaLookupType", propOrder = {
    "taxAreaIdOrPostalAddressOrExternalJurisdiction"
})
public class TaxAreaLookupType {

    @XmlElements({
        @XmlElement(name = "ExternalJurisdiction", type = TaxAreaLookupType.ExternalJurisdiction.class),
        @XmlElement(name = "TaxAreaId", type = Integer.class),
        @XmlElement(name = "PostalAddress", type = PostalAddressType.class)
    })
    protected Object taxAreaIdOrPostalAddressOrExternalJurisdiction;
    @XmlAttribute(name = "asOfDate")
    @XmlJavaTypeAdapter(Adapter2 .class)
    @XmlSchemaType(name = "date")
    protected Calendar asOfDate;
    @XmlAttribute(name = "lookupId")
    protected String lookupId;

    /**
     * Gets the value of the taxAreaIdOrPostalAddressOrExternalJurisdiction property.
     * 
     * @return
     *     possible object is
     *     {@link TaxAreaLookupType.ExternalJurisdiction }
     *     {@link Integer }
     *     {@link PostalAddressType }
     *     
     */
    public Object getTaxAreaIdOrPostalAddressOrExternalJurisdiction() {
        return taxAreaIdOrPostalAddressOrExternalJurisdiction;
    }

    /**
     * Sets the value of the taxAreaIdOrPostalAddressOrExternalJurisdiction property.
     * 
     * @param value
     *     allowed object is
     *     {@link TaxAreaLookupType.ExternalJurisdiction }
     *     {@link Integer }
     *     {@link PostalAddressType }
     *     
     */
    public void setTaxAreaIdOrPostalAddressOrExternalJurisdiction(Object value) {
        this.taxAreaIdOrPostalAddressOrExternalJurisdiction = value;
    }

    /**
     * Gets the value of the asOfDate property.
     * 
     * @return
     *     possible object is
     *     {@link String }
     *     
     */
    public Calendar getAsOfDate() {
        return asOfDate;
    }

    /**
     * Sets the value of the asOfDate property.
     * 
     * @param value
     *     allowed object is
     *     {@link String }
     *     
     */
    public void setAsOfDate(Calendar value) {
        this.asOfDate = value;
    }

    /**
     * Gets the value of the lookupId property.
     * 
     * @return
     *     possible object is
     *     {@link String }
     *     
     */
    public String getLookupId() {
        return lookupId;
    }

    /**
     * Sets the value of the lookupId property.
     * 
     * @param value
     *     allowed object is
     *     {@link String }
     *     
     */
    public void setLookupId(String value) {
        this.lookupId = value;
    }


    /**
     * <p>Java class for anonymous complex type.
     * 
     * <p>The following schema fragment specifies the expected content contained within this class.
     * 
     * <pre>
     * &lt;complexType>
     *   &lt;complexContent>
     *     &lt;restriction base="{http://www.w3.org/2001/XMLSchema}anyType">
     *       &lt;sequence>
     *         &lt;element name="ExternalJurisdictionCode" type="{urn:vertexinc:o-series:tps:8:0}ExternalJurisdictionCodeType"/>
     *         &lt;element name="Country">
     *           &lt;simpleType>
     *             &lt;restriction base="{http://www.w3.org/2001/XMLSchema}string">
     *               &lt;minLength value="1"/>
     *               &lt;maxLength value="60"/>
     *             &lt;/restriction>
     *           &lt;/simpleType>
     *         &lt;/element>
     *       &lt;/sequence>
     *     &lt;/restriction>
     *   &lt;/complexContent>
     * &lt;/complexType>
     * </pre>
     * 
     * 
     */
    @XmlAccessorType(XmlAccessType.FIELD)
    @XmlType(name = "", propOrder = {
        "externalJurisdictionCode",
        "country"
    })
    public static class ExternalJurisdiction {

        @XmlElement(name = "ExternalJurisdictionCode", required = true)
        protected String externalJurisdictionCode;
        @XmlElement(name = "Country", required = true)
        protected String country;

        /**
         * Gets the value of the externalJurisdictionCode property.
         * 
         * @return
         *     possible object is
         *     {@link String }
         *     
         */
        public String getExternalJurisdictionCode() {
            return externalJurisdictionCode;
        }

        /**
         * Sets the value of the externalJurisdictionCode property.
         * 
         * @param value
         *     allowed object is
         *     {@link String }
         *     
         */
        public void setExternalJurisdictionCode(String value) {
            this.externalJurisdictionCode = value;
        }

        /**
         * Gets the value of the country property.
         * 
         * @return
         *     possible object is
         *     {@link String }
         *     
         */
        public String getCountry() {
            return country;
        }

        /**
         * Sets the value of the country property.
         * 
         * @param value
         *     allowed object is
         *     {@link String }
         *     
         */
        public void setCountry(String value) {
            this.country = value;
        }

    }

}
