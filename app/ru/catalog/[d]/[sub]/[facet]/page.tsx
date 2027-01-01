import { facetMeta, FacetPageImpl, type FacetProps } from "@/app/catalog/facetImpl";

export const generateMetadata = (p: FacetProps) => facetMeta(p, "ru");
export default function FacetPage(p: FacetProps) { return FacetPageImpl(p, "ru"); }
