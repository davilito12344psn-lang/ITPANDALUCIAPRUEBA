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
  | "protected_public_housing"
  | "youth_entrepreneur_company"
  | "industrial_park_productive_use"
  | "qualifying_guarantee_entity";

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
  /** Confirms a first notarial copy, valuable/registrable and not subject to ISD, TPO or OS. */
  qualifiesForVariableNotarialAjd?: boolean;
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
  /** All buyers meet a family-based condition when required. */
  allBuyersEligible?: boolean;
  /** Percentage of the acquired property belonging to buyers under 40. */
  eligibleBuyerSharePercent?: number;
  /** Confirms that the reduced rate was expressly requested in the public deed. */
  reducedRateRequestedInDeed?: boolean;
  /** For mortgage loans, the taxable person is the lender under state law. */
  mortgageTaxpayer?: "lender" | "borrower" | "unknown";
  /** Young-entrepreneur company requirements under art. 13.8. */
  allCompanyShareholdersUnder36?: boolean;
  companyFiscalDomicileCantabria?: boolean;
  companyUseOfProperty?: "fiscal_domicile" | "workplace";
  fiveYearCompanyCommitment?: boolean;
  companyFormActivityMajorityAndShareholderDomicileMaintained?: boolean;
  deedIdentifiesShareholdersAgesSharesAndPurpose?: boolean;
  /** Industrial/business park requirements under art. 13.10. */
  qualifyingIndustrialPark?: boolean;
  companyEstablishedInPark?: boolean;
  productiveUseAndFiscalDomicileOrWorkplace?: boolean;
  activityStartedWithinLegalWindow?: boolean;
  employmentIncreasePercent?: number;
  newlyCreatedCompany?: boolean;
  newCompanyNetEmploymentIncrease?: boolean;
  directJobsExpectedWithinTwoYears?: number;
  swornStatementForMoreThan100Jobs?: boolean;
  vatExemptionWaiverInDeed?: boolean;
  /** Guarantee entity requirements under art. 13.11. */
  guaranteeEntityType?: "mutual_guarantee_company" | "public_sector_company";
  cantabriaPublicOwnershipPercent?: number;
  qualifyingGuaranteeRightOperation?: boolean;
  priorValuationFeeAmount?: number;
  priorValuationFeePaid?: boolean;
  priorValuationFeeRefundDue?: boolean;
  sameTaxpayerForFeeAndCurrentTax?: boolean;
  declaredValueAtLeastAdminValuation?: boolean;
  cantabriaManagesAndReceivesCurrentTax?: boolean;
  operationDeclaredAndPaidWithinValuationValidity?: boolean;
  specialOrExemptOperation?: boolean;
}

const money = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

function assertMoney(name: string, value: number) {
  if (!Number.isFinite(value) || value < 0) throw new Error(name + " no válida.");
}

