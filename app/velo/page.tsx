import { CompanyPage } from "@/components/CompanyPage";
import { companyOf } from "@/lib/companies";

export const metadata = { title: `${companyOf("velo").direction} | DIYA TORG` };

export default function Page() {
  return <CompanyPage id="velo" />;
}
