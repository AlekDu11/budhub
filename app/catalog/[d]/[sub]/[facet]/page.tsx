import { facetMeta, FacetPageImpl, type FacetProps } from "../../../facetImpl";

export const generateMetadata = (p: FacetProps) => facetMeta(p, "uk");
export default function FacetPage(p: FacetProps) { return FacetPageImpl(p, "uk"); }
