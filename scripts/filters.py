"""
Catalog filters for the transport section (motorcycles, quads, scooters, e-scooters, bicycles).

Reads the supplier characteristics (public/data/media-full.json) and the product names
(public/data/transport.json), and writes public/data/filters.json:
  { "<code>": { "Об'єм двигуна": "126–200 см³", "Потужність": "12–17 к.с.", ..., "_hp": 13.5, "_cc": 200 } }
Colour variants of one model share the supplier's characteristics, so a model's data also fills
its other colours. Values are grouped into ranges people choose by; nothing is guessed from the
model number alone.

Run after the media or the catalog files change:  python3 scripts/filters.py
"""
import json
import re
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "public" / "data"
SUBS = {"Мотоцикли", "Квадроцикли", "Скутери", "Мопеди", "Електроскутери", "Електромотоцикли",
        "Електроквадроцикли", "Електротрицикли", "Електровелосипеди", "Велосипеди", "Велобіги", "Самокати", "Електросамокати"}
ICE = {"Мотоцикли", "Квадроцикли", "Скутери", "Мопеди"}
BIKE = {"Велосипеди", "Велобіги", "Електровелосипеди", "Самокати"}

COLOUR = r"(,?\s*(червон|чорн|син|сір|сiр|cір|зелен|біл|жовт|помаранч|оранж|матов|камуфл|фіолет|рожев|золот|срібл|бірюз|хакі|коричн|блакит|бордов)[а-яіїє\-]*)+.*$"


def model(n: str) -> str:
    n = re.sub(r"\(.*?\)", "", n)
    n = re.sub(COLOUR, "", n, flags=re.I)
    return re.sub(r"\s+", " ", n).strip(" ,").lower()


def num(s: str):
    m = re.search(r"(\d+(?:[.,]\d+)?)", s or "")
    return float(m.group(1).replace(",", ".")) if m else None


def ch_get(ch, pattern):
    for k, v in ch or []:
        if re.search(pattern, k, re.I):
            return v
    return ""


def fmt(v: float) -> str:
    return str(int(v)) if v == int(v) else str(v).replace(".", ",")


def bucket(v, edges, unit, step=0):
    """edges [8, 12, 17, 25] -> «до 8 к.с.», «8–12 к.с.», ..., «понад 25 к.с.»"""
    if v <= edges[0]:
        return f"до {fmt(edges[0])} {unit}"
    for a, b in zip(edges, edges[1:]):
        if v <= b:
            return f"{fmt(a + step)}–{fmt(b)} {unit}"
    return f"понад {fmt(edges[-1])} {unit}"


def ice(n, ch, sub):
    out = {}
    low = n.lower()
    cc = num(ch_get(ch, r"об.?єм двигуна")) or num((re.search(r"(\d{2,4}(?:[.,]\d+)?)\s*(?:см3|см³|cc|куб)", n, re.I) or [None, ""])[1])
    if cc and 30 <= cc <= 1500:
        out["Об'єм двигуна"] = bucket(cc, [50, 125, 200, 250, 300], "см³", step=1)
        out["_cc"] = cc
    hp = None
    p = ch_get(ch, r"^потужність$|потужність двигуна, л/с")
    if p and re.search(r"к\.?\s?с|л\.?\s?с|^\s*\d+(?:[.,]\d+)?\s*$", p, re.I):
        hp = num(p)
    if hp is None:
        m = re.search(r"(\d+(?:[.,]\d+)?)\s*(?:к\.?\s?с|кс)(?![а-яіїє])", n, re.I)
        hp = num(m.group(1)) if m else None
    if hp is None:
        kw = num(ch_get(ch, r"потужність двигуна квт|потужність.*квт"))
        hp = round(kw * 1.36, 1) if kw else None
    if hp and 1 <= hp <= 200:
        out["Потужність"] = bucket(hp, [8, 12, 17, 25], "к.с.")
        out["_hp"] = hp
    if sub == "Мотоцикли":
        t = f"{ch_get(ch, r'^тип$')} {n}".lower()
        kind = ("Пітбайк" if re.search(r"піт|pit", t) else "Ендуро" if re.search(r"ендуро|enduro", t)
                else "Дорожньо-кросовий" if "дорожньо-крос" in t else "Кросовий" if re.search(r"крос|cross", t)
                else "Дорожній" if "дорожн" in t else None)
        if kind:
            out["Тип мотоцикла"] = kind
    cool = ch_get(ch, r"охолодження").lower() or ("вода" in low and "рідинне") or ""
    if cool:
        out["Охолодження"] = ("Повітряно-масляне" if "повітр" in cool and ("масл" in cool or "олій" in cool)
                              else "Масляне" if ("масл" in cool or "олій" in cool) else "Рідинне" if re.search(r"рідин|вод", cool)
                              else "Повітряне" if "повітр" in cool else None)
        if not out["Охолодження"]:
            del out["Охолодження"]
    st = ch_get(ch, r"тип старту|запуск").lower()
    if st:
        e, k = "електр" in st, re.search(r"кік|кик|ручн", st)
        out["Запуск"] = "Електростартер і кікстарт" if e and k else "Електростартер" if e else "Кікстарт" if k else None
        if not out["Запуск"]:
            del out["Запуск"]
    tr = ch_get(ch, r"трансміс|кпп|коробка").lower()
    if tr:
        g = re.search(r"(\d)\s*-?\s*ступ", tr)
        out["Коробка передач"] = ("Варіатор (автомат)" if re.search(r"cvt|варіатор|автомат", tr)
                                  else f"Механічна, {g.group(1)} передач" if g and int(g.group(1)) >= 5
                                  else f"Механічна, {g.group(1)} передачі" if g else "Механічна" if "механ" in tr else None)
        if not out["Коробка передач"]:
            del out["Коробка передач"]
    if sub == "Квадроцикли" and re.search(r"4\s?[xх]\s?4|4wd", f"{n} {ch_get(ch, r'привод')}", re.I):
        out["Привід"] = "Повний 4x4"
    return out


