import React from 'react';
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';
import { Invoice } from '../types/invoice';

const formatPDFCurrency = (num: number): string => {
  return 'INR ' + num.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: 'Helvetica',
    fontSize: 9,
    color: '#334155',
    lineHeight: 1.5,
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    paddingBottom: 20,
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontFamily: 'Helvetica-Bold',
    color: '#059669', // Emerald accent
    letterSpacing: -0.5,
  },
  invoiceMeta: {
    alignItems: 'flex-end',
  },
  metaRow: {
    flexDirection: 'row',
    marginBottom: 2,
  },
  metaLabel: {
    color: '#64748b',
    width: 90,
    textAlign: 'right',
    marginRight: 6,
  },
  metaValue: {
    fontFamily: 'Helvetica-Bold',
    color: '#1e293b',
  },
  addressesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  addressBox: {
    width: '46%',
  },
  addressTitle: {
    fontSize: 8,
    textTransform: 'uppercase',
    color: '#94a3b8',
    fontFamily: 'Helvetica-Bold',
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  businessName: {
    fontSize: 11,
    fontFamily: 'Helvetica-Bold',
    color: '#1e293b',
    marginBottom: 4,
  },
  addressText: {
    color: '#475569',
    marginBottom: 2,
    fontSize: 9,
  },
  table: {
    marginTop: 10,
    marginBottom: 20,
  },
  tableHeader: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#cbd5e1',
    paddingBottom: 6,
    fontFamily: 'Helvetica-Bold',
    color: '#1e293b',
    fontSize: 8,
    textTransform: 'uppercase',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    paddingTop: 8,
    paddingBottom: 8,
    alignItems: 'center',
  },
  colDesc: { width: '32%', textAlign: 'left' },
  colQty: { width: '8%', textAlign: 'center' },
  colRate: { width: '12%', textAlign: 'right' },
  colGst: { width: '8%', textAlign: 'center' },
  colTaxable: { width: '12%', textAlign: 'right' },
  colCgst: { width: '9%', textAlign: 'right' },
  colSgst: { width: '9%', textAlign: 'right' },
  colTotal: { width: '10%', textAlign: 'right' },
  
  summaryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 10,
  },
  notesBox: {
    width: '50%',
    paddingRight: 20,
  },
  notesTitle: {
    fontFamily: 'Helvetica-Bold',
    color: '#1e293b',
    marginBottom: 4,
    fontSize: 8.5,
  },
  notesText: {
    color: '#64748b',
    fontSize: 8,
    lineHeight: 1.4,
  },
  totalsBox: {
    width: '45%',
    alignItems: 'flex-end',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 4,
  },
  totalLabel: {
    color: '#64748b',
  },
  totalVal: {
    fontFamily: 'Helvetica-Bold',
    color: '#1e293b',
  },
  grandTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    borderTopWidth: 1,
    borderTopColor: '#cbd5e1',
    paddingTop: 6,
    marginTop: 6,
  },
  grandTotalLabel: {
    fontFamily: 'Helvetica-Bold',
    color: '#1e293b',
    fontSize: 10.5,
  },
  grandTotalVal: {
    fontFamily: 'Helvetica-Bold',
    color: '#059669',
    fontSize: 11,
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 40,
    right: 40,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    color: '#94a3b8',
    fontSize: 7.5,
  },
  footerLink: {
    color: '#059669',
    fontFamily: 'Helvetica-Bold',
  },
});

interface InvoicePDFProps {
  invoice: Invoice;
}

