
package webreferences2.LookupTaxAreas80;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import javax.xml.bind.annotation.XmlAccessType;
import javax.xml.bind.annotation.XmlAccessorType;
import javax.xml.bind.annotation.XmlAttribute;
import javax.xml.bind.annotation.XmlElement;
import javax.xml.bind.annotation.XmlElements;
import javax.xml.bind.annotation.XmlRootElement;
import javax.xml.bind.annotation.XmlType;
import javax.xml.bind.annotation.XmlValue;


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
 *         &lt;element name="Login" type="{urn:vertexinc:o-series:tps:8:0}LoginType"/>
 *         &lt;choice>
 *           &lt;element name="AccrualRequest" type="{urn:vertexinc:o-series:tps:8:0}AccrualRequestType"/>
 *           &lt;element name="AccrualResponse" type="{urn:vertexinc:o-series:tps:8:0}AccrualResponseType"/>
 *           &lt;element name="AccrualSyncRequest" type="{urn:vertexinc:o-series:tps:8:0}AccrualSyncRequestType"/>
 *           &lt;element name="AccrualSyncResponse" type="{urn:vertexinc:o-series:tps:8:0}AccrualSyncResponseType"/>
 *           &lt;element name="APInvoiceSyncRequest" type="{urn:vertexinc:o-series:tps:8:0}APInvoiceSyncRequestType"/>
 *           &lt;element name="APInvoiceSyncResponse" type="{urn:vertexinc:o-series:tps:8:0}APInvoiceSyncResponseType"/>
 *           &lt;element name="ARBillingSyncRequest" type="{urn:vertexinc:o-series:tps:8:0}ARBillingSyncRequestType"/>
 *           &lt;element name="ARBillingSyncResponse" type="{urn:vertexinc:o-series:tps:8:0}ARBillingSyncResponseType"/>
 *           &lt;element name="AssetMovementRequest" type="{urn:vertexinc:o-series:tps:8:0}AssetMovementRequestType"/>
 *           &lt;element name="AssetMovementResponse" type="{urn:vertexinc:o-series:tps:8:0}AssetMovementResponseType"/>
 *           &lt;element name="BuyerInputTaxRequest" type="{urn:vertexinc:o-series:tps:8:0}BuyerInputTaxRequestType"/>
 *           &lt;element name="BuyerInputTaxResponse" type="{urn:vertexinc:o-series:tps:8:0}BuyerInputTaxResponseType"/>
 *           &lt;element name="DeleteRequest" type="{urn:vertexinc:o-series:tps:8:0}DeleteRequestType"/>
 *           &lt;element name="DeleteResponse" type="{urn:vertexinc:o-series:tps:8:0}DeleteResponseType"/>
 *           &lt;element name="DistributeTaxProcurementRequest" type="{urn:vertexinc:o-series:tps:8:0}DistributeTaxProcurementRequestType"/>
 *           &lt;element name="DistributeTaxProcurementResponse" type="{urn:vertexinc:o-series:tps:8:0}DistributeTaxProcurementResponseType"/>
 *           &lt;element name="DistributeTaxRequest" type="{urn:vertexinc:o-series:tps:8:0}DistributeTaxRequestType"/>
 *           &lt;element name="DistributeTaxResponse" type="{urn:vertexinc:o-series:tps:8:0}DistributeTaxResponseType"/>
 *           &lt;element name="ERSRequest" type="{urn:vertexinc:o-series:tps:8:0}ERSRequestType"/>
 *           &lt;element name="ERSResponse" type="{urn:vertexinc:o-series:tps:8:0}ERSResponseType"/>
 *           &lt;element name="InventoryRemovalRequest" type="{urn:vertexinc:o-series:tps:8:0}InventoryRemovalRequestType"/>
 *           &lt;element name="InventoryRemovalResponse" type="{urn:vertexinc:o-series:tps:8:0}InventoryRemovalResponseType"/>
 *           &lt;element name="InvoiceRequest" type="{urn:vertexinc:o-series:tps:8:0}InvoiceRequestType"/>
 *           &lt;element name="InvoiceResponse" type="{urn:vertexinc:o-series:tps:8:0}InvoiceResponseType"/>
 *           &lt;element name="InvoiceVerificationRequest" type="{urn:vertexinc:o-series:tps:8:0}InvoiceVerificationRequestType"/>
 *           &lt;element name="InvoiceVerificationResponse" type="{urn:vertexinc:o-series:tps:8:0}InvoiceVerificationResponseType"/>
 *           &lt;element name="PurchaseOrderRequest" type="{urn:vertexinc:o-series:tps:8:0}PurchaseOrderRequestType"/>
 *           &lt;element name="PurchaseOrderResponse" type="{urn:vertexinc:o-series:tps:8:0}PurchaseOrderResponseType"/>
 *           &lt;element name="QuotationRequest" type="{urn:vertexinc:o-series:tps:8:0}QuotationRequestType"/>
 *           &lt;element name="QuotationResponse" type="{urn:vertexinc:o-series:tps:8:0}QuotationResponseType"/>
 *           &lt;element name="ReversalRequest" type="{urn:vertexinc:o-series:tps:8:0}ReversalRequestType"/>
 *           &lt;element name="ReversalResponse" type="{urn:vertexinc:o-series:tps:8:0}ReversalResponseType"/>
 *           &lt;element name="RollbackRequest" type="{urn:vertexinc:o-series:tps:8:0}RollbackRequestType"/>
 *           &lt;element name="RollbackResponse" type="{urn:vertexinc:o-series:tps:8:0}RollbackResponseType"/>
 *           &lt;element name="TransactionExistsRequest" type="{urn:vertexinc:o-series:tps:8:0}TransactionExistsRequestType"/>
 *           &lt;element name="TransactionExistsResponse" type="{urn:vertexinc:o-series:tps:8:0}TransactionExistsResponseType"/>
 *           &lt;element name="FindChangedTaxAreaIdsRequest" type="{urn:vertexinc:o-series:tps:8:0}FindChangedTaxAreaIdsRequestType"/>
 *           &lt;element name="FindChangedTaxAreaIdsResponse" type="{urn:vertexinc:o-series:tps:8:0}FindChangedTaxAreaIdsResponseType"/>
 *           &lt;element name="IsTaxAreaChangedRequest" type="{urn:vertexinc:o-series:tps:8:0}IsTaxAreaChangedRequestType"/>
 *           &lt;element name="IsTaxAreaChangedResponse" type="{urn:vertexinc:o-series:tps:8:0}IsTaxAreaChangedResponseType"/>
 *           &lt;element name="TaxAreaRequest" type="{urn:vertexinc:o-series:tps:8:0}TaxAreaRequestType"/>
 *           &lt;element name="TaxAreaResponse" type="{urn:vertexinc:o-series:tps:8:0}TaxAreaResponseType"/>
 *           &lt;element name="FindTaxAreasRequest" type="{urn:vertexinc:o-series:tps:8:0}FindTaxAreasRequestType"/>
 *           &lt;element name="FindTaxAreasResponse" type="{urn:vertexinc:o-series:tps:8:0}FindTaxAreasResponseType"/>
 *           &lt;element name="VersionRequest" type="{urn:vertexinc:o-series:tps:8:0}VersionRequestType"/>
 *           &lt;element name="VersionResponse" type="{urn:vertexinc:o-series:tps:8:0}VersionResponseType"/>
 *         &lt;/choice>
 *         &lt;element name="ApplicationData" minOccurs="0">
 *           &lt;complexType>
 *             &lt;complexContent>
 *               &lt;restriction base="{http://www.w3.org/2001/XMLSchema}anyType">
 *                 &lt;sequence>
 *                   &lt;element name="Sender" type="{http://www.w3.org/2001/XMLSchema}string" minOccurs="0"/>
 *                   &lt;element name="MessageLogging" minOccurs="0">
 *                     &lt;complexType>
 *                       &lt;complexContent>
 *                         &lt;restriction base="{http://www.w3.org/2001/XMLSchema}anyType">
 *                           &lt;sequence>
 *                             &lt;element name="OverrideLoggingThreshold" maxOccurs="unbounded" minOccurs="0">
 *                               &lt;complexType>
 *                                 &lt;simpleContent>
 *                                   &lt;extension base="&lt;urn:vertexinc:o-series:tps:8:0>LogLevelType">
 *                                     &lt;attribute name="thresholdScope" type="{http://www.w3.org/2001/XMLSchema}string" />
 *                                   &lt;/extension>
 *                                 &lt;/simpleContent>
 *                               &lt;/complexType>
 *                             &lt;/element>
 *                           &lt;/sequence>
 *                           &lt;attribute name="returnLogEntries" type="{http://www.w3.org/2001/XMLSchema}boolean" />
 *                         &lt;/restriction>
 *                       &lt;/complexContent>
 *                     &lt;/complexType>
 *                   &lt;/element>
 *                   &lt;element name="LogEntry" type="{urn:vertexinc:o-series:tps:8:0}LogEntryType" maxOccurs="unbounded" minOccurs="0"/>
 *                   &lt;element name="ResponseTimeMS" type="{http://www.w3.org/2001/XMLSchema}decimal" minOccurs="0"/>
 *                 &lt;/sequence>
 *               &lt;/restriction>
 *             &lt;/complexContent>
 *           &lt;/complexType>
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
    "login",
    "accrualRequestOrAccrualResponseOrAccrualSyncRequest",
    "applicationData"
})
@XmlRootElement(name = "VertexEnvelope")
public class VertexEnvelope {

