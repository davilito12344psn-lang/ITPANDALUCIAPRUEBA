import { isCantabriaDepopulationMunicipality } from "../_shared/cantabria-depopulation.ts";

/**
 * Cantabria AJD (Actos Jurídicos Documentados), isolated regional core.
 *
 * Normative basis: Decreto Legislativo 62/2008, art. 13, consolidated
 * 30/04/2026; RDL 1/1993, arts. 29-31; RDL 17/2018.
 *
 * This module deliberately requires a confirmed taxable base and blocks
 * cases whose special conditions are not yet fully captured.
 */
export type CantabriaAjdDocument =
  | "ordinary_notarial"
  | "habitual_home"
  | "mortgage_loan"
  | "vat_waiver"
  | "protected_public_housing";

export type CantabriaAjdHomeBenefit =
  | "none"
  | "large_or_single_parent_family"
  | "disability_33_to_64"
  | "under_40"
  | "depopulation_municipality"
  | "disability_65_or_more";

export interface CantabriaAjdInput {
  document: CantabriaAjdDocument;
  /** Confirmed taxable base under state AJD rules, not necessarily purchase price. */
  taxableBase: number;
  /** Full property value is required to apply the statutory 300,000 € cap. */
  propertyValue?: number;
  /** Official municipality name and taxable event date for the rural reduced rate. */
  municipality?: string;
  devengoDate?: string;
  /** Only relevant for a habitual-home acquisition. */
  homeBenefit?: CantabriaAjdHomeBenefit;
  /** Confirms the deed actually documents habitual residence where required. */
  habitualResidence?: boolean;
  /** Confirms VPP status and that the transaction is not exempt. */
  protectedHousingNotExempt?: boolean;
  /** Confirms official evidence for the selected personal or municipal eligibility. */
  eligibilityCertified?: boolean;
  /** Whether the acquisition is made pro indiviso by several buyers. */
  coOwnership?: boolean;
  /** Confirms the statutory minimum share is met by the qualifying co-owner. */
  coOwnershipShareRuleSatisfied?: boolean;
  /** Confirms that the reduced rate was expressly requested in the public deed. */
  reducedRateRequestedInDeed?: boolean;
  /** For mortgage loans, the taxable person is the lender under state law. */
  mortgageTaxpayer?: "lender" | "borrower" | "unknown";
  /** Unsupported special situations are rejected instead of guessed. */
  youthEntrepreneurCompany?: boolean;
  industrialParkProductiveUse?: boolean;
  guaranteeCompanyOrPublicEntity?: boolean;
  priorValuationFeeDeduction?: number;
  specialOrExemptOperation?: boolean;
}

const money = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

function assertMoney(name: string, value: number) {
  if (!Number.isFinite(value) || value < 0) throw new Error(name + " no válida.");
}