export default function InvoicePDF({ invoice }: InvoicePDFProps) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.headerContainer}>
          <View>
            <Text style={styles.title}>INVOICE</Text>
            <Text style={{ color: '#64748b', fontSize: 8, marginTop: 4 }}>
              GST Compliant Bill of Supply
            </Text>
          </View>
          <View style={styles.invoiceMeta}>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Invoice No:</Text>
              <Text style={styles.metaValue}>{invoice.invoiceNumber}</Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Date:</Text>
              <Text style={styles.metaValue}>{invoice.date}</Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Due Date:</Text>
              <Text style={styles.metaValue}>{invoice.dueDate}</Text>
            </View>
          </View>
        </View>

        {/* Addresses */}
        <View style={styles.addressesContainer}>
          {/* Bill From */}
          <View style={styles.addressBox}>
            <Text style={styles.addressTitle}>Bill From</Text>
            <Text style={styles.businessName}>{invoice.from.name}</Text>
            {invoice.from.address ? (
              <Text style={styles.addressText}>{invoice.from.address}</Text>
            ) : null}
            {invoice.from.email ? (
              <Text style={styles.addressText}>Email: {invoice.from.email}</Text>
            ) : null}
            {invoice.from.phone ? (
              <Text style={styles.addressText}>Phone: {invoice.from.phone}</Text>
            ) : null}
            {invoice.from.gstin ? (
              <Text style={[styles.addressText, { fontFamily: 'Helvetica-Bold', marginTop: 2 }]}>
                GSTIN: {invoice.from.gstin.toUpperCase()}
              </Text>
            ) : null}
          </View>

          {/* Bill To */}
          <View style={styles.addressBox}>
            <Text style={styles.addressTitle}>Bill To</Text>
            <Text style={styles.businessName}>{invoice.to.name}</Text>
            {invoice.to.address ? (
              <Text style={styles.addressText}>{invoice.to.address}</Text>
            ) : null}
            {invoice.to.email ? (
              <Text style={styles.addressText}>Email: {invoice.to.email}</Text>
            ) : null}
            {invoice.to.gstin ? (
              <Text style={[styles.addressText, { fontFamily: 'Helvetica-Bold', marginTop: 2 }]}>
                GSTIN: {invoice.to.gstin.toUpperCase()}
              </Text>
            ) : null}
          </View>
        </View>

        {/* Items Table */}
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={styles.colDesc}>Item / Description</Text>
            <Text style={styles.colQty}>Qty</Text>
            <Text style={styles.colRate}>Rate</Text>
            <Text style={styles.colGst}>GST %</Text>
            <Text style={styles.colTaxable}>Taxable Val</Text>
            <Text style={styles.colCgst}>CGST</Text>
            <Text style={styles.colSgst}>SGST</Text>
            <Text style={styles.colTotal}>Total</Text>
          </View>

          {invoice.items.map((item) => (
            <View key={item.id} style={styles.tableRow}>
              <Text style={styles.colDesc}>{item.description}</Text>
              <Text style={styles.colQty}>{item.quantity}</Text>
              <Text style={styles.colRate}>{item.rate.toFixed(2)}</Text>
              <Text style={styles.colGst}>{item.gstPercentage}%</Text>
              <Text style={styles.colTaxable}>{item.amount.toFixed(2)}</Text>
              <Text style={styles.colCgst}>{item.cgst.toFixed(2)}</Text>
              <Text style={styles.colSgst}>{item.sgst.toFixed(2)}</Text>
              <Text style={styles.colTotal}>{item.total.toFixed(2)}</Text>
            </View>
          ))}
        </View>

        {/* Summary Footer Section */}
        <View style={styles.summaryContainer}>
          {/* Notes */}
          <View style={styles.notesBox}>
            {invoice.notes ? (
              <>
                <Text style={styles.notesTitle}>Notes / Terms</Text>
                <Text style={styles.notesText}>{invoice.notes}</Text>
              </>
            ) : null}
          </View>

          {/* Totals */}
          <View style={styles.totalsBox}>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Subtotal:</Text>
              <Text style={styles.totalVal}>{formatPDFCurrency(invoice.subtotal)}</Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>CGST (Total):</Text>
              <Text style={styles.totalVal}>{formatPDFCurrency(invoice.totalCGST)}</Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>SGST (Total):</Text>
              <Text style={styles.totalVal}>{formatPDFCurrency(invoice.totalSGST)}</Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total Tax (GST):</Text>
              <Text style={styles.totalVal}>{formatPDFCurrency(invoice.totalTax)}</Text>
            </View>
            <View style={styles.grandTotalRow}>
              <Text style={styles.grandTotalLabel}>Grand Total:</Text>
              <Text style={styles.grandTotalVal}>{formatPDFCurrency(invoice.grandTotal)}</Text>
            </View>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text>Thank you for your business.</Text>
          <Text>
            Built for <Text style={styles.footerLink}>Digital Heroes</Text> (https://digitalheroesco.com)
          </Text>
        </View>
      </Page>
    </Document>
  );
}
