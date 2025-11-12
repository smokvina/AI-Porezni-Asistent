import React from 'react';
import type { PdvSFormData } from '../types';

interface PdvSFormDisplayProps {
  pdvSData: PdvSFormData;
  onFormChange: (field: keyof PdvSFormData['podaci_poreznog_obveznika'] | keyof PdvSFormData['izjava_i_potpis'], value: string) => void;
}

const EditableField: React.FC<{label: string, value: string, onChange: (value: string) => void, placeholder: string}> = ({ label, value, onChange, placeholder }) => (
    <div>
        <label className="text-xs font-semibold text-slate-600">{label}</label>
        <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full text-xs p-1 bg-white border border-slate-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
        />
    </div>
);


export const PdvSFormDisplay: React.FC<PdvSFormDisplayProps> = ({ pdvSData, onFormChange }) => {
    const { podaci_poreznog_obveznika, razdoblje_prijave_7, tablica_stjecanja_usluga, ukupan_obracun, izjava_i_potpis } = pdvSData;
    const firstRow = tablica_stjecanja_usluga[0];

    return (
    <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-200">
        <h3 className="text-xl font-bold text-slate-800 mb-1">{pdvSData.naziv_obrasca}</h3>
        <p className="text-sm text-slate-500 mb-4">{razdoblje_prijave_7.namjena}</p>
        
        <div className="text-xs text-slate-600 border border-slate-200 bg-slate-50 rounded-md p-3 mb-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><strong className="font-semibold">Porezni obveznik:</strong> {podaci_poreznog_obveznika.porezni_obveznik_4}</div>
            <div><strong className="font-semibold">PDV ID:</strong> {podaci_poreznog_obveznika.pdv_identifikacijski_broj_3}</div>
             <div className="sm:col-span-2">
                <EditableField
                    label="Adresa poreznog obveznika:"
                    value={podaci_poreznog_obveznika.adresa_5}
                    onChange={(val) => onFormChange('adresa_5', val)}
                    placeholder="Unesite vašu adresu"
                />
            </div>
             <div className="sm:col-span-2">
                <EditableField
                    label="Kontakt (email/telefon):"
                    value={izjava_i_potpis.broj_telefona_fax_e_mail_17}
                    onChange={(val) => onFormChange('broj_telefona_fax_e_mail_17', val)}
                    placeholder="Unesite email ili telefon"
                />
            </div>
        </div>
        
        <div className="text-center bg-slate-100 p-1 rounded-md mb-4">
            <p className="text-sm font-semibold text-slate-700">
                Za mjesec: {razdoblje_prijave_7.mjesec} godina {razdoblje_prijave_7.godina}.
            </p>
        </div>
        
        <div className="border border-slate-200 rounded-lg overflow-hidden">
            <div className="grid grid-cols-6 text-sm bg-slate-50 font-bold text-slate-800">
                <div className="col-span-1 px-3 py-2 border-r border-slate-200">Red. br.</div>
                <div className="col-span-1 px-3 py-2 border-r border-slate-200">Kôd države</div>
                <div className="col-span-2 px-3 py-2 border-r border-slate-200">PDV ID isporučitelja</div>
                <div className="col-span-2 px-3 py-2 text-right">Vrijednost usluga (EUR)</div>
            </div>
            {firstRow && (
                <div className="grid grid-cols-6 text-sm text-slate-700 border-t border-slate-200">
                    <div className="col-span-1 px-3 py-2 border-r border-slate-200">{firstRow.redni_broj_8}</div>
                    <div className="col-span-1 px-3 py-2 border-r border-slate-200 font-mono">{firstRow.kod_drzave_isporucitelja_9}</div>
                    <div className="col-span-2 px-3 py-2 border-r border-slate-200 font-mono">{firstRow.pdv_identifikacijski_broj_isporucitelja_10}</div>
                    <div className="col-span-2 px-3 py-2 text-right font-medium">{firstRow.vrijednost_primljenih_usluga_12}</div>
                </div>
            )}
             <div className="grid grid-cols-6 text-sm text-slate-800 border-t border-slate-200 bg-slate-50 font-bold">
                <div className="col-span-4 px-3 py-2 border-r border-slate-200 text-right">UKUPNO:</div>
                <div className="col-span-2 px-3 py-2 text-right">{ukupan_obracun.ukupna_vrijednost_primljenih_usluga_14}</div>
            </div>
        </div>
    </div>
  );
};
