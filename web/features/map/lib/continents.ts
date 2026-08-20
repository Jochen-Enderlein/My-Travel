// Maps ISO 3166-1 alpha-2 country codes (as returned by Nominatim's
// address.country_code, lowercase) to their continent, in German.
const COUNTRY_TO_CONTINENT: Record<string, string> = {
    // Europa
    al: "Europa", ad: "Europa", at: "Europa", by: "Europa", be: "Europa", ba: "Europa", bg: "Europa",
    hr: "Europa", cy: "Europa", cz: "Europa", dk: "Europa", ee: "Europa", fo: "Europa", fi: "Europa",
    fr: "Europa", de: "Europa", gi: "Europa", gr: "Europa", hu: "Europa", is: "Europa", ie: "Europa",
    im: "Europa", it: "Europa", je: "Europa", xk: "Europa", lv: "Europa", li: "Europa", lt: "Europa",
    lu: "Europa", mt: "Europa", md: "Europa", mc: "Europa", me: "Europa", nl: "Europa", mk: "Europa",
    no: "Europa", pl: "Europa", pt: "Europa", ro: "Europa", ru: "Europa", sm: "Europa", rs: "Europa",
    sk: "Europa", si: "Europa", es: "Europa", se: "Europa", ch: "Europa", ua: "Europa", gb: "Europa",
    va: "Europa", gg: "Europa",

    // Asien
    af: "Asien", am: "Asien", az: "Asien", bh: "Asien", bd: "Asien", bt: "Asien", bn: "Asien",
    kh: "Asien", cn: "Asien", ge: "Asien", hk: "Asien", in: "Asien", id: "Asien", ir: "Asien",
    iq: "Asien", il: "Asien", jp: "Asien", jo: "Asien", kz: "Asien", kw: "Asien", kg: "Asien",
    la: "Asien", lb: "Asien", mo: "Asien", my: "Asien", mv: "Asien", mn: "Asien", mm: "Asien",
    np: "Asien", kp: "Asien", om: "Asien", pk: "Asien", ps: "Asien", ph: "Asien", qa: "Asien",
    sa: "Asien", sg: "Asien", kr: "Asien", lk: "Asien", sy: "Asien", tw: "Asien", tj: "Asien",
    th: "Asien", tl: "Asien", tr: "Asien", tm: "Asien", ae: "Asien", uz: "Asien", vn: "Asien",
    ye: "Asien",

    // Afrika
    dz: "Afrika", ao: "Afrika", bj: "Afrika", bw: "Afrika", bf: "Afrika", bi: "Afrika", cm: "Afrika",
    cv: "Afrika", cf: "Afrika", td: "Afrika", km: "Afrika", cg: "Afrika", cd: "Afrika", ci: "Afrika",
    dj: "Afrika", eg: "Afrika", gq: "Afrika", er: "Afrika", sz: "Afrika", et: "Afrika", ga: "Afrika",
    gm: "Afrika", gh: "Afrika", gn: "Afrika", gw: "Afrika", ke: "Afrika", ls: "Afrika", lr: "Afrika",
    ly: "Afrika", mg: "Afrika", mw: "Afrika", ml: "Afrika", mr: "Afrika", mu: "Afrika", ma: "Afrika",
    mz: "Afrika", na: "Afrika", ne: "Afrika", ng: "Afrika", rw: "Afrika", st: "Afrika", sn: "Afrika",
    sc: "Afrika", sl: "Afrika", so: "Afrika", za: "Afrika", ss: "Afrika", sd: "Afrika", tz: "Afrika",
    tg: "Afrika", tn: "Afrika", ug: "Afrika", zm: "Afrika", zw: "Afrika", eh: "Afrika",

    // Nordamerika
    ag: "Nordamerika", bs: "Nordamerika", bb: "Nordamerika", bz: "Nordamerika", ca: "Nordamerika",
    cr: "Nordamerika", cu: "Nordamerika", dm: "Nordamerika", do: "Nordamerika", sv: "Nordamerika",
    gd: "Nordamerika", gt: "Nordamerika", ht: "Nordamerika", hn: "Nordamerika", jm: "Nordamerika",
    mx: "Nordamerika", ni: "Nordamerika", pa: "Nordamerika", kn: "Nordamerika", lc: "Nordamerika",
    vc: "Nordamerika", tt: "Nordamerika", us: "Nordamerika", gl: "Nordamerika", pr: "Nordamerika",

    // Südamerika
    ar: "Südamerika", bo: "Südamerika", br: "Südamerika", cl: "Südamerika", co: "Südamerika",
    ec: "Südamerika", gy: "Südamerika", py: "Südamerika", pe: "Südamerika", sr: "Südamerika",
    uy: "Südamerika", ve: "Südamerika", fk: "Südamerika",

    // Ozeanien
    au: "Ozeanien", fj: "Ozeanien", ki: "Ozeanien", mh: "Ozeanien", fm: "Ozeanien", nr: "Ozeanien",
    nz: "Ozeanien", pw: "Ozeanien", pg: "Ozeanien", ws: "Ozeanien", sb: "Ozeanien", to: "Ozeanien",
    tv: "Ozeanien", vu: "Ozeanien", nc: "Ozeanien", pf: "Ozeanien",

    // Antarktis
    aq: "Antarktis", tf: "Antarktis",
};

export const continentForCountryCode = (countryCode?: string): string | undefined =>
    countryCode ? COUNTRY_TO_CONTINENT[countryCode.toLowerCase()] : undefined;

export const TOTAL_COUNTRIES = new Set(Object.keys(COUNTRY_TO_CONTINENT)).size;
