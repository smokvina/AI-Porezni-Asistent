import type { AnalysisResult } from '../types';

export interface PdvTableRow {
    opis: string;
    porezna_osnovica: string;
    pdv_po_stopi: string;
}

export interface PdvFormData {
    naziv_obrasca: string;
    podaci_poreznog_obveznika: {
        porezni_obveznik: string;
        pdv_identifikacijski_broj_oib: string;
        nadlezna_ispostava_porezne_uprave: string;
        prijava_za_razdoblje: string;
    };
    tablica_obracuna_pdv: PdvTableRow[];
}

function formatDateRange(period: string): string {
    const [month, year] = period.split('/');
    if (!month || !year) return period;

    const monthInt = parseInt(month, 10);
    const yearInt = parseInt(year, 10);
    const lastDay = new Date(yearInt, monthInt, 0).getDate();
    
    const formattedMonth = month.padStart(2, '0');
    const formattedLastDay = lastDay.toString().padStart(2, '0');

    return `OD 01.${formattedMonth}. DO ${formattedLastDay}.${formattedMonth}. GOD. ${year}`;
}

export const generatePdvFormData = (results: AnalysisResult): PdvFormData => {
    const taxBaseStr = results.taxBase.toFixed(2).replace('.', ',');
    const vatAmountStr = results.vatAmount.toFixed(2).replace('.', ',');

    return {
        naziv_obrasca: "Obrazac PDV",
        podaci_poreznog_obveznika: {
            porezni_obveznik: results.taxpayerName,
            pdv_identifikacijski_broj_oib: `HR${results.oib}`,
            nadlezna_ispostava_porezne_uprave: "Nadlezna ispostava (upisati)",
            prijava_za_razdoblje: formatDateRange(results.period)
        },
        tablica_obracuna_pdv: [
            { "opis": "OBRAČUN PDV-a U OBAVLJENIM TRANSAKCIJAMA DOBARA I USLUGA UKUPNO (I. + II.)", "porezna_osnovica": taxBaseStr, "pdv_po_stopi": "XX XXX" },
            { "opis": "I. TRANSAKCIJE KOJE NE PODLIJEŽU OPOREZIVANJU I OSLOBOĐENE - UKUPNO", "porezna_osnovica": "", "pdv_po_stopi": "XX XXX" },
            { "opis": "1. ISPORUKE U RH ZA KOJE PDV OBRAČUNAVA PRIMATELJ (tuzemni prijenos porezne obveze)", "porezna_osnovica": "", "pdv_po_stopi": "XX XXX" },
            { "opis": "2. ISPORUKE DOBARA OBAVLJENE U DRUGIM DRŽAVAMA ČLANICAMA", "porezna_osnovica": "", "pdv_po_stopi": "XX XXX" },
            { "opis": "3. ISPORUKE DOBARA UNUTAR EU", "porezna_osnovica": "", "pdv_po_stopi": "XX XXX" },
            { "opis": "4. OBAVLJENE USLUGE UNUTAR EU", "porezna_osnovica": "", "pdv_po_stopi": "XX XXX" },
            { "opis": "5. OBAVLJENE ISPORUKE OSOBAMA BEZ SJEDIŠTA U RH", "porezna_osnovica": "", "pdv_po_stopi": "XX XXX" },
            { "opis": "6. SASTAVLJANJE I POSTAVLJANJE DOBARA U DRUGOJ DRŽAVI ČLANICI EU", "porezna_osnovica": "", "pdv_po_stopi": "XX XXX" },
            { "opis": "7. ISPORUKE NOVIH PRIJEVOZNIH SREDSTAVA U EU", "porezna_osnovica": "", "pdv_po_stopi": "XX XXX" },
            { "opis": "8. TUZEMNE ISPORUKE", "porezna_osnovica": "", "pdv_po_stopi": "XX XXX" },
            { "opis": "9. IZVOZNE ISPORUKE", "porezna_osnovica": "", "pdv_po_stopi": "XX XXX" },
            { "opis": "10. OSTALA OSLOBOĐENJA", "porezna_osnovica": "", "pdv_po_stopi": "XX XXX" },
            { "opis": "II. OPOREZIVE TRANSAKCIJE - UKUPNO", "porezna_osnovica": taxBaseStr, "pdv_po_stopi": vatAmountStr },
            { "opis": "1. ISPORUKE DOBARA I USLUGA U RH po stopi 5%", "porezna_osnovica": "", "pdv_po_stopi": "" },
            { "opis": "2. ISPORUKE DOBARA I USLUGA U RH po stopi 13%", "porezna_osnovica": "", "pdv_po_stopi": "" },
            { "opis": "3. ISPORUKE DOBARA I USLUGA U RH po stopi 25%", "porezna_osnovica": "", "pdv_po_stopi": "" },
            { "opis": "4. PRIMLJENE ISPORUKE U RH ZA KOJE PDV OBRAČUNAVA PRIMATELJ", "porezna_osnovica": "", "pdv_po_stopi": "" },
            { "opis": "5. STJECANJE DOBARA UNUTAR EU po stopi 5%", "porezna_osnovica": "", "pdv_po_stopi": "" },
            { "opis": "6. STJECANJE DOBARA UNUTAR EU po stopi 13%", "porezna_osnovica": "", "pdv_po_stopi": "" },
            { "opis": "7. STJECANJE DOBARA UNUTAR EU po stopi 25%", "porezna_osnovica": "", "pdv_po_stopi": "" },
            { "opis": "8. PRIMLJENE USLUGE IZ EU po stopi 5%", "porezna_osnovica": "", "pdv_po_stopi": "" },
            { "opis": "9. PRIMLJENE USLUGE IZ EU po stopi 13%", "porezna_osnovica": "", "pdv_po_stopi": "" },
            { "opis": "10. PRIMLJENE USLUGE IZ EU po stopi 25%", "porezna_osnovica": taxBaseStr, "pdv_po_stopi": vatAmountStr },
            { "opis": "11. PRIMLJENE ISPORUKE DOBARA I USLUGA OD POREZNIH OBVEZNIKA BEZ SJEDIŠTA U RH po stopi 5%", "porezna_osnovica": "", "pdv_po_stopi": "" },
            { "opis": "12. PRIMLJENE ISPORUKE DOBARA I USLUGA OD POREZNIH OBVEZNIKA BEZ SJEDIŠTA U RH po stopi 13%", "porezna_osnovica": "", "pdv_po_stopi": "" },
            { "opis": "13. PRIMLJENE ISPORUKE DOBARA I USLUGA OD POREZNIH OBVEZNIKA BEZ SJEDIŠTA U RH po stopi 25%", "porezna_osnovica": "", "pdv_po_stopi": "" },
            { "opis": "14. NAKNADNO OSLOBOĐENJE IZVOZA U OKVIRU OSOBNOG PUTNIČKOG PROMETA", "porezna_osnovica": "", "pdv_po_stopi": "" },
            { "opis": "15. OBRAČUNANI PDV PRI UVOZU", "porezna_osnovica": "", "pdv_po_stopi": "" },
            { "opis": "III. OBRAČUNANI PRETPOREZ - UKUPNO", "porezna_osnovica": "", "pdv_po_stopi": "" },
            { "opis": "1. - 14. (Sve stavke pretporeza)", "porezna_osnovica": "", "pdv_po_stopi": "" },
            { "opis": "15. ISPRAVCI PRETPOREZA", "porezna_osnovica": "XX XXX", "pdv_po_stopi": "" },
            { "opis": "IV. OBVEZA PDV-a U OBRAČUNSKOM RAZDOBLJU: ZA UPLATU (II.-III.)", "porezna_osnovica": "XX XXX", "pdv_po_stopi": vatAmountStr },
            { "opis": "V. PO PRETHODNOM OBRAČUNU NEUPLAČENI PDV DO DANA PODNOŠENJA OVE PRIJAVE", "porezna_osnovica": "X X X X X", "pdv_po_stopi": "" },
            { "opis": "VI. UKUPNO RAZLIKA: ZA UPLATU/ZA POVRAT", "porezna_osnovica": "XX XXX", "pdv_po_stopi": vatAmountStr },
        ]
    };
};
