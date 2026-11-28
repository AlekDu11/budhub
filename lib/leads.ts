export type Lead = {
  id: number; name: string; company: string; phone: string; dir: string; source: string;
  stage: "Нова" | "В роботі" | "КП надіслано" | "Оплачено" | "Втрачено"; manager: string; sum: string; time: string; note: string;
};

export const stages: Lead["stage"][] = ["Нова", "В роботі", "КП надіслано", "Оплачено", "Втрачено"];

export const leads: Lead[] = [
  { id: 1, name: "Олександр К.", company: "ТОВ «Будівельник»", phone: "+380 67 ••• •• 12", dir: "Металопрокат", source: "Google Ads", stage: "Нова", manager: "—", sum: "≈ 140 000", time: "5 хв тому", note: "Арматура А500 Ø12, 4 т, доставка Київ" },
  { id: 2, name: "Ірина М.", company: "Фасад-Профі", phone: "+380 50 ••• •• 48", dir: "Фасад", source: "Instagram", stage: "Нова", manager: "—", sum: "≈ 62 000", time: "22 хв тому", note: "Мінвата 100 мм + клей, об'єкт в Ірпені" },
  { id: 3, name: "Сергій Ш.", company: "Промавтоматика", phone: "+380 93 ••• •• 07", dir: "Металопрокат", source: "Telegram", stage: "В роботі", manager: "Дмитро", sum: "≈ 18 000", time: "1 год тому", note: "Круг 40Х Ø60, різка по 2 м" },
  { id: 4, name: "Андрій П.", company: "Приватний", phone: "+380 66 ••• •• 91", dir: "Будматеріали", source: "Органіка", stage: "КП надіслано", manager: "Марина", sum: "≈ 54 000", time: "3 год тому", note: "Металочерепиця мат 0,5, 180 м²" },
  { id: 5, name: "Наталія Б.", company: "Вікна-Сервіс", phone: "+380 97 ••• •• 33", dir: "Металопрокат", source: "Google Ads", stage: "Оплачено", manager: "Дмитро", sum: "79 350", time: "вчора", note: "Лист оцинкований 0,7 мм, 1,5 т" },
  { id: 6, name: "Віктор Л.", company: "СК «Горизонт»", phone: "+380 68 ••• •• 72", dir: "Будматеріали", source: "Viber", stage: "В роботі", manager: "Марина", sum: "≈ 210 000", time: "вчора", note: "Сендвіч-панелі стінові 100 мм, склад" },
  { id: 7, name: "Максим А.", company: "Оснастка", phone: "+380 95 ••• •• 19", dir: "Металопрокат", source: "Органіка", stage: "Втрачено", manager: "Дмитро", sum: "≈ 9 000", time: "2 дні тому", note: "Обрав іншого постачальника за ціною" },
];
