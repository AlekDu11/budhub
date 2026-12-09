import { CompanyPage } from "@/components/CompanyPage";
import { companyOf } from "@/lib/companies";

export const metadata = { title: `${companyOf("build").direction} | DIYA shop` };

export default function Page() {
  return <CompanyPage id="build" />;
}
