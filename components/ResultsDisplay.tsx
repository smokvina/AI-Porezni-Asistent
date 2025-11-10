import React from 'react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import type { CalculationResult, FormData } from '../types';
import { InfoIcon } from './icons/InfoIcon';
import { DownloadIcon } from './icons/DownloadIcon';
import { WarningIcon } from './icons/WarningIcon';

interface ResultsDisplayProps {
  results: CalculationResult;
  formData: FormData;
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

export const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ results, formData }) => {
  const handleExportPDF = () => {
    const doc = new jsPDF();
    // NOTE: jsPDF's standard fonts have limited support for Unicode characters.
    // Using non-diacritic versions of words to ensure compatibility.

    const pageHeight = doc.internal.pageSize.height || doc.internal.pageSize.getHeight();
    let y = 20;

    const checkPageBreak = (heightNeeded: number) => {
        if (y + heightNeeded > pageHeight - 20) {
            doc.addPage();
            y = 20;
        }
    };

    // Title
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text('AI Porezni Asistent - Izracun PDV-a', 105, y, { align: 'center' });
    y += 15;

    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(`Obracunsko razdoblje: ${formData.period}`, 105, y, { align: 'center' });
    doc.text(`OIB: ${formData.oib}`, 105, y + 5, { align: 'center' });
    y += 20;

    // Card 1: Sazetak
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('1. Sazetak Izracuna PDV-a', 14, y);
    y += 5;

    (doc as any).autoTable({
        startY: y,
        theme: 'grid',
        head: [['Stavka', 'Iznos']],
        body: [
            ['Iznos provizije (Porezna osnovica)', `${formatCurrency(results.taxBase)}`],
            ['Obracunati PDV (25%)', `${formatCurrency(results.vatAmount)}`],
            [{ content: 'Ukupni trosak', styles: { fontStyle: 'bold' } }, { content: `${formatCurrency(results.totalCost)}`, styles: { fontStyle: 'bold' } }],
        ],
        didDrawPage: (data: any) => { y = data.cursor?.y || y; }
    });
    y = (doc as any).autoTable.previous.finalY + 15;

    // Card 2: Upute za e-Poreznu
    checkPageBreak(70);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text(`2. Upute za e-Poreznu (${formData.period})`, 14, y);
    y += 10;
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('A) Obrazac PDV', 14, y);
    y += 7;
    doc.setFont('helvetica', 'normal');
    doc.text(`- Redak II. 10 (Porezna osnovica): Unesite ${results.taxBase.toFixed(2)}`, 20, y);
    y += 7;
    doc.text(`- Redak II. 10 (Iznos PDV-a): Unesite ${results.vatAmount.toFixed(2)}`, 20, y);
    y += 7;
    doc.text(`- Redak IV. (Obveza PDV-a za uplatu): Unesite ${results.vatAmount.toFixed(2)}`, 20, y);
    y += 12;
    
    checkPageBreak(70);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('B) Obrazac PDV-S', 14, y);
    y += 7;
    doc.setFont('helvetica', 'normal');
    doc.text("Popunite jedan redak u tablici 'III. Podaci o primljenim uslugama' sa sljedecim vrijednostima:", 14, y);
    y += 7;
    doc.text("- Stupac 2 (Zemlja clanica isporucitelja): NL", 20, y);
    y += 7;
    doc.text("- Ime isporucitelja: Booking.com B.V.", 20, y);
    y += 7;
    doc.text("- Stupac 3 (PDV ID isporucitelja): 805734958B01", 20, y);
    y += 7;
    doc.text(`- Stupac 4 (Vrijednost primljenih usluga): Unesite ${results.taxBase.toFixed(2)} EUR`, 20, y);
    y += 15;

    // Card 3: Podaci za Uplatu
    checkPageBreak(50);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('3. Podaci za Uplatu PDV-a', 14, y);
    y += 5;

    (doc as any).autoTable({
        startY: y,
        theme: 'grid',
        head: [['Opis', 'Vrijednost']],
        body: [
            ['Iznos za uplatu', `${formatCurrency(results.vatAmount)}`],
            ['IBAN primatelja', 'HR1210010051863000160'],
            ['Model i Poziv na broj', `HR68 1201-${formData.oib}`],
        ],
        didDrawPage: (data: any) => { y = data.cursor?.y || y; }
    });
    
    y = (doc as any).autoTable.previous.finalY + 10;
    
    checkPageBreak(10);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'italic');
    doc.text('Rok za uplatu je do kraja tekuceg mjeseca za prethodno obracunsko razdoblje.', 14, y);

    doc.save(`PDV_Izracun_${formData.period.replace('/', '-')}.pdf`);
  };
    
  return (
    <div className="space-y-6 animate-fade-in">
        <div className="flex justify-end">
            <button
                onClick={handleExportPDF}
                className="inline-flex items-center gap-2 bg-green-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-green-700 transition-colors shadow-sm"
            >
                <DownloadIcon />
                Preuzmi kao PDF
            </button>
        </div>

        {/* IZLAZ 1: Sažetak Izračuna PDV-a */}
        <ResultCard title="Sažetak Izračuna PDV-a">
            <table className="w-full text-left">
                <tbody>
                    <tr className="border-b border-slate-200">
                        <td className="py-2 text-slate-600">Iznos provizije (Porezna osnovica)</td>
                        <td className="py-2 text-right font-medium">{formatCurrency(results.taxBase)}</td>
                    </tr>
                    <tr className="border-b border-slate-200">
                        <td className="py-2 text-slate-600">Obračunati PDV (25%)</td>
                        <td className="py-2 text-right font-medium text-red-600">{formatCurrency(results.vatAmount)}</td>
                    </tr>
                    <tr>
                        <td className="py-2 font-bold text-slate-800">Ukupni trošak</td>
                        <td className="py-2 text-right font-bold text-slate-800">{formatCurrency(results.totalCost)}</td>
                    </tr>
                </tbody>
            </table>
        </ResultCard>

        {/* IZLAZ 2: Detaljne Upute za e-Poreznu */}
        <ResultCard title={`Upute za e-Poreznu (${formData.period})`}>
            <div className="space-y-6">
                <div>
                    <h4 className="font-semibold text-slate-700">A) Obrazac PDV</h4>
                    <ul className="list-disc list-inside mt-2 space-y-1 text-slate-600">
                        <li><span className="font-semibold">Redak II. 10 (Porezna osnovica):</span> Unesite <code className="bg-slate-100 text-slate-800 px-2 py-1 rounded">{results.taxBase.toFixed(2)}</code></li>
                        <li><span className="font-semibold">Redak II. 10 (Iznos PDV-a):</span> Unesite <code className="bg-slate-100 text-slate-800 px-2 py-1 rounded">{results.vatAmount.toFixed(2)}</code></li>
                        <li><span className="font-semibold">Redak IV. (Obveza PDV-a za uplatu):</span> Unesite <code className="bg-slate-100 text-slate-800 px-2 py-1 rounded">{results.vatAmount.toFixed(2)}</code></li>
                    </ul>
                </div>
                <div>
                    <h4 className="font-semibold text-slate-700">B) Obrazac PDV-S</h4>
                    <p className="text-sm text-slate-500 mt-1">U tablici 'III. Podaci o primljenim uslugama' popunite jedan redak sa sljedećim podacima:</p>
                    <div className="mt-3 space-y-2 text-sm">
                        <div className="flex justify-between items-center p-2 rounded-md bg-slate-50">
                            <span className="text-slate-600">Zemlja članica isporučitelja (Stupac 2):</span>
                            <code className="font-medium text-slate-800 text-base">NL</code>
                        </div>
                         <div className="flex justify-between items-center p-2 rounded-md bg-slate-50">
                            <span className="text-slate-600">Ime isporučitelja (ako polje postoji):</span>
                            <code className="font-medium text-slate-800 text-base">Booking.com B.V.</code>
                        </div>
                        <div className="flex flex-col p-2 rounded-md bg-slate-50">
                            <div className="flex justify-between items-center">
                                <span className="text-slate-600">PDV ID isporučitelja (Stupac 3):</span>
                                <code className="font-medium text-slate-800 text-base">805734958B01</code>
                            </div>
                            <div className="mt-2 flex items-start gap-2 text-xs text-amber-800 bg-amber-100 p-2 rounded-md border border-amber-200">
                                <WarningIcon />
                                <span><b>Važno:</b> Uvijek provjerite odgovara li ovaj PDV ID onome navedenom na vašem računu.</span>
                            </div>
                        </div>
                        <div className="flex justify-between items-center p-2 rounded-md bg-slate-50">
                            <span className="text-slate-600">Vrijednost usluga u EUR (Stupac 4):</span>
                            <code className="font-medium text-slate-800 text-base">{results.taxBase.toFixed(2)}</code>
                        </div>
                    </div>
                </div>
            </div>
        </ResultCard>

        {/* IZLAZ 3: Podaci za Uplatu PDV-a */}
        <ResultCard title="Podaci za Uplatu PDV-a">
            <div className="space-y-3">
                <div className="flex justify-between items-center">
                    <span className="text-slate-600">Iznos za uplatu:</span>
                    <span className="font-bold text-lg text-red-600">{formatCurrency(results.vatAmount)}</span>
                </div>
                 <div className="flex flex-col">
                    <span className="text-sm text-slate-600">IBAN primatelja:</span>
                    <span className="font-mono text-slate-800">HR1210010051863000160</span>
                </div>
                 <div className="flex flex-col">
                    <span className="text-sm text-slate-600">Model i Poziv na broj:</span>
                    <span className="font-mono text-slate-800">HR68 1201-{formData.oib}</span>
                </div>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-200 flex items-start gap-2 text-sm text-slate-500">
                <InfoIcon />
                <span>Rok za uplatu je do kraja tekućeg mjeseca za prethodno obračunsko razdoblje.</span>
            </div>
        </ResultCard>
    </div>
  );
};