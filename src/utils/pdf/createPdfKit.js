import { TODAY } from '../../constants/config.js';
import { formatDate } from '../format.js';
import { toPdfSafeText } from './toPdfSafeText.js';

export const createPdfKit = (JsPdf, title, subtitle, period, info, user) => {
  const doc = new JsPdf({
    unit: 'mm',
    format: 'a4',
  });

  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const GR = [14, 90, 76];
  const M = 14;

  const kit = {
    doc,
    W,
    H,
    GR,
    M,
    y: 44,
  };

  doc.setFillColor(...GR);
  doc.rect(0, 0, W, 32, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(title, M, 14);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(subtitle, M, 21);
  doc.text('Periode: ' + period, M, 27);
  doc.setTextColor(70, 70, 70);
  doc.setFontSize(9);

  doc.text(
    'Dicetak: ' +
      formatDate(TODAY) +
      ' oleh ' +
      toPdfSafeText(user.name) +
      (info ? '   |   ' + info : ''),
    M,
    38,
  );

  kit.room = (h) => {
    if (kit.y + h > H - 18) {
      doc.addPage();
      kit.y = 18;
    }
  };

  kit.head = (t) => {
    kit.room(20);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...GR);
    doc.text(t, M, kit.y);
    kit.y += 3;
  };

  kit.tbl = (headRow, body, extra = {}) => {
    const cs = extra.columnStyles || {};
    const cell = extra.cell;

    const o = Object.assign(
      {
        startY: kit.y,
        head: [headRow],
        body,
        theme: 'grid',
        margin: {
          left: M,
          right: M,
          bottom: 18,
        },
        styles: {
          font: 'helvetica',
          fontSize: 9,
          cellPadding: 2,
          textColor: [40, 40, 40],
          lineColor: [210, 214, 212],
          lineWidth: 0.2,
        },
        headStyles: {
          fillColor: GR,
          textColor: 255,
          fontStyle: 'bold',
        },
        alternateRowStyles: {
          fillColor: [246, 248, 247],
        },
      },
      extra,
    );

    delete o.cell;

    o.didParseCell = (d) => {
      if (d.section === 'head' && cs[d.column.index] && cs[d.column.index].halign) {
        d.cell.styles.halign = cs[d.column.index].halign;
      }

      if (cell) {
        cell(d);
      }
    };

    doc.autoTable(o);
    kit.y = doc.lastAutoTable.finalY + 8;
  };

  kit.finish = () => {
    const n = doc.internal.getNumberOfPages();

    for (let i = 1; i <= n; i++) {
      doc.setPage(i);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(120, 120, 120);
      doc.text('S3KITA - ' + title.replace(' S3KITA', ''), M, H - 8);

      doc.text('Halaman ' + i + ' dari ' + n, W - M, H - 8, {
        align: 'right',
      });
    }

    return doc;
  };

  return kit;
};
