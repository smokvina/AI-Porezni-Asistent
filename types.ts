import { PdvFormData } from './utils/pdvFormHelper';

export interface FormData {
  taxBase: string;
  oib: string;
  period: string;
  taxpayerName: string;
}

export interface AnalysisResult {
  taxBase: number;
  vatAmount: number;
  totalCost: number;
  oib: string;
  period: string;
  supplierName: string;
  supplierVatId: string;
  supplierCountry: string;
  taxpayerName: string;
}

// PDV-S Form Interfaces
export interface PdvSTableRow {
  redni_broj_8: string;
  kod_drzave_isporucitelja_9: string;
  pdv_identifikacijski_broj_isporucitelja_10: string;
  vrijednost_stecenih_dobara_11: string;
  vrijednost_primljenih_usluga_12: string;
}

export interface PdvSFormData {
  naziv_obrasca: string;
  podaci_porezne_uprave: {
    podrucni_ured_1: string;
    ispostava_2: string;
  };
  podaci_poreznog_obveznika: {
    pdv_identifikacijski_broj_3: string;
    porezni_obveznik_4: string;
    adresa_5: string;
    pdv_identifikacijski_broj_poreznog_zastupnika_6: string;
  };
  razdoblje_prijave_7: {
    namjena: string;
    mjesec: string;
    godina: string;
  };
  tablica_stjecanja_usluga: PdvSTableRow[];
  ukupan_obracun: {
    ukupna_vrijednost_stecenih_dobara_13: string;
    ukupna_vrijednost_primljenih_usluga_14: string;
  };
  izjava_i_potpis: {
    potvrdjujem_istinitost_navedenih_podataka: string;
    obracun_sastavio_15: string;
    potpis_16: string;
    broj_telefona_fax_e_mail_17: string;
  };
}


export { PdvFormData };