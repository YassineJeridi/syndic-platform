/**
 * Generates a formatted receipt for payment
 * @param {Object} receiptData - Data for the receipt
 * @returns {string} HTML string for the receipt
 */
export const generateReceiptHTML = (receiptData) => {
    return `
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Reçu de Paiement - ${receiptData.receiptNumber}</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        body {
          font-family: 'Courier New', monospace;
          background-color: #f5f5f5;
          padding: 20px;
          line-height: 1.6;
          font-size: 12px;
        }

        .receipt-container {
          background: white;
          width: 100%;
          max-width: 600px;
          margin: 0 auto;
          padding: 40px;
          border: 2px dashed #ddd;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }

        .receipt-header {
          text-align: center;
          margin-bottom: 30px;
          border-bottom: 2px solid #333;
          padding-bottom: 15px;
        }

        .receipt-header h1 {
          font-size: 18px;
          font-weight: bold;
          margin-bottom: 5px;
          letter-spacing: 1px;
        }

        .receipt-number {
          font-size: 11px;
          color: #666;
        }

        .section {
          margin-bottom: 25px;
        }

        .section-title {
          font-size: 11px;
          font-weight: bold;
          text-transform: uppercase;
          color: #333;
          margin-bottom: 10px;
          border-bottom: 1px solid #ddd;
          padding-bottom: 5px;
          letter-spacing: 0.5px;
        }

        .row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 8px;
          font-size: 12px;
        }

        .row-label {
          color: #666;
          font-weight: bold;
          width: 50%;
        }

        .row-value {
          color: #333;
          font-weight: bold;
          text-align: right;
          width: 50%;
        }

        .amount {
          color: #27ae60;
          font-weight: bold;
          font-size: 13px;
        }

        .receipt-footer {
          text-align: center;
          margin-top: 30px;
          padding-top: 20px;
          border-top: 1px solid #ddd;
          color: #666;
          font-size: 11px;
        }

        .receipt-footer p {
          margin-bottom: 5px;
        }

        @media print {
          body {
            background: white;
            padding: 0;
          }

          .receipt-container {
            box-shadow: none;
            border: none;
            max-width: 100%;
            margin: 0;
            padding: 20px;
          }

          @page {
            margin: 0;
            size: A4;
          }
        }
      </style>
    </head>
    <body>
      <div class="receipt-container">
        <div class="receipt-header">
          <h1>REÇU DE PAIEMENT</h1>
          <div class="receipt-number">${receiptData.receiptNumber}</div>
        </div>

        <div class="section">
          <div class="section-title">INFORMATIONS DU PAIEMENT</div>
          <div class="row">
            <span class="row-label">Date:</span>
            <span class="row-value">${receiptData.date}</span>
          </div>
          <div class="row">
            <span class="row-label">Heure:</span>
            <span class="row-value">${receiptData.time}</span>
          </div>
          <div class="row">
            <span class="row-label">Méthode:</span>
            <span class="row-value">${receiptData.paymentMethod}</span>
          </div>
        </div>

        <div class="section">
          <div class="section-title">PROPRIÉTAIRE</div>
          <div class="row">
            <span class="row-label">Nom:</span>
            <span class="row-value">${receiptData.owner.name}</span>
          </div>
          <div class="row">
            <span class="row-label">Téléphone:</span>
            <span class="row-value">${receiptData.owner.phone}</span>
          </div>
          <div class="row">
            <span class="row-label">Email:</span>
            <span class="row-value">${receiptData.owner.email || '-'}</span>
          </div>
        </div>

        <div class="section">
          <div class="section-title">APPARTEMENT</div>
          <div class="row">
            <span class="row-label">Immeuble:</span>
            <span class="row-value">${receiptData.apartment.building}</span>
          </div>
          <div class="row">
            <span class="row-label">Adresse:</span>
            <span class="row-value">${receiptData.apartment.address}</span>
          </div>
          <div class="row">
            <span class="row-label">Ville:</span>
            <span class="row-value">${receiptData.apartment.city}</span>
          </div>
          <div class="row">
            <span class="row-label">N° Appartement:</span>
            <span class="row-value">${receiptData.apartment.number}</span>
          </div>
        </div>

        <div class="section">
          <div class="section-title">MONTANTS</div>
          <div class="row">
            <span class="row-label">Montant payé:</span>
            <span class="row-value amount">${receiptData.amountFormatted}</span>
          </div>
        </div>

        <div class="receipt-footer">
          <p>Merci pour votre paiement</p>
          <p>Conservez ce reçu comme justificatif</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

/**
 * Opens print dialog with receipt HTML
 * @param {Object} receiptData - Data for the receipt
 */
export const printReceipt = (receiptData) => {
    const receiptHTML = generateReceiptHTML(receiptData);
    const printWindow = window.open('', '', 'width=800,height=600');
    printWindow.document.write(receiptHTML);
    printWindow.document.close();

    // Wait for content to load before printing
    printWindow.onload = () => {
        printWindow.print();
        printWindow.close();
    };

    // Fallback for browsers that don't support onload
    setTimeout(() => {
        if (printWindow && !printWindow.closed) {
            printWindow.print();
        }
    }, 500);
};

/**
 * Downloads receipt as HTML file
 * @param {Object} receiptData - Data for the receipt
 */
export const downloadReceipt = (receiptData) => {
    const receiptHTML = generateReceiptHTML(receiptData);
    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/html;charset=utf-8,' + encodeURIComponent(receiptHTML));
    element.setAttribute('download', `${receiptData.receiptNumber}.html`);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
};
