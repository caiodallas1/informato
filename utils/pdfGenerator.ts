import { Order } from '../types';

export const generateOrderPDF = (order: Order) => {
  if (typeof window === 'undefined') return;
  
  // @ts-ignore
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  // Header
  doc.setFillColor(220, 38, 38); // Red brand
  doc.rect(0, 0, 210, 30, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.text("INFORMATO APP", 15, 20);
  doc.setFontSize(12);
  doc.text("Orçamento Gráfico", 150, 20);

  // Client Info
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(12);
  doc.text(`Cliente: ${order.clientName}`, 15, 45);
  doc.text(`Telefone: ${order.clientPhone}`, 15, 52);
  doc.text(`Data: ${new Date(order.createdAt).toLocaleDateString()}`, 150, 45);
  doc.text(`Pedido #: ${order.id.slice(0, 8).toUpperCase()}`, 150, 52);

  // Description
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(`Descrição: ${order.description}`, 15, 65);

  // Table
  // @ts-ignore
  doc.autoTable({
    startY: 75,
    head: [['Item', 'Qtd']],
    body: order.items.map(item => [
      item.name,
      item.quantity
    ]),
    theme: 'grid',
    headStyles: { fillColor: [220, 38, 38] },
    styles: { fontSize: 10 }
  });

  doc.save(`pedido_${order.clientName.replace(/\s+/g, '_')}.pdf`);
};