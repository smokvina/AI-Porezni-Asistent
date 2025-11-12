import React from 'react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import type { AnalysisResult, PdvFormData, PdvSFormData } from '../types';
import { InfoIcon } from './icons/InfoIcon';
import { DownloadIcon } from './icons/DownloadIcon';
import { PdvFormDisplay } from './PdvFormDisplay';
import { PdvSFormDisplay } from './PdvSFormDisplay';


interface ResultsDisplayProps {
  results: AnalysisResult[];
  pdvFormsData: PdvFormData[];
  pdvSFormsData: PdvSFormData[];
  onPdvSFormChange: (index: number, field: keyof PdvSFormData['podaci_poreznog_obveznika'] | keyof PdvSFormData['izjava_i_potpis'], value: string) => void;
}

const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('hr-HR', { style: 'currency', currency: 'EUR' }).format(value);
};

const ResultCard: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-200">
        <h3 className="text-xl font-bold text-slate-800 mb-4">{title}</h3>
        {children}
    </div>
);

export const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ results, pdvFormsData, pdvSFormsData, onPdvSFormChange }) => {
  
  const getSafeFileName = (name: string) => name.replace(/[^a-z0-9]/gi, '_').toLowerCase();

  const handleExportAnalysisPDF = (result: AnalysisResult) => {
    const doc = new jsPDF();
    let y = 15;
    
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text('Analiza Računa i Obračun PDV-a', 105, y, { align: 'center' });
    y += 15;

    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    (doc as any).autoTable({
        startY: y, theme: 'plain',
        body: [
            ['Porezni obveznik:', result.taxpayerName],
            ['PDV ID (OIB):', `HR${result.oib}`],
            ['Obračunsko razdoblje:', result.period],
        ],
    });
    y = (doc as any).autoTable.previous.finalY + 15;
    
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('Podaci za Uplatu PDV-a', 14, y);
    y += 8;
    (doc as any).autoTable({
        startY: y, theme: 'grid',
        head: [['Opis', 'Vrijednost']],
        body: [
            ['Iznos za uplatu', `${result.vatAmount.toFixed(2).replace('.', ',')} EUR`],
            ['IBAN primatelja', 'HR1210010051863000160'],
            ['Model i Poziv na broj', `HR68 1201-${result.oib}`],
        ],
    });
     y = (doc as any).autoTable.previous.finalY + 10;
        
    doc.setFontSize(10);
    doc.setFont('helvetica', 'italic');
    doc.text('Ovo je informativni izračun. Za konačnu potvrdu i podnošenje obratite se svom računovođi.', 14, y);

    const safeName = getSafeFileName(result.taxpayerName);
    doc.save(`Analiza_PDV_${safeName}_${result.period.replace('/', '-')}.pdf`);
  };

  const handleExportPdvFormPDF = (pdvData: PdvFormData) => {
    const doc = new jsPDF();
    let y = 15;

    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text(pdvData.naziv_obrasca, 14, y);
    y += 8;
    
    doc.setFontSize(10);
    (doc as any).autoTable({
        startY: y, theme: 'plain',
        body: [
            ['Porezni obveznik:', pdvData.podaci_poreznog_obveznika.porezni_obveznik],
            ['PDV ID (OIB):', pdvData.podaci_poreznog_obveznika.pdv_identifikacijski_broj_oib],
            ['Razdoblje:', pdvData.podaci_poreznog_obveznika.prijava_za_razdoblje],
        ],
    });
    y = (doc as any).autoTable.previous.finalY + 5;
    
    const pdvTableBody = pdvData.tablica_obracuna_pdv
        .filter(row => row.porezna_osnovica || row.pdv_po_stopi)
        .map(row => [row.opis, row.porezna_osnovica, row.pdv_po_stopi]);

    (doc as any).autoTable({
        startY: y, theme: 'grid',
        head: [['OPIS', 'POREZNA OSNOVICA (EUR)', 'IZNOS PDV-a (EUR)']],
        body: pdvTableBody,
        columnStyles: { 0: { cellWidth: 100 }, 1: { cellWidth: 35, halign: 'right' }, 2: { cellWidth: 35, halign: 'right' }}
    });
    
    const safeName = getSafeFileName(pdvData.podaci_poreznog_obveznika.porezni_obveznik);
    doc.save(`PDV_Obrazac_${safeName}_${pdvData.podaci_poreznog_obveznika.prijava_za_razdoblje.split(' ')[1].replace(/\./g, '-')}.pdf`);
  };

  const handleExportPdvSFormPDF = (pdvSData: PdvSFormData) => {
    const doc = new jsPDF();
    let y = 15;
    
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text(pdvSData.naziv_obrasca, 14, y);
    y += 8;
    
    doc.setFontSize(10);
     (doc as any).autoTable({
        startY: y, theme: 'plain',
        body: [
            ['Porezni obveznik:', pdvSData.podaci_poreznog_obveznika.porezni_obveznik_4],
            ['PDV ID (OIB):', pdvSData.podaci_poreznog_obveznika.pdv_identifikacijski_broj_3],
            ['Adresa:', pdvSData.podaci_poreznog_obveznika.adresa_5],
            ['Razdoblje:', `${pdvSData.razdoblje_prijave_7.mjesec} ${pdvSData.razdoblje_prijave_7.godina}`],
        ],
    });
    y = (doc as any).autoTable.previous.finalY + 5;
    
    const pdvsTableBody = pdvSData.tablica_stjecanja_usluga.map(row => [
        row.redni_broj_8,
        row.kod_drzave_isporucitelja_9,
        row.pdv_identifikacijski_broj_isporucitelja_10,
        row.vrijednost_primljenih_usluga_12,
    ]);

    (doc as any).autoTable({
        startY: y, theme: 'grid',
        head: [['Red.br.', 'Kod drzave', 'PDV ID isporucitelja', 'Vrijednost usluga (EUR)']],
        body: pdvsTableBody,
    });
     y = (doc as any).autoTable.previous.finalY + 10;

    doc.text(`Sastavio: ${pdvSData.izjava_i_potpis.obracun_sastavio_15}`, 14, y);
    doc.text(`Kontakt: ${pdvSData.izjava_i_potpis.broj_telefona_fax_e_mail_17}`, 14, y + 5);
    
    const safeName = getSafeFileName(pdvSData.podaci_poreznog_obveznika.porezni_obveznik_4);
    doc.save(`PDVS_Obrazac_${safeName}_${pdvSData.razdoblje_prijave_7.mjesec}-${pdvSData.razdoblje_prijave_7.godina}.pdf`);
  };

  return (
    <div className="space-y-6 animate-fade-in">
        <h2 className="text-2xl font-bold text-slate-800">Rezultati i Obrasci</h2>
        
        {results.map((result, index) => {
          const pdvData = pdvFormsData[index];
          const pdvSData = pdvSFormsData[index];
          if (!pdvData || !pdvSData) return null;

          return (
            <div key={index} className="space-y-6 border-t-4 border-dashed border-slate-300 pt-6">
              <div className="p-3 bg-blue-100 rounded-lg flex flex-col sm:flex-row justify-between items-center gap-4">
                <h3 className="font-bold text-blue-800 text-lg text-center sm:text-left">Obračun #{index + 1} | Razdoblje: {result.period}</h3>
                <div className="flex items-center gap-2 flex-wrap justify-center">
                    <button onClick={() => handleExportAnalysisPDF(result)} className="inline-flex items-center gap-1.5 bg-slate-600 text-white text-xs font-semibold py-1.5 px-3 rounded-md hover:bg-slate-700 transition-colors"><DownloadIcon/> Analiza</button>
                    <button onClick={() => handleExportPdvFormPDF(pdvData)} className="inline-flex items-center gap-1.5 bg-blue-600 text-white text-xs font-semibold py-1.5 px-3 rounded-md hover:bg-blue-700 transition-colors"><DownloadIcon/> PDV Obrazac</button>
                    <button onClick={() => handleExportPdvSFormPDF(pdvSData)} className="inline-flex items-center gap-1.5 bg-green-600 text-white text-xs font-semibold py-1.5 px-3 rounded-md hover:bg-green-700 transition-colors"><DownloadIcon/> PDV-S Obrazac</button>
                </div>
              </div>
              
              <PdvSFormDisplay 
                pdvSData={pdvSData} 
                onFormChange={(field, value) => onPdvSFormChange(index, field, value)}
              />

              <PdvFormDisplay pdvData={pdvData} />

              <ResultCard title={`Podaci za Uplatu PDV-a (Obračun #${index + 1})`}>
                  <div className="space-y-3">
                      <div className="flex justify-between items-center">
                          <span className="text-slate-600">Iznos za uplatu:</span>
                          <span className="font-bold text-lg text-red-600">{formatCurrency(result.vatAmount)}</span>
                      </div>
                       <div className="flex flex-col">
                          <span className="text-sm text-slate-600">IBAN primatelja:</span>
                          <span className="font-mono text-slate-800">HR1210010051863000160</span>
                      </div>
                       <div className="flex flex-col">
                          <span className="text-sm text-slate-600">Model i Poziv na broj:</span>
                          <span className="font-mono text-slate-800">HR68 1201-{result.oib}</span>
                      </div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-slate-200 flex items-start gap-2 text-sm text-slate-500">
                      <InfoIcon />
                      <span>Rok za uplatu je do kraja tekućeg mjeseca za prethodno obračunsko razdoblje. Za službenu potvrdu obratite se Poreznoj upravi ili vašem knjigovođi.</span>
                  </div>
              </ResultCard>
            </div>  
          )
        })}
    </div>
  );
};
