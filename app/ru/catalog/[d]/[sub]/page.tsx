import { subMeta, SubPage, type SubProps } from "@/app/catalog/subImpl";

export const generateMetadata = (p: SubProps) => subMeta(p, "ru");
export default function Subcategory(p: SubProps) { return SubPage(p, "ru"); }
