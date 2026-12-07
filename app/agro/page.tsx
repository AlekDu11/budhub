import { CompanyPage } from "@/components/CompanyPage";
import { companyOf } from "@/lib/companies";

export const metadata = { title: `${companyOf("agro").direction} | 3Д БудТорг` };

export default function Page() {
  return <CompanyPage id="agro" />;
}