    @XmlElement(name = "Login", required = true)
    protected LoginType login;
    @XmlElements({
        @XmlElement(name = "QuotationRequest", type = QuotationRequestType.class),
        @XmlElement(name = "BuyerInputTaxRequest", type = BuyerInputTaxRequestType.class),
        @XmlElement(name = "InvoiceVerificationResponse", type = InvoiceVerificationResponseType.class),
        @XmlElement(name = "ARBillingSyncRequest", type = ARBillingSyncRequestType.class),
        @XmlElement(name = "FindChangedTaxAreaIdsResponse", type = FindChangedTaxAreaIdsResponseType.class),
        @XmlElement(name = "AssetMovementResponse", type = AssetMovementResponseType.class),
        @XmlElement(name = "ERSResponse", type = ERSResponseType.class),
        @XmlElement(name = "FindTaxAreasResponse", type = FindTaxAreasResponseType.class),
        @XmlElement(name = "PurchaseOrderResponse", type = PurchaseOrderResponseType.class),
        @XmlElement(name = "BuyerInputTaxResponse", type = BuyerInputTaxResponseType.class),
        @XmlElement(name = "IsTaxAreaChangedResponse", type = IsTaxAreaChangedResponseType.class),
        @XmlElement(name = "DistributeTaxRequest", type = DistributeTaxRequestType.class),
        @XmlElement(name = "VersionResponse", type = VersionResponseType.class),
        @XmlElement(name = "DistributeTaxResponse", type = DistributeTaxResponseType.class),
        @XmlElement(name = "IsTaxAreaChangedRequest", type = IsTaxAreaChangedRequestType.class),
        @XmlElement(name = "QuotationResponse", type = QuotationResponseType.class),
        @XmlElement(name = "RollbackRequest", type = RollbackRequestType.class),
        @XmlElement(name = "AccrualResponse", type = AccrualResponseType.class),
        @XmlElement(name = "ARBillingSyncResponse", type = ARBillingSyncResponseType.class),
        @XmlElement(name = "TaxAreaResponse", type = TaxAreaResponseType.class),
        @XmlElement(name = "AccrualSyncRequest", type = AccrualSyncRequestType.class),
        @XmlElement(name = "TransactionExistsRequest", type = TransactionExistsRequestType.class),
        @XmlElement(name = "InventoryRemovalResponse", type = InventoryRemovalResponseType.class),
        @XmlElement(name = "APInvoiceSyncResponse", type = APInvoiceSyncResponseType.class),
        @XmlElement(name = "InventoryRemovalRequest", type = InventoryRemovalRequestType.class),
        @XmlElement(name = "TransactionExistsResponse", type = TransactionExistsResponseType.class),
        @XmlElement(name = "DistributeTaxProcurementRequest", type = DistributeTaxProcurementRequestType.class),
        @XmlElement(name = "AssetMovementRequest", type = AssetMovementRequestType.class),
        @XmlElement(name = "InvoiceVerificationRequest", type = InvoiceVerificationRequestType.class),
        @XmlElement(name = "ReversalRequest", type = ReversalRequestType.class),
        @XmlElement(name = "RollbackResponse", type = RollbackResponseType.class),
        @XmlElement(name = "FindTaxAreasRequest", type = FindTaxAreasRequestType.class),
        @XmlElement(name = "APInvoiceSyncRequest", type = APInvoiceSyncRequestType.class),
        @XmlElement(name = "DeleteResponse", type = DeleteResponseType.class),
        @XmlElement(name = "InvoiceRequest", type = InvoiceRequestType.class),
        @XmlElement(name = "DistributeTaxProcurementResponse", type = DistributeTaxProcurementResponseType.class),
        @XmlElement(name = "PurchaseOrderRequest", type = PurchaseOrderRequestType.class),
        @XmlElement(name = "AccrualRequest", type = AccrualRequestType.class),
        @XmlElement(name = "ERSRequest", type = ERSRequestType.class),
        @XmlElement(name = "ReversalResponse", type = ReversalResponseType.class),
        @XmlElement(name = "FindChangedTaxAreaIdsRequest", type = FindChangedTaxAreaIdsRequestType.class),
        @XmlElement(name = "TaxAreaRequest", type = TaxAreaRequestType.class),
        @XmlElement(name = "AccrualSyncResponse", type = AccrualSyncResponseType.class),
        @XmlElement(name = "InvoiceResponse", type = InvoiceResponseType.class),
        @XmlElement(name = "DeleteRequest", type = DeleteRequestType.class),
        @XmlElement(name = "VersionRequest", type = VersionRequestType.class)
    })
    protected Object accrualRequestOrAccrualResponseOrAccrualSyncRequest;
    @XmlElement(name = "ApplicationData")
    protected VertexEnvelope.ApplicationData applicationData;

