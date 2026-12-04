import React, { useState, useRef } from 'react';
import { X, Upload, FileSpreadsheet, CheckCircle2 } from 'lucide-react';
import { parseUploadedWorkbook } from '../lib/excelExportImport';
import { ReferenceData, ImportShipment, ExportShipment } from '../types/pccl';

interface UploadWorkbookModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportSuccess: (
    refData?: Partial<ReferenceData>,
    imports?: ImportShipment[],
    exports?: ExportShipment[],
    mode?: 'replace' | 'merge'
  ) => void;
}

export const UploadWorkbookModal: React.FC<UploadWorkbookModalProps> = ({
  isOpen,
  onClose,
  onImportSuccess,
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [parseResult, setParseResult] = useState<{
    refData?: Partial<ReferenceData>;
    imports?: ImportShipment[];
    exports?: ExportShipment[];
    warnings: string[];
  } | null>(null);
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setFile(selected);
    setIsParsing(true);
    setUploadError('');
    try {
      const parsed = await parseUploadedWorkbook(selected);
      setParseResult(parsed);
    } catch (err: any) {
      setUploadError(`Error reading file: ${err.message || 'Unknown error'}`);
    } finally {
      setIsParsing(false);
    }
  };

  const handleApply = () => {
    if (!parseResult) return;
    onImportSuccess(
      parseResult.refData,
      parseResult.imports,
      parseResult.exports,
      importMode
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Upload className="w-4 h-4 text-blue-600" />
              Upload Reference Excel Workbook (.xlsx / .csv)
            </h3>
            <p className="text-xs text-slate-500">
              Upload "Shipment_Details data base.xlsx" or any PCCL supplies spreadsheet.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200/60"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs">
          {/* File input / drop area */}
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-xl p-6 text-center cursor-pointer bg-slate-50 hover:bg-blue-50/30 transition"
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".xlsx,.xls,.csv"
              className="hidden"
            />
            <FileSpreadsheet className="w-10 h-10 text-blue-600 mx-auto mb-2" />
            <p className="font-semibold text-slate-800 text-sm">
              {file ? file.name : 'Click to select or drag & drop Excel workbook'}
            </p>
            <p className="text-slate-500 text-xs mt-1">
              Supports .xlsx, .xls, and .csv files with standard PCCL sheets.
            </p>
            {file && (
              <span className="inline-block mt-2 font-mono text-[11px] text-blue-700 bg-blue-100 px-2 py-0.5 rounded">
                {(file.size / 1024).toFixed(1)} KB
              </span>
            )}
          </div>

          {uploadError && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-lg text-xs">
              {uploadError}
            </div>
          )}

          {/* Parsing status & findings */}
          {isParsing && (
            <div className="p-3 bg-blue-50 text-blue-800 rounded-lg text-center animate-pulse">
              Parsing workbook sheets, formulas, and shipment columns...
            </div>
          )}

          {parseResult && (
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-3">
              <span className="font-bold text-slate-800 block text-xs">
                Parsed Workbook Content Summary:
              </span>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-white p-2.5 rounded border border-slate-200">
                  <span className="text-[10px] text-slate-500 block">Tenders Detected</span>
                  <span className="font-bold text-slate-900 font-mono text-sm">
                    {parseResult.refData?.tenders?.length || 0}
                  </span>
                </div>
                <div className="bg-white p-2.5 rounded border border-slate-200">
                  <span className="text-[10px] text-slate-500 block">Import Shipments</span>
                  <span className="font-bold text-blue-700 font-mono text-sm">
                    {parseResult.imports?.length || 0}
                  </span>
                </div>
                <div className="bg-white p-2.5 rounded border border-slate-200">
                  <span className="text-[10px] text-slate-500 block">Export Shipments</span>
                  <span className="font-bold text-emerald-700 font-mono text-sm">
                    {parseResult.exports?.length || 0}
                  </span>
                </div>
              </div>

              {/* Import Mode: Merge vs Replace */}
              <div className="pt-2 border-t border-slate-200">
                <label className="block font-semibold text-slate-700 mb-1">Import Action:</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setImportMode('merge')}
                    className={`p-2.5 rounded-lg border text-left transition ${
                      importMode === 'merge'
                        ? 'border-blue-600 bg-blue-50/70 text-blue-900 font-semibold'
                        : 'border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    <span className="block text-xs">Merge with Existing Data</span>
                    <span className="block text-[10px] text-slate-500 font-normal">
                      Appends new records and preserves historical tenders.
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setImportMode('replace')}
                    className={`p-2.5 rounded-lg border text-left transition ${
                      importMode === 'replace'
                        ? 'border-red-600 bg-red-50/70 text-red-900 font-semibold'
                        : 'border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    <span className="block text-xs">Replace Current Data</span>
                    <span className="block text-[10px] text-slate-500 font-normal">
                      Overwrites current dataset with uploaded workbook.
                    </span>
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!parseResult}
              onClick={handleApply}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold rounded-lg shadow-xs transition flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Apply Imported Data</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
