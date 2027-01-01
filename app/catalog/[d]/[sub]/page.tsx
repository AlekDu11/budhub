import { subMeta, SubPage, type SubProps } from "../../subImpl";

export const generateMetadata = (p: SubProps) => subMeta(p, "uk");
export default function Subcategory(p: SubProps) { return SubPage(p, "uk"); }