    /**
     * Gets the value of the login property.
     * 
     * @return
     *     possible object is
     *     {@link LoginType }
     *     
     */
    public LoginType getLogin() {
        return login;
    }

    /**
     * Sets the value of the login property.
     * 
     * @param value
     *     allowed object is
     *     {@link LoginType }
     *     
     */
    public void setLogin(LoginType value) {
        this.login = value;
    }

    /**
     * Gets the value of the accrualRequestOrAccrualResponseOrAccrualSyncRequest property.
     * 
     * @return
     *     possible object is
     *     {@link QuotationRequestType }
     *     {@link BuyerInputTaxRequestType }
     *     {@link InvoiceVerificationResponseType }
     *     {@link ARBillingSyncRequestType }
     *     {@link FindChangedTaxAreaIdsResponseType }
     *     {@link AssetMovementResponseType }
     *     {@link ERSResponseType }
     *     {@link FindTaxAreasResponseType }
     *     {@link PurchaseOrderResponseType }
     *     {@link BuyerInputTaxResponseType }
     *     {@link IsTaxAreaChangedResponseType }
     *     {@link DistributeTaxRequestType }
     *     {@link VersionResponseType }
     *     {@link DistributeTaxResponseType }
     *     {@link IsTaxAreaChangedRequestType }
     *     {@link QuotationResponseType }
     *     {@link RollbackRequestType }
     *     {@link AccrualResponseType }
     *     {@link ARBillingSyncResponseType }
     *     {@link TaxAreaResponseType }
     *     {@link AccrualSyncRequestType }
     *     {@link TransactionExistsRequestType }
     *     {@link InventoryRemovalResponseType }
     *     {@link APInvoiceSyncResponseType }
     *     {@link InventoryRemovalRequestType }
     *     {@link TransactionExistsResponseType }
     *     {@link DistributeTaxProcurementRequestType }
     *     {@link AssetMovementRequestType }
     *     {@link InvoiceVerificationRequestType }
     *     {@link ReversalRequestType }
     *     {@link RollbackResponseType }
     *     {@link FindTaxAreasRequestType }
     *     {@link APInvoiceSyncRequestType }
     *     {@link DeleteResponseType }
     *     {@link InvoiceRequestType }
     *     {@link DistributeTaxProcurementResponseType }
     *     {@link PurchaseOrderRequestType }
     *     {@link AccrualRequestType }
     *     {@link ERSRequestType }
     *     {@link ReversalResponseType }
     *     {@link FindChangedTaxAreaIdsRequestType }
     *     {@link TaxAreaRequestType }
     *     {@link AccrualSyncResponseType }
     *     {@link InvoiceResponseType }
     *     {@link DeleteRequestType }
     *     {@link VersionRequestType }
     *     
     */
    public Object getAccrualRequestOrAccrualResponseOrAccrualSyncRequest() {
        return accrualRequestOrAccrualResponseOrAccrualSyncRequest;
    }

