/* eslint-disable @typescript-eslint/no-explicit-any */
import { renderToBuffer } from '@react-pdf/renderer';
import InvoicePDF from '@/components/InvoicePDF';
import { NextRequest, NextResponse } from 'next/server';
import React from 'react';

export async function POST(req: NextRequest) {
  try {
    const invoice = await req.json();

    if (!invoice) {
      return NextResponse.json({ error: 'Invoice data is required' }, { status: 400 });
    }

    // Render the React component to a PDF buffer
    const pdfBuffer = await renderToBuffer(
      React.createElement(InvoicePDF, { invoice }) as any
    );

    return new NextResponse(pdfBuffer as any, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="invoice-${invoice.invoiceNumber || 'draft'}.pdf"`,
        'Cache-Control': 'no-store, max-age=0',
      },
    });
  } catch (error: any) {
    console.error('PDF Generation Server Error:', error);
    return NextResponse.json(
      { error: 'Failed to generate PDF document: ' + (error.message || error) },
      { status: 500 }
    );
  }
}
