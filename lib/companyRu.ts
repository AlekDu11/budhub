import { COMPANY } from "@/lib/company";
import { RU } from "@/lib/ru";

/** Company details for the Russian pages: the same facts, in Russian. */
export const COMPANY_RU = {
  legalName: COMPANY.legalName.replace(/^ТОВ/, "ООО"),
  vat: COMPANY.vat.replace("платник ПДВ", "плательщик НДС").replace("ІПН", "ИНН"),
  legalAddress: RU[COMPANY.legalAddress] ?? COMPANY.legalAddress,
};
