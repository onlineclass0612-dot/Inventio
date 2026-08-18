import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatDateTime } from './formatters';

export function exportTransactionsToPdf(transactions, title = 'Inventory Transactions Audit Report') {
  if (!transactions || transactions.length === 0) {
    throw new Error('No transaction records available to export.');
  }

  const doc = new jsPDF('landscape');

  // Header Title & Branding
  doc.setFontSize(20);
  doc.setTextColor(30, 41, 59);
  doc.text('INVENTIO', 14, 18);
  
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text('Enterprise SaaS Inventory Management System', 14, 25);
  doc.text(`Generated: ${new Date().toLocaleString()}  |  Total Records: ${transactions.length}`, 14, 31);

  // Divider Line
  doc.setDrawColor(226, 232, 240);
  doc.line(14, 35, 280, 35);

  doc.setFontSize(13);
  doc.setTextColor(15, 23, 42);
  doc.text(title, 14, 43);

  // Table Data Mapping
  const tableRows = transactions.map((tx) => [
    tx.reference_no || '-',
    tx.type || '-',
    tx.product?.product_code || 'N/A',
    tx.product?.name || 'N/A',
    tx.quantity > 0 ? `+${tx.quantity}` : `${tx.quantity}`,
    tx.previous_stock ?? '-',
    tx.current_stock ?? '-',
    tx.user?.name || 'System',
    formatDateTime(tx.transaction_date),
  ]);

  const tableOptions = {
    startY: 48,
    head: [['Ref #', 'Type', 'SKU', 'Product Name', 'Qty', 'Prev', 'Current', 'Operator', 'Date']],
    body: tableRows,
    theme: 'grid',
    headStyles: {
      fillColor: [99, 102, 241],
      textColor: [255, 255, 255],
      fontSize: 9,
      fontStyle: 'bold',
    },
    bodyStyles: {
      fontSize: 8.5,
      textColor: [51, 65, 85],
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 35 },
      1: { cellWidth: 16 },
      2: { cellWidth: 28 },
      3: { cellWidth: 60 },
      4: { fontStyle: 'bold', cellWidth: 18 },
      5: { cellWidth: 16 },
      6: { cellWidth: 18 },
      7: { cellWidth: 32 },
      8: { cellWidth: 42 },
    },
  };

  if (typeof autoTable === 'function') {
    autoTable(doc, tableOptions);
  } else if (typeof doc.autoTable === 'function') {
    doc.autoTable(tableOptions);
  } else {
    // Fallback: simple text table
    let y = 52;
    tableRows.forEach((row) => {
      doc.setFontSize(8);
      doc.text(row.join('  |  '), 14, y);
      y += 7;
      if (y > 190) {
        doc.addPage();
        y = 20;
      }
    });
  }

  doc.save(`inventio_transactions_${new Date().toISOString().slice(0, 10)}.pdf`);
}
