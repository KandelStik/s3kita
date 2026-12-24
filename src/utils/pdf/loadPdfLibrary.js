// Library PDF baru diunduh saat tombol "Unduh PDF" ditekan.
export const loadPdfLibrary = async () => {
  const { jsPDF } = await import('jspdf');
  const { applyPlugin } = await import('jspdf-autotable');

  applyPlugin(jsPDF);

  return jsPDF;
};