export function calculateCantabriaAjd(input: CantabriaAjdInput) {
  assertMoney("Base imponible", input.taxableBase);
  if (input.qualifiesForVariableNotarialAjd !== true) throw new Error("Debe confirmarse que es primera copia de documento notarial evaluable e inscribible, no sujeta a ISD, TPO ni Operaciones Societarias.");
  if (input.propertyValue !== undefined) assertMoney("Valor total del inmueble", input.propertyValue);
  const valuationFee = input.priorValuationFeeAmount ?? 0;
  assertMoney("Tasa de valoración previa", valuationFee);
  if (input.specialOrExemptOperation) throw new Error("Operación exenta o especial no cubierta: no se calcula una cuota automática.");
  if (valuationFee > 0 && (
    input.priorValuationFeePaid !== true
    || input.priorValuationFeeRefundDue !== false
    || input.sameTaxpayerForFeeAndCurrentTax !== true
    || input.declaredValueAtLeastAdminValuation !== true
    || input.cantabriaManagesAndReceivesCurrentTax !== true
    || input.operationDeclaredAndPaidWithinValuationValidity !== true
  )) {
    throw new Error("No se acreditan todos los requisitos del artículo 13.12 para deducir la tasa de valoración previa.");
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
        if (input.homeBenefit === "large_or_single_parent_family" && input.allBuyersEligible !== true) {
          throw new Error("Para el beneficio familiar debe confirmarse que todos los sujetos pasivos cumplen la condición o que la distribución de cuota se ha revisado manualmente.");
        }
        if (input.homeBenefit === "under_40") {
          if (input.coOwnership === undefined) throw new Error("Debe indicarse si la adquisición es individual o en copropiedad.");
          const share = input.eligibleBuyerSharePercent;
          if (!Number.isFinite(share) || share! <= 0 || share! > 100 || (!input.coOwnership && share !== 100)) {
            throw new Error("Debe indicarse el porcentaje exacto adquirido por compradores menores de 40 años.");
          }
        }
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
    case "youth_entrepreneur_company":
      if (!input.reducedRateRequestedInDeed
        || input.allCompanyShareholdersUnder36 !== true
        || input.companyFiscalDomicileCantabria !== true
        || !input.companyUseOfProperty
        || input.fiveYearCompanyCommitment !== true
        || input.companyFormActivityMajorityAndShareholderDomicileMaintained !== true
        || input.deedIdentifiesShareholdersAgesSharesAndPurpose !== true) {
        throw new Error("No se acreditan todos los requisitos del artículo 13.8 para sociedad participada íntegramente por jóvenes empresarios y mantenimiento durante cinco años.");
      }
      rate = 0.001;
      label = "Sociedad de jóvenes empresarios: domicilio fiscal o centro de trabajo";
      capped = true;
      if (!Number.isFinite(input.propertyValue)) throw new Error("Se necesita el valor total del inmueble para aplicar el límite reducido de 300.000 €.");
      if (Math.abs(input.taxableBase - input.propertyValue!) > 0.01) throw new Error("La base AJD y el valor total del inmueble deben coincidir o revisarse manualmente antes de aplicar el límite.");
      break;
    case "industrial_park_productive_use": {
      if (!input.reducedRateRequestedInDeed
        || input.qualifyingIndustrialPark !== true
        || input.companyEstablishedInPark !== true
        || input.productiveUseAndFiscalDomicileOrWorkplace !== true
        || input.activityStartedWithinLegalWindow !== true
        || input.vatExemptionWaiverInDeed !== false) {
        throw new Error("No se acreditan los requisitos del artículo 13.10 para inmueble productivo en polígono o parque empresarial; tampoco puede concurrir renuncia a la exención de IVA.");
      }
      const jobs = input.directJobsExpectedWithinTwoYears ?? 0;
      if (!Number.isFinite(jobs) || jobs < 0) throw new Error("Previsión de empleo directo no válida.");
      const increase = input.employmentIncreasePercent ?? 0;
      if (!Number.isFinite(increase) || increase < 0) throw new Error("Incremento de empleo no válido.");
      const qualifiesEmployment = input.newlyCreatedCompany === true
        ? input.newCompanyNetEmploymentIncrease === true
        : increase >= 10;
      if (!qualifiesEmployment) throw new Error("No se acredita incremento de empleo mínimo del 10 % o aumento neto de empleo en empresa de nueva creación.");
      if (jobs > 100) {
        if (input.swornStatementForMoreThan100Jobs !== true) throw new Error("Para el tipo del 0,1 % por más de 100 empleos directos se exige declaración jurada de cumplimiento futuro.");
        rate = 0.001;
        label = "Polígono/parque empresarial: incremento de empleo y más de 100 empleos directos";
      } else {
        rate = 0.005;
        label = "Polígono/parque empresarial: incremento mínimo de empleo";
      }
      capped = true;
      if (!Number.isFinite(input.propertyValue)) throw new Error("Se necesita el valor total del inmueble para aplicar el límite reducido de 300.000 €.");
      if (Math.abs(input.taxableBase - input.propertyValue!) > 0.01) throw new Error("La base AJD y el valor total del inmueble deben coincidir o revisarse manualmente antes de aplicar el límite.");
      break;
    }
    case "qualifying_guarantee_entity":
      if (input.qualifyingGuaranteeRightOperation !== true) throw new Error("La operación debe formalizar constitución o cancelación de derechos reales de garantía.");
      if (input.guaranteeEntityType === "mutual_guarantee_company") {
        rate = 0.003;
      } else if (input.guaranteeEntityType === "public_sector_company") {
        if (!Number.isFinite(input.cantabriaPublicOwnershipPercent) || input.cantabriaPublicOwnershipPercent! < 95) {
          throw new Error("La entidad del sector público empresarial debe estar participada por Cantabria al menos en un 95 %.");
        }
        rate = 0.003;
      } else {
        throw new Error("Debe acreditarse que el sujeto pasivo es una sociedad de garantía recíproca o entidad pública empresarial cualificada.");
      }
      label = "Entidad de garantía cualificada";
      break;
    default: {
      const exhaustive: never = input.document;
      throw new Error("Documento no soportado: " + exhaustive);
    }
  }

  let taxableAtReducedRate = input.taxableBase;
  let taxableAtGeneralRate = 0;
  let reducedSharePercent = 100;
  if (input.document === "habitual_home" && input.homeBenefit === "under_40") {
    reducedSharePercent = input.eligibleBuyerSharePercent!;
  }
  if (capped) {
    const cap = Math.min(input.propertyValue!, 300_000) * reducedSharePercent / 100;
    const eligibleShareBase = input.taxableBase * reducedSharePercent / 100;
    taxableAtReducedRate = Math.min(eligibleShareBase, cap);
    taxableAtGeneralRate = Math.max(0, input.taxableBase - taxableAtReducedRate);
  }
  const reducedQuota = money(taxableAtReducedRate * rate);
  const generalQuota = money(taxableAtGeneralRate * 0.015);
  const quotaBeforeValuationDeduction = money(reducedQuota + generalQuota);
  if (valuationFee > quotaBeforeValuationDeduction) {
    throw new Error("La deuda tributaria debe ser igual o superior a la tasa de valoración previa para aplicar la deducción del artículo 13.12.");
  }
  const valuationFeeDeduction = valuationFee > 0 ? money(valuationFee) : 0;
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
    quotaBeforeValuationDeduction,
    priorValuationFeeDeduction: valuationFeeDeduction,
    estimatedDue: money(quotaBeforeValuationDeduction - valuationFeeDeduction),
    cappedAt300000: capped,
    note: taxpayer === "lender"
      ? "La cuota corresponde al prestamista, no al prestatario, conforme al artículo 29 del RDL 1/1993."
      : "Estimación condicionada a que el documento cumpla los requisitos notariales, registrales y de no sujeción/exención de la normativa estatal.",
  };
}
