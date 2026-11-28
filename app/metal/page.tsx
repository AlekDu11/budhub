import { CompanyPage } from "@/components/CompanyPage";
import { companyOf } from "@/lib/companies";

export const metadata = { title: `${companyOf("metal").direction} | budhub` };

export default function Page() {
  return <CompanyPage id="metal" />;
}
