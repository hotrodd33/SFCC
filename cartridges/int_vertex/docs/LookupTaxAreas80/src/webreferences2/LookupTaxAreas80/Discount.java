
package webreferences2.LookupTaxAreas80;

import java.math.BigDecimal;
import javax.xml.bind.JAXBElement;
import javax.xml.bind.annotation.XmlAccessType;
import javax.xml.bind.annotation.XmlAccessorType;
import javax.xml.bind.annotation.XmlAttribute;
import javax.xml.bind.annotation.XmlElementRef;
import javax.xml.bind.annotation.XmlElementRefs;
import javax.xml.bind.annotation.XmlRootElement;
import javax.xml.bind.annotation.XmlType;


/**
 * <p>Java class for anonymous complex type.
 * 
 * <p>The following schema fragment specifies the expected content contained within this class.
 * 
 * <pre>
 * &lt;complexType>
 *   &lt;complexContent>
 *     &lt;restriction base="{http://www.w3.org/2001/XMLSchema}anyType">
 *       &lt;choice>
 *         &lt;element name="DiscountPercent" type="{urn:vertexinc:o-series:tps:8:0}PercentType"/>
 *         &lt;element name="DiscountAmount" type="{urn:vertexinc:o-series:tps:8:0}AmountType"/>
 *       &lt;/choice>
 *       &lt;attribute name="userDefinedDiscountCode" type="{http://www.w3.org/2001/XMLSchema}string" />
 *     &lt;/restriction>
 *   &lt;/complexContent>
 * &lt;/complexType>
 * </pre>
 * 
 * 
 */
@XmlAccessorType(XmlAccessType.FIELD)
@XmlType(name = "", propOrder = {
    "discountPercentOrDiscountAmount"
})
@XmlRootElement(name = "Discount")
public class Discount {

    @XmlElementRefs({
        @XmlElementRef(name = "DiscountPercent", namespace = "urn:vertexinc:o-series:tps:8:0", type = JAXBElement.class),
        @XmlElementRef(name = "DiscountAmount", namespace = "urn:vertexinc:o-series:tps:8:0", type = JAXBElement.class)
    })
    protected JAXBElement<BigDecimal> discountPercentOrDiscountAmount;
    @XmlAttribute(name = "userDefinedDiscountCode")
    protected String userDefinedDiscountCode;

    /**
     * Gets the value of the discountPercentOrDiscountAmount property.
     * 
     * @return
     *     possible object is
     *     {@link JAXBElement }{@code <}{@link BigDecimal }{@code >}
     *     {@link JAXBElement }{@code <}{@link BigDecimal }{@code >}
     *     
     */
    public JAXBElement<BigDecimal> getDiscountPercentOrDiscountAmount() {
        return discountPercentOrDiscountAmount;
    }

    /**
     * Sets the value of the discountPercentOrDiscountAmount property.
     * 
     * @param value
     *     allowed object is
     *     {@link JAXBElement }{@code <}{@link BigDecimal }{@code >}
     *     {@link JAXBElement }{@code <}{@link BigDecimal }{@code >}
     *     
     */
    public void setDiscountPercentOrDiscountAmount(JAXBElement<BigDecimal> value) {
        this.discountPercentOrDiscountAmount = ((JAXBElement<BigDecimal> ) value);
    }

    /**
     * Gets the value of the userDefinedDiscountCode property.
     * 
     * @return
     *     possible object is
     *     {@link String }
     *     
     */
    public String getUserDefinedDiscountCode() {
        return userDefinedDiscountCode;
    }

    /**
     * Sets the value of the userDefinedDiscountCode property.
     * 
     * @param value
     *     allowed object is
     *     {@link String }
     *     
     */
    public void setUserDefinedDiscountCode(String value) {
        this.userDefinedDiscountCode = value;
    }

}
