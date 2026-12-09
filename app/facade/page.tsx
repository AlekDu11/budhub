import { CompanyPage } from "@/components/CompanyPage";
import { companyOf } from "@/lib/companies";

export const metadata = { title: `${companyOf("facade").direction} | ДІЯ БудТорг Хаб` };

export default function Page() {
  return <CompanyPage id="facade" />;
}
