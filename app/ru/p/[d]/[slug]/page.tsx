import { productMeta, ProductPage, type ProductProps } from "@/app/p/productImpl";

export const revalidate = 86400;
export const generateMetadata = (p: ProductProps) => productMeta(p, "ru");
export default function Page(p: ProductProps) { return ProductPage(p, "ru"); }
