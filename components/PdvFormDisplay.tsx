import React from 'react';
import type { PdvFormData, PdvTableRow } from '../utils/pdvFormHelper';

interface PdvFormDisplayProps {
    pdvData: PdvFormData;
}

const FormRow: React.FC<{ row: PdvTableRow, isBold?: boolean }> = ({ row, isBold }) => {
    const isHeader = ['I.', 'II.', 'III.', 'IV.', 'V.', 'VI.'].some(prefix => row.opis.startsWith(prefix));

    return (
        <div className={`grid grid-cols-12 text-sm border-t border-slate-200 ${isBold || isHeader ? 'font-bold' : ''} ${isHeader ? 'bg-slate-100' : ''}`}>
            <div className="col-span-8 px-3 py-2 border-r border-slate-200">{row.opis}</div>
            <div className="col-span-2 px-3 py-2 border-r border-slate-200 text-right">{row.porezna_osnovica}</div>
            <div className="col-span-2 px-3 py-2 text-right">{row.pdv_po_stopi}</div>
        </div>
    );
};

export const PdvFormDisplay: React.FC<PdvFormDisplayProps> = ({ pdvData }) => {
    return (
        <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-200">
            <h3 className="text-xl font-bold text-slate-800 mb-1">{pdvData.naziv_obrasca}</h3>
            <div className="text-xs text-slate-600 border border-slate-200 bg-slate-50 rounded-md p-2 mb-4 space-y-1">
                <p><strong className="font-semibold">Porezni obveznik:</strong> {pdvData.podaci_poreznog_obveznika.porezni_obveznik}</p>
                <p><strong className="font-semibold">PDV ID:</strong> {pdvData.podaci_poreznog_obveznika.pdv_identifikacijski_broj_oib}</p>
                <p><strong className="font-semibold">Razdoblje:</strong> {pdvData.podaci_poreznog_obveznika.prijava_za_razdoblje}</p>
            </div>
            
            <div className="border border-slate-200 rounded-lg overflow-hidden">
                <div className="grid grid-cols-12 text-sm bg-slate-50 font-bold text-slate-800">
                    <div className="col-span-8 px-3 py-2 border-r border-slate-200">OPIS</div>
                    <div className="col-span-2 px-3 py-2 border-r border-slate-200 text-right">POREZNA OSNOVICA</div>
                    <div className="col-span-2 px-3 py-2 text-right">PDV</div>
                </div>
                {pdvData.tablica_obracuna_pdv.map((row, index) => {
                    if (row.porezna_osnovica || row.pdv_po_stopi) {
                        return <FormRow key={index} row={row} />;
                    }
                    return null;
                })}
            </div>
        </div>
    );
};
