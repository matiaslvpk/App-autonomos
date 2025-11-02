import { GoogleGenAI, Type } from "@google/genai";
// Correcting import path
import { Invoice } from "../types";

// Ensure the API key is available in the environment variables
const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  // In a real app, you might want to handle this more gracefully.
  // For this context, we assume it's set.
  console.warn("Gemini API key not found in environment variables.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const model = "gemini-2.5-flash";

const conceptPrompts: Record<string, string> = {
    'prorrata': `
        Explícame de forma muy sencilla, como si fuera un músico y no un contable, qué es la "regla de la prorrata" del IVA en España. 
        Contexto: Soy pianista y doy clases (exento de IVA) y conciertos (con IVA). A veces compro cosas que uso para ambas actividades, como un ordenador.
        Enfócate en por qué es importante para mí y qué debo tener en cuenta. Usa un tono amigable y pedagógico. Máximo 150 palabras.
    `,
    'modelo_130': `
        Explícame de forma muy sencilla qué es el Modelo 130 de IRPF para un autónomo en España.
        Contexto: Soy un artista que acaba de empezar. No entiendo por qué tengo que pagar un 20% cada trimestre si luego en la Renta Anual el tipo es diferente.
        Aclárame el concepto de "pago a cuenta" y por qué se restan las retenciones de mis facturas. Usa un tono claro y tranquilizador. Máximo 150 palabras.
    `,
    'modelo_303': `
        Explícame de forma sencilla qué es el Modelo 303 de IVA.
        Contexto: Soy un músico autónomo. Cobro IVA en mis conciertos pero no en mis clases.
        Aclárame los conceptos "IVA repercutido" e "IVA soportado deducible" y cómo se calcula lo que tengo que pagar o me devuelven. Usa un lenguaje simple. Máximo 150 palabras.
    `
};

export const explainTaxConcept = async (concept: 'prorrata' | 'modelo_130' | 'modelo_303'): Promise<string> => {
    if (!API_KEY) {
        return "La clave API de Gemini no está configurada. Por favor, configúrala para obtener explicaciones.";
    }

    const prompt = conceptPrompts[concept];
    if (!prompt) {
        return "Concepto no reconocido.";
    }

    try {
        const response = await ai.models.generateContent({
            model,
            contents: prompt,
        });

        return response.text;
    } catch (error) {
        console.error("Error fetching explanation from Gemini:", error);
        return "Hubo un error al generar la explicación. Por favor, inténtalo de nuevo más tarde.";
    }
};


const invoiceSchema = {
  type: Type.OBJECT,
  properties: {
    numeroFactura: { type: Type.STRING, description: 'El número de la factura o ticket. Si no existe, dejar vacío.' },
    fechaEmision: { type: Type.STRING, description: 'La fecha de la factura en formato AAAA-MM-DD.' },
    clienteNombre: { type: Type.STRING, description: 'El nombre del proveedor o comercio.' },
    clienteNIF: { type: Type.STRING, description: 'El NIF/CIF del proveedor. Si no existe, dejar vacío.' },
    baseImponible: { type: Type.NUMBER, description: 'El importe total antes de impuestos (base imponible).' },
    cuotaIVA: { type: Type.NUMBER, description: 'El importe total del IVA. Si hay varios tipos, sumarlos.' }
  },
  required: ['fechaEmision', 'clienteNombre', 'baseImponible', 'cuotaIVA']
};


export const extractInvoiceDataFromImage = async (base64Image: string, mimeType: string): Promise<Partial<Invoice> | null> => {
    if (!API_KEY) {
        console.error("Gemini API key not configured.");
        return null;
    }

    const imagePart = {
        inlineData: {
            data: base64Image,
            mimeType: mimeType
        }
    };
    
    const textPart = {
        text: "Analiza esta imagen de una factura o ticket de España. Extrae el número de factura, la fecha, el nombre del proveedor, su NIF/CIF, la base imponible total y la cuota de IVA total. Devuelve los datos en el formato JSON especificado. Si un dato no está claramente visible, déjalo como un string vacío o 0 para los números."
    };

    try {
        const response = await ai.models.generateContent({
            model,
            contents: { parts: [imagePart, textPart] },
            config: {
                responseMimeType: "application/json",
                responseSchema: invoiceSchema,
            },
        });

        const jsonString = response.text;
        const parsedData = JSON.parse(jsonString);

        // Calculate tipoIVA from baseImponible and cuotaIVA
        const tipoIVA = (parsedData.baseImponible > 0) 
            ? parseFloat((parsedData.cuotaIVA / parsedData.baseImponible).toFixed(4))
            : 0;

        return { ...parsedData, tipoIVA: isNaN(tipoIVA) ? 0 : tipoIVA };
        
    } catch (error) {
        console.error("Error extracting invoice data from Gemini:", error);
        return null;
    }
};
