import { sectionMeta, SectionPage, type SectionProps } from "../sectionImpl";

export const generateMetadata = (p: SectionProps) => sectionMeta(p, "uk");
export default function Section(p: SectionProps) { return SectionPage(p, "uk"); }