    /**
     * Sets the value of the accrualRequestOrAccrualResponseOrAccrualSyncRequest property.
     * 
     * @param value
     *     allowed object is
     *     {@link QuotationRequestType }
     *     {@link BuyerInputTaxRequestType }
     *     {@link InvoiceVerificationResponseType }
     *     {@link ARBillingSyncRequestType }
     *     {@link FindChangedTaxAreaIdsResponseType }
     *     {@link AssetMovementResponseType }
     *     {@link ERSResponseType }
     *     {@link FindTaxAreasResponseType }
     *     {@link PurchaseOrderResponseType }
     *     {@link BuyerInputTaxResponseType }
     *     {@link IsTaxAreaChangedResponseType }
     *     {@link DistributeTaxRequestType }
     *     {@link VersionResponseType }
     *     {@link DistributeTaxResponseType }
     *     {@link IsTaxAreaChangedRequestType }
     *     {@link QuotationResponseType }
     *     {@link RollbackRequestType }
     *     {@link AccrualResponseType }
     *     {@link ARBillingSyncResponseType }
     *     {@link TaxAreaResponseType }
     *     {@link AccrualSyncRequestType }
     *     {@link TransactionExistsRequestType }
     *     {@link InventoryRemovalResponseType }
     *     {@link APInvoiceSyncResponseType }
     *     {@link InventoryRemovalRequestType }
     *     {@link TransactionExistsResponseType }
     *     {@link DistributeTaxProcurementRequestType }
     *     {@link AssetMovementRequestType }
     *     {@link InvoiceVerificationRequestType }
     *     {@link ReversalRequestType }
     *     {@link RollbackResponseType }
     *     {@link FindTaxAreasRequestType }
     *     {@link APInvoiceSyncRequestType }
     *     {@link DeleteResponseType }
     *     {@link InvoiceRequestType }
     *     {@link DistributeTaxProcurementResponseType }
     *     {@link PurchaseOrderRequestType }
     *     {@link AccrualRequestType }
     *     {@link ERSRequestType }
     *     {@link ReversalResponseType }
     *     {@link FindChangedTaxAreaIdsRequestType }
     *     {@link TaxAreaRequestType }
     *     {@link AccrualSyncResponseType }
     *     {@link InvoiceResponseType }
     *     {@link DeleteRequestType }
     *     {@link VersionRequestType }
     *     
     */
    public void setAccrualRequestOrAccrualResponseOrAccrualSyncRequest(Object value) {
        this.accrualRequestOrAccrualResponseOrAccrualSyncRequest = value;
    }

