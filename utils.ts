// Correcting import path
import { Invoice, MovementType, ActivityIAE } from './types';

export const fileToBase64 = (file: File): Promise<{ base64: string, mimeType: string }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(',')[1];
      const mimeType = result.split(';')[0].split(':')[1];
      resolve({ base64, mimeType });
    };
    reader.onerror = error => reject(error);
  });
};

export const generateNextInvoiceNumber = (
    allInvoices: Invoice[], 
    movementType: MovementType, 
    activity: ActivityIAE
): string => {
    if (movementType !== MovementType.Ingreso) return '';

    const currentYear = new Date().getFullYear();

    let prefix = 'F'; // Factura (default for income)
    if (activity === ActivityIAE.Ensenanza) prefix = 'E';
    else if (activity === ActivityIAE.Concierto) prefix = 'C';
    
    const yearPrefix = `${prefix}-${currentYear}-`;

    const relevantInvoices = allInvoices.filter(inv => 
        inv.numeroFactura.startsWith(yearPrefix)
    );

    let maxNumber = 0;
    relevantInvoices.forEach(inv => {
        const numberPart = inv.numeroFactura.replace(yearPrefix, '');
        const number = parseInt(numberPart, 10);
        if (!isNaN(number) && number > maxNumber) {
            maxNumber = number;
        }
    });

    const nextNumber = maxNumber + 1;
    const paddedNumber = String(nextNumber).padStart(3, '0');

    return `${yearPrefix}${paddedNumber}`;
};
