import type { AnalysisResult, PdvSFormData } from '../types';

const croatianMonths = [
    "siječanj", "veljača", "ožujak", "travanj", "svibanj", "lipanj",
    "srpanj", "kolovoz", "rujan", "listopad", "studeni", "prosinac"
];

function getPeriodDetails(period: string): { month: string, year: string } {
    const [monthStr, year] = period.split('/');
    if (!monthStr || !year) return { month: '', year: '' };
    const monthIndex = parseInt(monthStr, 10) - 1;
    return {
        month: croatianMonths[monthIndex] || '',
        year: year
    };
}

export const generatePdvSFormData = (results: AnalysisResult): PdvSFormData => {
    const periodDetails = getPeriodDetails(results.period);
    const taxBaseStr = results.taxBase.toFixed(2).replace('.', ',');

    return {
        naziv_obrasca: "Obrazac PDV-S",
        podaci_porezne_uprave: {
            podrucni_ured_1: "Nadlezna ispostava (upisati)",
            ispostava_2: "Nadlezna ispostava (upisati)"
        },
        podaci_poreznog_obveznika: {
            pdv_identifikacijski_broj_3: `HR${results.oib}`,
            porezni_obveznik_4: results.taxpayerName,
            adresa_5: "Adresa poreznog obveznika (upisati)",
            pdv_identifikacijski_broj_poreznog_zastupnika_6: ""
        },
        razdoblje_prijave_7: {
            namjena: "Prijava za stjecanje dobara i primljene usluge iz drugih država članica Europske unije",
            mjesec: periodDetails.month,
            godina: periodDetails.year
        },
        tablica_stjecanja_usluga: [
            {
                redni_broj_8: "1.",
                kod_drzave_isporucitelja_9: results.supplierCountry,
                pdv_identifikacijski_broj_isporucitelja_10: results.supplierVatId,
                vrijednost_stecenih_dobara_11: "",
                // Fix: Corrected property name by removing trailing quote.
                vrijednost_primljenih_usluga_12: taxBaseStr
            }
        ],
        ukupan_obracun: {
            ukupna_vrijednost_stecenih_dobara_13: "",
            // Fix: Corrected property name by removing trailing quote.
            ukupna_vrijednost_primljenih_usluga_14: taxBaseStr
        },
        izjava_i_potpis: {
            potvrdjujem_istinitost_navedenih_podataka: "Potvrđeno",
            obracun_sastavio_15: results.taxpayerName,
            potpis_16: "",
            // Fix: Corrected property name by removing trailing quote.
            broj_telefona_fax_e_mail_17: "Kontakt podaci (upisati)"
        }
    };
};
