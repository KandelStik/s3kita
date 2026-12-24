import { formatDate, getPeriodText } from '../format.js';
import { createPdfKit } from './createPdfKit.js';
import { toPdfSafeText } from './toPdfSafeText.js';

export const buildAttendancePdf = (JsPdf, options) => {
  const { D: attendance, from, to, jn: eventType, user } = options;

  const kit = createPdfKit(
    JsPdf,
    'Laporan Kehadiran Kegiatan S3KITA',
    'RT 05 - Rekapitulasi kehadiran warga pada kegiatan dan rapat',
    getPeriodText(from, to, attendance.evs),
    (eventType !== 'Semua' ? 'Jenis kegiatan: ' + eventType + '   |   ' : '') +
      'Data: konfirmasi kehadiran warga',
    user,
  );

  const { doc, M: margin, head, tbl: table } = kit;

  const statusColors = {
    Hadir: [22, 128, 60],
    'Tidak hadir': [185, 28, 28],
    'Belum konfirmasi': [120, 113, 108],
  };

  const labelColors = {
    Rajin: [22, 128, 60],
    Cukup: [180, 83, 9],
    'Jarang hadir': [185, 28, 28],
  };

  const rightAlign = {
    halign: 'right',
  };

  head('1. Ringkasan');

  table(
    ['Indikator', 'Nilai'],
    [
      [
        'Kegiatan yang sudah berlangsung',
        attendance.evs.length +
          ' (' +
          attendance.evs.filter((e) => e.type === 'Wajib').length +
          ' wajib, ' +
          attendance.evs.filter((e) => e.type !== 'Wajib').length +
          ' opsional)',
      ],
      ['Warga terdata', attendance.names.length],
      ['Rata-rata tingkat kehadiran', attendance.avg + '%'],
      ['Warga rajin hadir (75% atau lebih)', attendance.rajin],
      ['Warga jarang hadir (kurang dari 50%)', attendance.jarang],
    ],
    {
      columnStyles: {
        0: {
          cellWidth: 90,
        },
        1: {
          fontStyle: 'bold',
        },
      },
    },
  );

  head('2. Rekap per kegiatan');

  table(
    [
      'No',
      'Tanggal',
      'Kegiatan',
      'Jenis',
      'Hadir',
      'Tidak hadir',
      'Belum konfirmasi',
      '% Hadir',
    ],
    attendance.per.map((x, i) => [
      i + 1,
      formatDate(x.e.date),
      toPdfSafeText(x.e.title),
      x.e.type,
      x.h,
      x.t,
      x.b,
      x.pct + '%',
    ]),
    {
      styles: {
        fontSize: 8.5,
        cellPadding: 1.8,
        font: 'helvetica',
        textColor: [40, 40, 40],
        lineColor: [210, 214, 212],
        lineWidth: 0.2,
      },
      columnStyles: {
        0: {
          cellWidth: 9,
          halign: 'center',
        },
        1: {
          cellWidth: 24,
        },
        3: {
          cellWidth: 17,
        },
        4: {
          cellWidth: 13,
          halign: 'right',
        },
        5: {
          cellWidth: 19,
          halign: 'right',
        },
        6: {
          cellWidth: 24,
          halign: 'right',
        },
        7: {
          cellWidth: 16,
          halign: 'right',
        },
      },
    },
  );

  head('3. Rekap per warga (urut tingkat kehadiran)');

  table(
    [
      'No',
      'Nama',
      'Hadir',
      'Tidak hadir',
      'Belum konfirmasi',
      '% Kehadiran',
      'Wajib terlewat',
      'Keterangan',
    ],
    attendance.ranked.map((r, i) => [
      i + 1,
      toPdfSafeText(r.n),
      r.h,
      r.t,
      r.b,
      r.pct + '%',
      r.wj ? r.wjMiss + ' dari ' + r.wj : '-',
      r.lbl,
    ]),
    {
      styles: {
        fontSize: 8.5,
        cellPadding: 1.8,
        font: 'helvetica',
        textColor: [40, 40, 40],
        lineColor: [210, 214, 212],
        lineWidth: 0.2,
      },
      columnStyles: {
        0: {
          cellWidth: 9,
          halign: 'center',
        },
        2: {
          cellWidth: 13,
          halign: 'right',
        },
        3: {
          cellWidth: 19,
          halign: 'right',
        },
        4: {
          cellWidth: 24,
          halign: 'right',
        },
        5: {
          cellWidth: 20,
          halign: 'right',
        },
        6: {
          cellWidth: 20,
          halign: 'right',
        },
        7: {
          cellWidth: 24,
        },
      },
      cell: (d) => {
        if (d.section === 'body' && d.column.index === 7) {
          d.cell.styles.textColor = labelColors[d.cell.raw] || [40, 40, 40];
          d.cell.styles.fontStyle = 'bold';
        }
      },
    },
  );

  head('4. Daftar hadir per kegiatan');

  attendance.per.forEach((x) => {
    kit.room(45);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(40, 40, 40);
    doc.text(toPdfSafeText(x.e.title), margin, kit.y + 3);
    kit.y += 7;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(90, 90, 90);

    const ln = doc.splitTextToSize(
      formatDate(x.e.date) +
        ' | ' +
        (x.e.t1 || '') +
        '-' +
        (x.e.t2 || '') +
        ' | ' +
        toPdfSafeText(x.e.place || '') +
        ' | ' +
        x.e.type +
        ' | Hadir ' +
        x.h +
        ', Tidak hadir ' +
        x.t +
        ', Belum konfirmasi ' +
        x.b,
      kit.W - 2 * margin,
    );

    doc.text(ln, margin, kit.y);
    kit.y += ln.length * 4 + 1;

    table(
      ['No', 'Nama', 'Status'],
      attendance.names.map((n, i) => [i + 1, toPdfSafeText(n), attendance.stt(x.e, n)]),
      {
        columnStyles: {
          0: {
            cellWidth: 12,
            halign: 'center',
          },
          2: {
            cellWidth: 45,
          },
        },
        cell: (d) => {
          if (d.section === 'body' && d.column.index === 2) {
            d.cell.styles.textColor = statusColors[d.cell.raw] || [40, 40, 40];
            d.cell.styles.fontStyle = 'bold';
          }
        },
      },
    );
  });

  return kit.finish();
};
