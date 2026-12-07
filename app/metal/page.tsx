import { CompanyPage } from "@/components/CompanyPage";
import { companyOf } from "@/lib/companies";

export const metadata = { title: `${companyOf("metal").direction} | 3Д БудТорг` };

export default function Page() {
  return <CompanyPage id="metal" />;
}