export function calculateCantabriaAjd(input: CantabriaAjdInput) {
  assertMoney("Base imponible", input.taxableBase);
  if (input.propertyValue !== undefined) assertMoney("Valor total del inmueble", input.propertyValue);
  if (input.priorValuationFeeDeduction !== undefined) assertMoney("Deducción de tasa de valoración", input.priorValuationFeeDeduction);
  if (input.specialOrExemptOperation) throw new Error("Operación exenta o especial no cubierta: no se calcula una cuota automática.");
  if (input.youthEntrepreneurCompany || input.industrialParkProductiveUse || input.guaranteeCompanyOrPublicEntity) {
    throw new Error("Régimen especial empresarial o de garantía pendiente de modelización y acreditación.");
  }
  if (input.priorValuationFeeDeduction && input.priorValuationFeeDeduction > 0) {
    throw new Error("La deducción de tasa de valoración previa requiere verificar expediente, identidad del sujeto pasivo, vigencia y límites; debe revisarse manualmente.");
  }

  let rate: number;
  let taxpayer: "acquirer_or_document_requester" | "lender" = "acquirer_or_document_requester";
  let label: string;
  let capped = false;

  switch (input.document) {
    case "ordinary_notarial":
      rate = 0.015;
      label = "General documentos notariales";
      break;
    case "habitual_home": {
      if (!input.habitualResidence) throw new Error("Debe acreditarse que la vivienda va a constituir la vivienda habitual.");
      if (input.homeBenefit && input.homeBenefit !== "none") {
        if (!input.reducedRateRequestedInDeed) throw new Error("Debe quedar acreditada la solicitud expresa del tipo reducido en el documento notarial cuando sea exigible.");
        if (input.homeBenefit === "depopulation_municipality") {
          if (!input.municipality || !input.devengoDate || !isCantabriaDepopulationMunicipality(input.municipality, input.devengoDate)) {
            throw new Error("El municipio no figura como riesgo o riesgo grave en la Orden PRE/1/2025 aplicable al devengo, o pertenece a la categoría especial pendiente de interpretación. No se aplica el tipo reducido automáticamente.");
          }
        } else if (!input.eligibilityCertified) {
          throw new Error("Debe acreditarse documentalmente la circunstancia personal que da derecho al tipo reducido.");
        }
        if (input.homeBenefit === "disability_33_to_64" || input.homeBenefit === "disability_65_or_more") {
          if (input.coOwnership === undefined) throw new Error("Debe indicarse si la adquisición es individual o en copropiedad.");
          if (input.coOwnership && input.coOwnershipShareRuleSatisfied !== true) throw new Error("Debe confirmarse el cumplimiento de la regla legal de participación mínima en copropiedad para el beneficio por discapacidad.");
        }
        rate = input.homeBenefit === "disability_65_or_more" ? 0.0005 : 0.001;
        label = input.homeBenefit === "disability_65_or_more"
          ? "Vivienda habitual, discapacidad igual o superior al 65 %"
          : "Vivienda habitual con tipo reducido";
      } else {
        rate = 0.01;
        label = "Adquisición de vivienda habitual";
      }
      capped = Boolean(input.homeBenefit && input.homeBenefit !== "none");
      if (capped && !Number.isFinite(input.propertyValue)) throw new Error("Se necesita el valor total del inmueble para aplicar correctamente el límite de 300.000 €.");
      if (capped && Math.abs(input.taxableBase - input.propertyValue!) > 0.01) {
        throw new Error("Para el tipo reducido se requiere confirmar la base AJD y el valor total del inmueble; si difieren, debe revisarse manualmente el límite de 300.000 €.");
      }
      break;
    }
    case "protected_public_housing":
      if (!input.protectedHousingNotExempt) throw new Error("Debe acreditarse la calificación oficial de Vivienda de Protección Pública y que la operación no está exenta.");
      if (!input.reducedRateRequestedInDeed) throw new Error("Debe acreditarse la solicitud del tipo reducido en el documento notarial cuando sea exigible.");
      rate = 0.001;
      label = "Vivienda de Protección Pública no exenta";
      capped = true;
      if (!Number.isFinite(input.propertyValue)) throw new Error("Se necesita el valor total del inmueble para aplicar el límite de 300.000 €.");
      if (Math.abs(input.taxableBase - input.propertyValue!) > 0.01) throw new Error("La base AJD y el valor total de la vivienda protegida deben verificarse manualmente antes de aplicar el límite reducido.");
      break;
    case "mortgage_loan":
      rate = 0.02;
      label = "Préstamo con garantía hipotecaria";
      taxpayer = "lender";
      if (input.mortgageTaxpayer !== "lender") {
        throw new Error("El sujeto pasivo legal del préstamo hipotecario es el prestamista; no se puede presentar esta cuota como deuda tributaria del prestatario.");
      }
      break;
    case "vat_waiver":
      rate = 0.02;
      label = "Renuncia expresa a la exención de IVA";
      break;
    default: {
      const exhaustive: never = input.document;
      throw new Error("Documento no soportado: " + exhaustive);
    }
  }

  let taxableAtReducedRate = input.taxableBase;
  let taxableAtGeneralRate = 0;
  if (capped) {
    const cap = Math.min(input.propertyValue!, 300_000);
    taxableAtReducedRate = Math.min(input.taxableBase, cap);
    taxableAtGeneralRate = Math.max(0, input.taxableBase - cap);
  }
  const reducedQuota = money(taxableAtReducedRate * rate);
  const generalQuota = money(taxableAtGeneralRate * 0.015);
  return {
    jurisdiction: "Cantabria",
    tax: "AJD",
    document: input.document,
    label,
    taxablePerson: taxpayer,
    rate,
    taxableAtReducedRate: money(taxableAtReducedRate),
    taxableAtGeneralRate: money(taxableAtGeneralRate),
    reducedQuota,
    generalQuota,
    estimatedDue: money(reducedQuota + generalQuota),
    cappedAt300000: capped,
    note: taxpayer === "lender"
      ? "La cuota corresponde al prestamista, no al prestatario, conforme al artículo 29 del RDL 1/1993."
      : "Estimación condicionada a que el documento cumpla los requisitos notariales, registrales y de no sujeción/exención de la normativa estatal.",
  };
}
