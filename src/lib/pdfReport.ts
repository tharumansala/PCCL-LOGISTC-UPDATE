import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { TenderSummary, ImportShipment, ExportShipment } from '../types/pccl';

export function generateTenderPdfReport(
  summary: TenderSummary,
  tenderImports: ImportShipment[],
  tenderExports: ExportShipment[]
) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();

  // Header banner
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(0, 0, pageWidth, 26, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('PARANTHAN CHEMICALS COMPANY LIMITED (PCCL)', 14, 11);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(203, 213, 225); // slate-300
  doc.text('Supplies Department · Liquid Chlorine Logistics & Cylinder Reconciliation Report', 14, 18);

  const reportDate = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  doc.text(`Generated: ${reportDate}`, pageWidth - 14, 18, { align: 'right' });

  // Tender Identification Box
  let y = 34;
  doc.setFillColor(248, 250, 252); // slate-50
  doc.setDrawColor(226, 232, 240); // slate-200
  doc.rect(14, y, pageWidth - 28, 30, 'FD');

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text(`Tender No: ${summary.tenderNo}`, 18, y + 8);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`LC Number: ${summary.lcNo || 'N/A'}`, 18, y + 16);
  doc.text(`Supplier: ${summary.supplier}`, 18, y + 23);

  doc.text(`Tender Type: ${summary.tenderType}`, pageWidth / 2 + 10, y + 8);
  doc.text(`Contracted Quantity: ${summary.tenderMT.toFixed(1)} MT (${summary.tenderCylinders} Cylinders)`, pageWidth / 2 + 10, y + 16);
  doc.text(`Equivalent Containers: ${summary.tenderContainers} Containers (${summary.isFractionalContainers ? 'Fractional' : 'Whole'})`, pageWidth / 2 + 10, y + 23);

  // Status & KPI Summary
  y += 37;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('Logistics & Reconciliation Key Metrics', 14, y);

  y += 4;
  const kpiData = [
    [
      'Total Contracted (MT)',
      'Total Imported (MT)',
      'Remaining MT',
      'Import Completion',
      summary.tenderType === 'Company Cylinders' ? 'Req Empty Export (Cont)' : 'Total Returned (Cont)',
      summary.tenderType === 'Company Cylinders' ? 'Outstanding Empty (Cont)' : 'Pending Return (Cont)',
    ],
    [
      `${summary.tenderMT} MT`,
      `${summary.importedMT} MT`,
      `${summary.remainingImportMT} MT`,
      `${summary.importCompletionPct}%`,
      summary.tenderType === 'Company Cylinders'
        ? `${summary.requiredEmptyExportContainers} cont`
        : `${summary.supplierReturnedContainers || 0} cont`,
      summary.tenderType === 'Company Cylinders'
        ? `${summary.outstandingEmptyExportContainers} cont`
        : `${summary.outstandingSupplierReturnContainers || 0} cont`,
    ],
  ];

  autoTable(doc, {
    startY: y,
    head: [kpiData[0]],
    body: [kpiData[1]],
    theme: 'grid',
    headStyles: { fillColor: [51, 65, 85], textColor: [255, 255, 255], fontSize: 8, fontStyle: 'bold' },
    bodyStyles: { fontSize: 8.5, textColor: [15, 23, 42], fontStyle: 'bold' },
    margin: { left: 14, right: 14 },
  });

  // Import Shipments Table
  y = (doc as any).lastAutoTable.finalY + 8;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text(`Import Shipments History (${tenderImports.length} Consignments)`, 14, y);

  y += 3;
  if (tenderImports.length > 0) {
    const importTableRows = tenderImports.map((imp) => [
      imp.arrivalDate || 'Pending',
      imp.vessel || '-',
      imp.voyage || '-',
      imp.blNo || '-',
      `${imp.quantityMT} MT`,
      `${imp.containersQuantity} cont`,
      `${imp.cylindersQuantity} cyl`,
      imp.cusdecNo || 'Pending',
      `LKR ${(imp.customsDutyLKR || 0).toLocaleString()}`,
      `LKR ${(imp.containerDepositAmountLKR || 0).toLocaleString()}`,
    ]);

    autoTable(doc, {
      startY: y,
      head: [['Arrival', 'Vessel', 'Voyage', 'BL No', 'MT', 'Containers', 'Cylinders', 'Cusdec No', 'Duty (LKR)', 'Deposit']],
      body: importTableRows,
      theme: 'striped',
      headStyles: { fillColor: [30, 58, 138], textColor: [255, 255, 255], fontSize: 7.5 },
      bodyStyles: { fontSize: 7, textColor: [30, 41, 59] },
      margin: { left: 14, right: 14 },
    });
  } else {
    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(100, 116, 139);
    doc.text('No import shipments recorded for this tender.', 14, y + 6);
  }

  // Export Shipments Table
  y = ((doc as any).lastAutoTable?.finalY || y + 10) + 8;
  if (y > 240) {
    doc.addPage();
    y = 18;
  }

  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  const exportTitle = summary.tenderType === 'Company Cylinders'
    ? `PCCL Empty Cylinder Dispatches (${tenderExports.length} Shipments)`
    : `Supplier Empty Cylinder Returns (${tenderExports.length} Shipments)`;
  doc.text(exportTitle, 14, y);

  y += 3;
  if (tenderExports.length > 0) {
    const exportTableRows = tenderExports.map((exp) => [
      exp.departureDate || '-',
      exp.vessel || '-',
      exp.voyage || '-',
      exp.blNo || '-',
      `${exp.containersQuantity} cont`,
      `${exp.cylindersQuantity} cyl`,
      exp.shippingLine || '-',
      exp.fricStatus || 'Completed',
    ]);

    autoTable(doc, {
      startY: y,
      head: [['Departure', 'Vessel', 'Voyage', 'BL No', 'Containers', 'Cylinders', 'Shipping Line', 'FRIC Status']],
      body: exportTableRows,
      theme: 'striped',
      headStyles: { fillColor: [4, 120, 87], textColor: [255, 255, 255], fontSize: 7.5 },
      bodyStyles: { fontSize: 7, textColor: [30, 41, 59] },
      margin: { left: 14, right: 14 },
    });
  } else {
    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(100, 116, 139);
    doc.text('No export shipments recorded for this tender.', 14, y + 6);
  }

  // Alerts & Exceptions Box
  const finalTableY = (doc as any).lastAutoTable?.finalY || y + 12;
  let alertY = finalTableY + 8;
  if (alertY > 245) {
    doc.addPage();
    alertY = 18;
  }

  if (summary.alerts.length > 0) {
    doc.setFontSize(9.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(185, 28, 28); // red-700
    doc.text('Logistics Notes & Action Items:', 14, alertY);
    alertY += 5;

    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    summary.alerts.forEach((alert) => {
      doc.text(`• ${alert}`, 18, alertY);
      alertY += 4.5;
    });
  }

  // Sign-off section
  let signY = alertY + 12;
  if (signY > 260) {
    doc.addPage();
    signY = 30;
  }

  doc.setDrawColor(203, 213, 225);
  doc.line(14, signY + 15, 60, signY + 15);
  doc.line(pageWidth - 60, signY + 15, pageWidth - 14, signY + 15);

  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text('Prepared by Supplies Officer', 14, signY + 20);
  doc.text('Authorised by Supplies Manager / AGM', pageWidth - 14, signY + 20, { align: 'right' });

  // Save PDF
  doc.save(`PCCL_Tender_${summary.tenderNo.replace(/[^a-zA-Z0-9]/g, '_')}_Report.pdf`);
}
