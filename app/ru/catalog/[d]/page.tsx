import { sectionMeta, SectionPage, type SectionProps } from "@/app/catalog/sectionImpl";

export const generateMetadata = (p: SectionProps) => sectionMeta(p, "ru");
export default function Section(p: SectionProps) { return SectionPage(p, "ru"); }
