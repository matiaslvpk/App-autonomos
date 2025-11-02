
export interface Client {
  id: string;
  nombre: string;
  nif: string;
}

export interface Invoice {
  id: string;
  tipoMovimiento: MovementType;
  numeroFactura: string;
  fechaEmision: string; // YYYY-MM-DD
  clienteId: string;
  clienteNombre: string;
  clienteNIF: string;
  descripcion: string;
  baseImponible: number;
  tipoIVA: IVAType | number;
  cuotaIVA: number;
  tipoIRPF?: IRPFType;
  cuotaIRPF: number;
  total: number;
  actividadIAE?: ActivityIAE;
  clasificacionGasto?: ExpenseClassification;
}

export enum MovementType {
  Ingreso = 'Ingreso',
  Gasto = 'Gasto',
}

export enum ActivityIAE {
  Concierto = 'Concierto/Actuación Artística',
  Ensenanza = 'Enseñanza Musical (Exenta IVA)',
}

export enum ExpenseClassification {
  Sujeta = 'Gasto Deducible (Sujeto a IVA)',
  Mixto = 'Gasto Mixto/Común (Prorrata)',
  Exenta = 'Gasto No Deducible o Exento',
}

export enum IVAType {
  General = 0.21,
  Reducido = 0.10,
  SuperReducido = 0.04,
  Exento = 0.00,
}

export enum IRPFType {
  General = 0.15,
  Reducido = 0.07,
  NoAplica = 0.00,
}
