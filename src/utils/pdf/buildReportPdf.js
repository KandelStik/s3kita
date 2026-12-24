import { MONTH_NAMES, REPORT_CATEGORIES } from '../../constants/config.js';
import { nextMonth } from '../date.js';
import { formatDate, formatPercent, sortAlphabetically } from '../format.js';
import { toPdfSafeText } from './toPdfSafeText.js';

export const buildReportPdf = (JsPdf, options) => {
  const { R: reports, from, to } = options;

  const doc = new JsPdf({
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 15;
  const contentWidth = pageWidth - 2 * margin;
  const green = [14, 90, 76];
  const textColor = [33, 37, 41];
  const mutedColor = [100, 107, 112];
  const lineColor = [205, 210, 208];

  const sortedReports = [...reports].sort(
    (x, y) => x.date.localeCompare(y.date) || x.id - y.id,
  );

  const ds = sortedReports.map((r) => r.date);

  const period =
    !from && !to
      ? 'Semua periode (' +
        formatDate(ds[0]) +
        ' s.d. ' +
        formatDate(ds[ds.length - 1]) +
        ')'
      : (from ? formatDate(from) : formatDate(ds[0])) +
        ' s.d. ' +
        (to ? formatDate(to) : formatDate(ds[ds.length - 1]));

  const now = new Date();

  const tzv = new Intl.DateTimeFormat('id-ID', {
    timeZoneName: 'short',
  })
    .formatToParts(now)
    .find((p) => p.type === 'timeZoneName');

  const tz = tzv
    ? {
        'GMT+7': 'WIB',
        'GMT+8': 'WITA',
        'GMT+9': 'WIT',
      }[tzv.value] || tzv.value
    : '';

  const stamp =
    now.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }) +
    ', pukul ' +
    now.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }) +
    ' ' +
    tz;

  const total = sortedReports.length;
  const sel = sortedReports.filter((r) => r.status === 'Selesai').length;
  const pro = sortedReports.filter((r) => r.status === 'Diproses').length;
  const bel = total - sel - pro;
  const cm = {};

  REPORT_CATEGORIES.forEach((c) => (cm[c] = 0));

  sortedReports.forEach((r) => {
    cm[r.cat] = (cm[r.cat] || 0) + 1;
  });

  const catRows = [
    ...REPORT_CATEGORIES,
    ...Object.keys(cm)
      .filter((c) => !REPORT_CATEGORIES.includes(c))
      .sort(sortAlphabetically),
  ].map((c) => [c, cm[c]]);

  let y = 0;

  const ensureSpace = (h) => {
    if (y + h > pageHeight - 22) {
      doc.addPage();
      y = 20;
    }
  };

  const addSection = (t) => {
    ensureSpace(24);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(...green);
    doc.text(t, margin, y);
    doc.setDrawColor(...green);
    doc.setLineWidth(0.4);
    doc.line(margin, y + 2, pageWidth - margin, y + 2);
    y += 8;
  };

  // 1. Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(...green);
  doc.text('REKAPITULASI LAPORAN WARGA', margin, 22);
  doc.setDrawColor(...green);
  doc.setLineWidth(0.9);
  doc.line(margin, 26, pageWidth - margin, 26);

  [
    ['Nama RT/RW', 'RT 05 / RW 03'],
    ['Periode Laporan', period],
    ['Tanggal Dibuat', stamp],
  ].forEach(([a, b], i) => {
    const yy = 34 + i * 6.5;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(...textColor);
    doc.text(a, margin, yy);
    doc.setFont('helvetica', 'normal');
    doc.text(': ' + b, margin + 38, yy);
  });

  doc.setDrawColor(...lineColor);
  doc.setLineWidth(0.3);
  doc.line(margin, 52, pageWidth - margin, 52);
  y = 62;
  // 2. Ringkasan
  addSection('1. Ringkasan Pengaduan');

  const gap = 4;
  const cw = (contentWidth - 3 * gap) / 4;

  const boxes = [
    ['Total Laporan Masuk', total, 'semua status', green],
    ['Laporan Selesai', sel, 'status Selesai', [22, 128, 60]],
    ['Laporan Diproses', pro, 'status Diproses', [180, 83, 9]],
    ['Belum Ditangani', bel, 'status Diterima', [185, 28, 28]],
  ];

  boxes.forEach(([l, v, c, col], i) => {
    const x = margin + i * (cw + gap);

    doc.setFillColor(246, 248, 247);
    doc.setDrawColor(...lineColor);
    doc.setLineWidth(0.2);
    doc.rect(x, y, cw, 26, 'FD');
    doc.setFillColor(...col);
    doc.rect(x, y, cw, 1.6, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.setTextColor(...col);

    doc.text(String(v), x + cw / 2, y + 13, {
      align: 'center',
    });

    doc.setFontSize(8.5);
    doc.setTextColor(...textColor);

    doc.text(l, x + cw / 2, y + 19, {
      align: 'center',
    });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...mutedColor);

    doc.text(c, x + cw / 2, y + 23.2, {
      align: 'center',
    });
  });

  y += 34;
  // 3. Kategori
  addSection('2. Rekapitulasi Berdasarkan Kategori');

  const tbs = {
    font: 'helvetica',
    fontSize: 9.5,
    cellPadding: 2.4,
    textColor: textColor,
    lineColor: lineColor,
    lineWidth: 0.2,
  };

  doc.autoTable({
    startY: y,
    margin: {
      left: margin,
      right: margin,
      top: 20,
      bottom: 22,
    },
    theme: 'grid',
    styles: tbs,
    headStyles: {
      fillColor: green,
      textColor: 255,
      fontStyle: 'bold',
    },
    footStyles: {
      fillColor: [232, 240, 237],
      textColor: textColor,
      fontStyle: 'bold',
    },
    alternateRowStyles: {
      fillColor: [246, 248, 247],
    },
    showFoot: 'lastPage',
    rowPageBreak: 'avoid',
    head: [['No', 'Kategori', 'Jumlah Laporan', 'Persentase']],
    body: catRows.map(([c, n], i) => [
      i + 1,
      toPdfSafeText(c),
      n,
      formatPercent(n, total),
    ]),
    foot: [['', 'Total', total, total ? '100%' : '0%']],
    columnStyles: {
      0: {
        cellWidth: 14,
        halign: 'center',
      },
      2: {
        halign: 'right',
        cellWidth: 40,
      },
      3: {
        halign: 'right',
        cellWidth: 40,
      },
    },
    didParseCell: (d) => {
      if (d.section === 'head' && (d.column.index === 2 || d.column.index === 3)) {
        d.cell.styles.halign = 'right';
      }

      if (d.section === 'head' && d.column.index === 0) {
        d.cell.styles.halign = 'center';
      }

      if (d.section === 'foot' && (d.column.index === 2 || d.column.index === 3)) {
        d.cell.styles.halign = 'right';
      }
    },
  });

  y = doc.lastAutoTable.finalY + 10;
  // 4. Visualisasi
  addSection('3. Visualisasi Data');

  const nice = (m) => {
    const st = Math.max(1, Math.ceil(Math.max(m, 1) / 5));

    return [st, st * Math.ceil(Math.max(m, 1) / st)];
  };

  const frame = (h, title) => {
    ensureSpace(h + 4);
    doc.setDrawColor(...lineColor);
    doc.setLineWidth(0.2);
    doc.rect(margin, y, contentWidth, h);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(...textColor);
    doc.text(title, margin + 4, y + 7);
  };

  const grid = (px, py, pw, ph, max, st) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setLineWidth(0.15);

    for (let v = 0; v <= max; v += st) {
      const yy = py + ph - (v / max) * ph;

      doc.setDrawColor(v ? 225 : 150, v ? 228 : 155, v ? 226 : 153);
      doc.line(px, yy, px + pw, yy);
      doc.setTextColor(...mutedColor);

      doc.text(String(v), px - 2, yy + 1, {
        align: 'right',
      });
    }
  };

  const H1 = 66;

  frame(H1, 'Grafik Batang: Jumlah Laporan Berdasarkan Kategori');

  {
    const px = margin + 14;
    const py = y + 14;
    const pw = contentWidth - 22;
    const ph = H1 - 32;
    const vals = catRows.map((x) => x[1]);
    const [st, mx] = nice(Math.max(...vals));

    grid(px, py, pw, ph, mx, st);

    const sl = pw / catRows.length;
    const bw = Math.min(18, sl * 0.5);

    catRows.forEach(([c, n], i) => {
      const cx = px + sl * (i + 0.5);
      const bh = (n / mx) * ph;

      if (n) {
        doc.setFillColor(...green);
        doc.rect(cx - bw / 2, py + ph - bh, bw, bh, 'F');
      }

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(...textColor);

      doc.text(String(n), cx, py + ph - bh - 1.8, {
        align: 'center',
      });

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(...textColor);

      doc.text(toPdfSafeText(c), cx, py + ph + 5, {
        align: 'center',
        maxWidth: sl - 1,
      });
    });
  }

  y += H1 + 6;

  const mk = [...new Set(ds.map((d) => d.slice(0, 7)))].sort();
  let keys = [];

  if (mk.length > 1) {
    let c = mk[0];

    while (c <= mk[mk.length - 1]) {
      keys.push(c);
      c = nextMonth(c);
    }
  }

  if (keys.length >= 2) {
    const cut = keys.length > 12;

    keys = keys.slice(-12);

    const H2 = 70;

    frame(
      H2,
      'Grafik Garis: Tren Jumlah Laporan per Bulan' + (cut ? ' (12 bulan terakhir)' : ''),
    );

    const px = margin + 14;
    const py = y + 14;
    const pw = contentWidth - 22;
    const ph = H2 - 32;

    const vals = keys.map(
      (k) => sortedReports.filter((r) => r.date.slice(0, 7) === k).length,
    );

    const [st, mx] = nice(Math.max(...vals));

    grid(px, py, pw, ph, mx, st);

    const sl = pw / keys.length;
    const pt = vals.map((v, i) => [px + sl * (i + 0.5), py + ph - (v / mx) * ph]);

    doc.setDrawColor(...green);
    doc.setLineWidth(0.7);

    for (let i = 1; i < pt.length; i++) {
      doc.line(pt[i - 1][0], pt[i - 1][1], pt[i][0], pt[i][1]);
    }

    pt.forEach(([x, yy], i) => {
      doc.setFillColor(...green);
      doc.circle(x, yy, 1.2, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(...textColor);

      doc.text(String(vals[i]), x, yy - 2.6, {
        align: 'center',
      });

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);

      doc.text(
        MONTH_NAMES[+keys[i].slice(5, 7) - 1] +
          ' ' +
          keys[i].slice(2, 4).replace(/^/, "'"),
        x,
        py + ph + 5,
        {
          align: 'center',
        },
      );
    });

    y += H2 + 6;
  } else {
    ensureSpace(12);
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(9);
    doc.setTextColor(...mutedColor);

    doc.text(
      'Grafik tren bulanan tidak ditampilkan karena laporan pada periode ini hanya mencakup satu bulan.',
      margin,
      y + 2,
    );

    y += 10;
  }

  // 5. Daftar
  ensureSpace(60);
  addSection('4. Daftar Pengaduan');

  const col = {
    Diterima: [185, 28, 28],
    Diproses: [180, 83, 9],
    Selesai: [22, 128, 60],
  };

  doc.autoTable({
    startY: y,
    margin: {
      left: margin,
      right: margin,
      top: 20,
      bottom: 22,
    },
    theme: 'grid',
    showHead: 'everyPage',
    rowPageBreak: 'avoid',
    styles: {
      font: 'helvetica',
      fontSize: 8,
      cellPadding: {
        top: 2,
        bottom: 2,
        left: 1.8,
        right: 1.8,
      },
      textColor: textColor,
      lineColor: lineColor,
      lineWidth: 0.2,
      overflow: 'linebreak',
      valign: 'top',
    },
    headStyles: {
      fillColor: green,
      textColor: 255,
      fontStyle: 'bold',
      valign: 'middle',
    },
    alternateRowStyles: {
      fillColor: [246, 248, 247],
    },
    head: [
      [
        'No',
        'Tanggal',
        'Kategori',
        'Judul',
        'Lokasi',
        'Pelapor',
        'Status',
        'Dokumentasi Pendukung',
      ],
    ],
    body: sortedReports.map((r, i) => {
      const pw = r.photos || [];
      const dk = [];

      if (pw.length) {
        dk.push(pw.length + ' foto lapangan');
      }

      if (r.doneFoto) {
        dk.push('1 foto penyelesaian');
      }

      return [
        i + 1,
        formatDate(r.date),
        toPdfSafeText(r.cat),
        toPdfSafeText(r.title || r.text),
        toPdfSafeText(r.loc),
        toPdfSafeText(r.by),
        r.status,
        dk.join('\n') || 'Tidak ada',
      ];
    }),
    columnStyles: {
      0: {
        cellWidth: 8,
        halign: 'center',
      },
      1: {
        cellWidth: 20,
      },
      2: {
        cellWidth: 20,
      },
      3: {
        cellWidth: 38,
      },
      4: {
        cellWidth: 25,
      },
      5: {
        cellWidth: 20,
      },
      6: {
        cellWidth: 17,
      },
      7: {
        cellWidth: 32,
      },
    },
    didParseCell: (d) => {
      if (d.section === 'head' && d.column.index === 0) {
        d.cell.styles.halign = 'center';
      }

      if (d.section === 'body' && d.column.index === 6) {
        d.cell.styles.textColor = col[d.cell.raw] || textColor;
        d.cell.styles.fontStyle = 'bold';
      }
    },
  });

  // 6. Footer
  const n = doc.internal.getNumberOfPages();

  for (let i = 1; i <= n; i++) {
    doc.setPage(i);
    doc.setDrawColor(...lineColor);
    doc.setLineWidth(0.3);
    doc.line(margin, pageHeight - 15, pageWidth - margin, pageHeight - 15);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...mutedColor);
    doc.text('Sumber data: Laporan Masalah S3KITA', margin, pageHeight - 10);

    doc.text('Halaman ' + i + ' dari ' + n, pageWidth - margin, pageHeight - 10, {
      align: 'right',
    });
  }

  return doc;
};