    /**
     * Gets the value of the applicationData property.
     * 
     * @return
     *     possible object is
     *     {@link VertexEnvelope.ApplicationData }
     *     
     */
    public VertexEnvelope.ApplicationData getApplicationData() {
        return applicationData;
    }

    /**
     * Sets the value of the applicationData property.
     * 
     * @param value
     *     allowed object is
     *     {@link VertexEnvelope.ApplicationData }
     *     
     */
    public void setApplicationData(VertexEnvelope.ApplicationData value) {
        this.applicationData = value;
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
     *         &lt;element name="Sender" type="{http://www.w3.org/2001/XMLSchema}string" minOccurs="0"/>
     *         &lt;element name="MessageLogging" minOccurs="0">
     *           &lt;complexType>
     *             &lt;complexContent>
     *               &lt;restriction base="{http://www.w3.org/2001/XMLSchema}anyType">
     *                 &lt;sequence>
     *                   &lt;element name="OverrideLoggingThreshold" maxOccurs="unbounded" minOccurs="0">
     *                     &lt;complexType>
     *                       &lt;simpleContent>
     *                         &lt;extension base="&lt;urn:vertexinc:o-series:tps:8:0>LogLevelType">
     *                           &lt;attribute name="thresholdScope" type="{http://www.w3.org/2001/XMLSchema}string" />
     *                         &lt;/extension>
     *                       &lt;/simpleContent>
     *                     &lt;/complexType>
     *                   &lt;/element>
     *                 &lt;/sequence>
     *                 &lt;attribute name="returnLogEntries" type="{http://www.w3.org/2001/XMLSchema}boolean" />
     *               &lt;/restriction>
     *             &lt;/complexContent>
     *           &lt;/complexType>
     *         &lt;/element>
     *         &lt;element name="LogEntry" type="{urn:vertexinc:o-series:tps:8:0}LogEntryType" maxOccurs="unbounded" minOccurs="0"/>
     *         &lt;element name="ResponseTimeMS" type="{http://www.w3.org/2001/XMLSchema}decimal" minOccurs="0"/>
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
        "sender",
        "messageLogging",
        "logEntry",
        "responseTimeMS"
    })
    public static class ApplicationData {

        @XmlElement(name = "Sender")
        protected String sender;
        @XmlElement(name = "MessageLogging")
        protected VertexEnvelope.ApplicationData.MessageLogging messageLogging;
        @XmlElement(name = "LogEntry")
        protected List<LogEntryType> logEntry;
        @XmlElement(name = "ResponseTimeMS")
        protected BigDecimal responseTimeMS;

        /**
         * Gets the value of the sender property.
         * 
         * @return
         *     possible object is
         *     {@link String }
         *     
         */
        public String getSender() {
            return sender;
        }

        /**
         * Sets the value of the sender property.
         * 
         * @param value
         *     allowed object is
         *     {@link String }
         *     
         */
        public void setSender(String value) {
            this.sender = value;
        }

        /**
         * Gets the value of the messageLogging property.
         * 
         * @return
         *     possible object is
         *     {@link VertexEnvelope.ApplicationData.MessageLogging }
         *     
         */
        public VertexEnvelope.ApplicationData.MessageLogging getMessageLogging() {
            return messageLogging;
        }

        /**
         * Sets the value of the messageLogging property.
         * 
         * @param value
         *     allowed object is
         *     {@link VertexEnvelope.ApplicationData.MessageLogging }
         *     
         */
        public void setMessageLogging(VertexEnvelope.ApplicationData.MessageLogging value) {
            this.messageLogging = value;
        }

        /**
         * Gets the value of the logEntry property.
         * 
         * <p>
         * This accessor method returns a reference to the live list,
         * not a snapshot. Therefore any modification you make to the
         * returned list will be present inside the JAXB object.
         * This is why there is not a <CODE>set</CODE> method for the logEntry property.
         * 
         * <p>
         * For example, to add a new item, do as follows:
         * <pre>
         *    getLogEntry().add(newItem);
         * </pre>
         * 
         * 
         * <p>
         * Objects of the following type(s) are allowed in the list
         * {@link LogEntryType }
         * 
         * 
         */
        public List<LogEntryType> getLogEntry() {
            if (logEntry == null) {
                logEntry = new ArrayList<LogEntryType>();
            }
            return this.logEntry;
        }

        /**
         * Gets the value of the responseTimeMS property.
         * 
         * @return
         *     possible object is
         *     {@link BigDecimal }
         *     
         */
        public BigDecimal getResponseTimeMS() {
            return responseTimeMS;
        }

        /**
         * Sets the value of the responseTimeMS property.
         * 
         * @param value
         *     allowed object is
         *     {@link BigDecimal }
         *     
         */
        public void setResponseTimeMS(BigDecimal value) {
            this.responseTimeMS = value;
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
         *         &lt;element name="OverrideLoggingThreshold" maxOccurs="unbounded" minOccurs="0">
         *           &lt;complexType>
         *             &lt;simpleContent>
         *               &lt;extension base="&lt;urn:vertexinc:o-series:tps:8:0>LogLevelType">
         *                 &lt;attribute name="thresholdScope" type="{http://www.w3.org/2001/XMLSchema}string" />
         *               &lt;/extension>
         *             &lt;/simpleContent>
         *           &lt;/complexType>
         *         &lt;/element>
         *       &lt;/sequence>
         *       &lt;attribute name="returnLogEntries" type="{http://www.w3.org/2001/XMLSchema}boolean" />
         *     &lt;/restriction>
         *   &lt;/complexContent>
         * &lt;/complexType>
         * </pre>
         * 
         * 
         */
        @XmlAccessorType(XmlAccessType.FIELD)
        @XmlType(name = "", propOrder = {
            "overrideLoggingThreshold"
        })
        public static class MessageLogging {

            @XmlElement(name = "OverrideLoggingThreshold")
            protected List<VertexEnvelope.ApplicationData.MessageLogging.OverrideLoggingThreshold> overrideLoggingThreshold;
            @XmlAttribute(name = "returnLogEntries")
            protected Boolean returnLogEntries;

            /**
             * Gets the value of the overrideLoggingThreshold property.
             * 
             * <p>
             * This accessor method returns a reference to the live list,
             * not a snapshot. Therefore any modification you make to the
             * returned list will be present inside the JAXB object.
             * This is why there is not a <CODE>set</CODE> method for the overrideLoggingThreshold property.
             * 
             * <p>
             * For example, to add a new item, do as follows:
             * <pre>
             *    getOverrideLoggingThreshold().add(newItem);
             * </pre>
             * 
             * 
             * <p>
             * Objects of the following type(s) are allowed in the list
             * {@link VertexEnvelope.ApplicationData.MessageLogging.OverrideLoggingThreshold }
             * 
             * 
             */
            public List<VertexEnvelope.ApplicationData.MessageLogging.OverrideLoggingThreshold> getOverrideLoggingThreshold() {
                if (overrideLoggingThreshold == null) {
                    overrideLoggingThreshold = new ArrayList<VertexEnvelope.ApplicationData.MessageLogging.OverrideLoggingThreshold>();
                }
                return this.overrideLoggingThreshold;
            }

            /**
             * Gets the value of the returnLogEntries property.
             * 
             * @return
             *     possible object is
             *     {@link Boolean }
             *     
             */
            public Boolean isReturnLogEntries() {
                return returnLogEntries;
            }

            /**
             * Sets the value of the returnLogEntries property.
             * 
             * @param value
             *     allowed object is
             *     {@link Boolean }
             *     
             */
            public void setReturnLogEntries(Boolean value) {
                this.returnLogEntries = value;
            }


            /**
             * <p>Java class for anonymous complex type.
             * 
             * <p>The following schema fragment specifies the expected content contained within this class.
             * 
             * <pre>
             * &lt;complexType>
             *   &lt;simpleContent>
             *     &lt;extension base="&lt;urn:vertexinc:o-series:tps:8:0>LogLevelType">
             *       &lt;attribute name="thresholdScope" type="{http://www.w3.org/2001/XMLSchema}string" />
             *     &lt;/extension>
             *   &lt;/simpleContent>
             * &lt;/complexType>
             * </pre>
             * 
             * 
             */
            @XmlAccessorType(XmlAccessType.FIELD)
            @XmlType(name = "", propOrder = {
                "value"
            })
            public static class OverrideLoggingThreshold {

                @XmlValue
                protected LogLevelType value;
                @XmlAttribute(name = "thresholdScope")
                protected String thresholdScope;

                /**
                 * Log levels indicate the severity of an error. The following log levels are listed from most severe to least severe.
                 * 
                 * @return
                 *     possible object is
                 *     {@link LogLevelType }
                 *     
                 */
                public LogLevelType getValue() {
                    return value;
                }

                /**
                 * Sets the value of the value property.
                 * 
                 * @param value
                 *     allowed object is
                 *     {@link LogLevelType }
                 *     
                 */
                public void setValue(LogLevelType value) {
                    this.value = value;
                }

                /**
                 * Gets the value of the thresholdScope property.
                 * 
                 * @return
                 *     possible object is
                 *     {@link String }
                 *     
                 */
                public String getThresholdScope() {
                    return thresholdScope;
                }

                /**
                 * Sets the value of the thresholdScope property.
                 * 
                 * @param value
                 *     allowed object is
                 *     {@link String }
                 *     
                 */
                public void setThresholdScope(String value) {
                    this.thresholdScope = value;
                }

            }

        }

    }

}