def electric(n, ch):
    out = {}
    w = num(ch_get(ch, r"номінальна потужність|потужність"))
    if w is None:
        m = re.search(r"(\d{3,4})\s*(?:w|вт)(?![а-яіїє])", n, re.I)
        w = num(m.group(1)) if m else None
    if w and 100 <= w <= 20000:
        out["Потужність"] = ("до 1000 Вт" if w < 1000 else "1000–1999 Вт" if w < 2000 else "2000–2999 Вт" if w < 3000 else "від 3000 Вт")
        out["_hp"] = round(w / 735.5, 2)
    bat = ch_get(ch, r"тип акумулятора").lower()
    if bat:
        out["Тип акумулятора"] = ("Графеновий" if "графен" in bat else "LiFePO4" if "lifepo" in bat
                                  else "Літій-іонний" if re.search(r"li-?ion|літ", bat) else "Свинцево-кислотний" if "свинц" in bat else None)
        if not out["Тип акумулятора"]:
            del out["Тип акумулятора"]
    v = re.search(r"\b(36|48|60|72)\s?v\b", n, re.I)
    if v:
        out["Напруга"] = f"{v.group(1)} В"
    return out


def bike(n, ch):
    out = {}
    # names say «колеса 26"» or «к27,5" р17"» (к = wheels, р = frame)
    m = re.search(r"колес[аоі]?\s*(\d{2}(?:[.,]5)?)|\bк(\d{2}(?:[.,]5)?)(?=[\s\"″,]|$)", n, re.I)
    wheel = num(ch_get(ch, r"розмір коліс|діаметр коліс")) or (num(m.group(1) or m.group(2)) if m else None)
    if wheel and 10 <= wheel <= 29:
        out["Розмір коліс"] = f'{fmt(wheel)}"'
    fm = re.search(r"рама\s*(\d{2})\s*[\"″]|\bр(\d{2})(?=[\s\"″,]|$)", n, re.I)
    if fm and 10 <= int(fm.group(1) or fm.group(2)) <= 24:
        out["Розмір рами"] = f'{fm.group(1) or fm.group(2)}"'
    fr = (ch_get(ch, r"матеріал рами") + " " + n).lower()
    if "алюм" in fr:
        out["Рама"] = "Алюмінієва"
    elif "стал" in fr:
        out["Рама"] = "Сталева"
    cls = ch_get(ch, r"^клас$").lower()
    if "дитяч" in cls:
        out["Для кого"] = "Дитячий"
    elif "жіноч" in cls:
        out["Для кого"] = "Жіночий"
    return out


def main():
    items = json.load(open(DATA / "transport.json"))
    media = json.load(open(DATA / "media-full.json"))
    by_model = defaultdict(list)
    for it in items:
        ch = (media.get(str(it["c"])) or {}).get("ch")
        if ch:
            by_model[model(it["n"])].append(ch)
    out = {}
    for it in items:
        sub = it["s"]
        if sub not in SUBS:
            continue
        ch = (media.get(str(it["c"])) or {}).get("ch") or (by_model.get(model(it["n"])) or [None])[0]
        f = ice(it["n"], ch, sub) if sub in ICE else bike(it["n"], ch) if sub in BIKE else electric(it["n"], ch)
        if f:
            out[str(it["c"])] = f
    (DATA / "filters.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")))
    print(len(out), "items with filters")
    for sub in sorted(SUBS):
        xs = [it for it in items if it["s"] == sub]
        if not xs:
            continue
        keys = defaultdict(int)
        for it in xs:
            for k in out.get(str(it["c"]), {}):
                if not k.startswith("_"):
                    keys[k] += 1
        print(f"  {sub} ({len(xs)}):", ", ".join(f"{k} {v}" for k, v in sorted(keys.items(), key=lambda x: -x[1])))


if __name__ == "__main__":
    main()
