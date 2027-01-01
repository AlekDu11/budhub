import { productMeta, ProductPage, type ProductProps } from "../../productImpl";

export const revalidate = 86400;
export const generateMetadata = (p: ProductProps) => productMeta(p, "uk");
export default function Page(p: ProductProps) { return ProductPage(p, "uk"); }
