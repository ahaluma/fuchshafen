// Ersatz für die Sprachdatei von Fuchsinseln: Das Probestück zeigt nur Ziffern 0 bis 9.
export const digits = v => String(v);
export const deci = (v, unit = 1) => String(v / unit).replace('.', ',').replace('-', '−');
