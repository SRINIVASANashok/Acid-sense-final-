import { jsPDF } from 'jspdf';
import type { ExperimentRecord, SampleAggregateStats } from '../types/acidsense';
import {
  classifyPrimary,
  classifySubdivision,
  formatHydrogenIon,
  getPhMarkerHex,
} from './phAnalysis';

export interface PdfReportInput {
  title: string;
  studentName: string;
  institution: string;
  reportDate: string;
  selectedExperiments: ExperimentRecord[];
  sampleStats: SampleAggregateStats[];
  observations: string[];
  conclusion: string;
  decimalPlaces: 1 | 2;
}

/**
 * Draw a clean horizontal comparison bar chart onto an offscreen canvas
 * so jsPDF can embed a sharp raster chart completely offline.
 */
function renderComparisonChartDataUrl(sampleStats: SampleAggregateStats[], decimals: 1 | 2): string {
  const width = 1100;
  const barRowHeight = 44;
  const topPad = 60;
  const bottomPad = 48;
  const height = Math.max(260, topPad + bottomPad + sampleStats.length * barRowHeight);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Clean background
  ctx.fillStyle = '#F5F8FC';
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = '#DCE4EE';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(1, 1, width - 2, height - 2);

  const leftLabelWidth = 200;
  const rightPad = 95;
  const chartX = leftLabelWidth;
  const chartW = width - leftLabelWidth - rightPad;

  // Title inside chart canvas
  ctx.fillStyle = '#101E30';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('Average Measured pH by Sample (Scale 0 – 14)', 24, 34);

  // Vertical gridlines 0..14
  ctx.font = '14px monospace';
  for (let tick = 0; tick <= 14; tick += 2) {
    const x = chartX + (tick / 14) * chartW;
    ctx.strokeStyle = tick === 7 ? '#24C6A5' : '#D5DEE9';
    ctx.lineWidth = tick === 7 ? 2 : 1;
    ctx.setLineDash(tick === 7 ? [6, 4] : []);
    ctx.beginPath();
    ctx.moveTo(x, topPad - 8);
    ctx.lineTo(x, height - bottomPad + 6);
    ctx.stroke();

    ctx.fillStyle = tick === 7 ? '#0F766E' : '#4E6278';
    ctx.textAlign = 'center';
    ctx.fillText(tick.toString(), x, height - bottomPad + 28);
  }
  ctx.setLineDash([]);

  // Neutral pH 7 line
  const x7 = chartX + (7 / 14) * chartW;
  ctx.strokeStyle = '#24C6A5';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([7, 5]);
  ctx.beginPath();
  ctx.moveTo(x7, topPad - 10);
  ctx.lineTo(x7, height - bottomPad + 4);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#0F766E';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Neutral (7)', x7, topPad - 16);

  // Draw bars
  sampleStats.forEach((stat, idx) => {
    const y = topPad + idx * barRowHeight;
    const barH = 24;
    const barY = y + (barRowHeight - barH) / 2;

    // Sample label
    ctx.fillStyle = '#101E30';
    ctx.font = '600 16px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(stat.sampleName.slice(0, 18), chartX - 18, barY + 17);

    // Track
    ctx.fillStyle = '#E5ECF4';
    ctx.fillRect(chartX, barY, chartW, barH);

    // Bar
    const barW = Math.max(4, (Math.min(14, Math.max(0, stat.avgPh)) / 14) * chartW);
    ctx.fillStyle = getPhMarkerHex(stat.avgPh);
    ctx.fillRect(chartX, barY, barW, barH);

    // Value label
    ctx.fillStyle = '#101E30';
    ctx.font = 'bold 15px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(stat.avgPh.toFixed(decimals), chartX + chartW + 14, barY + 17);
  });

  return canvas.toDataURL('image/png');
}

function drawDropletLogoOnPdf(doc: jsPDF, x: number, y: number) {
  // Navy badge box
  doc.setFillColor(16, 30, 48);
  doc.roundedRect(x, y, 12, 12, 2.2, 2.2, 'F');
  // Teal droplet approximation
  doc.setFillColor(36, 198, 165);
  doc.triangle(x + 6, y + 2.2, x + 3.2, y + 6.9, x + 8.8, y + 6.9, 'F');
  doc.circle(x + 6, y + 7.2, 2.8, 'F');
  // Inner crisp meniscus highlight
  doc.setFillColor(167, 243, 208);
  doc.circle(x + 5.2, y + 6.8, 0.7, 'F');
}

export function generateAcidSensePdf(input: PdfReportInput): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 16;
  const contentW = pageW - margin * 2;
  let y = 16;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageH - 18) {
      doc.addPage();
      y = 18;
    }
  };

  // Top Header Banner
  drawDropletLogoOnPdf(doc, margin, y);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.setTextColor(16, 30, 48);
  doc.text('AcidSense', margin + 16, y + 6.2);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(78, 98, 120);
  doc.text('Understand Acidity. Discover Science.', margin + 16, y + 10.8);

  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(`Report Date: ${input.reportDate}`, pageW - margin, y + 6.2, { align: 'right' });
  doc.text(`Records Included: ${input.selectedExperiments.length}`, pageW - margin, y + 10.8, { align: 'right' });

  y += 16;
  doc.setDrawColor(36, 198, 165);
  doc.setLineWidth(0.7);
  doc.line(margin, y, pageW - margin, y);
  y += 8;

  // Report Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(16, 30, 48);
  const titleLines = doc.splitTextToSize(input.title || 'Juice pH Scientific Analysis Report', contentW);
  doc.text(titleLines, margin, y);
  y += titleLines.length * 6.5 + 2;

  // Student Details Block
  doc.setFillColor(245, 248, 252);
  doc.setDrawColor(220, 228, 238);
  doc.setLineWidth(0.3);
  doc.roundedRect(margin, y, contentW, 18, 2, 2, 'FD');

  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text('STUDENT / RESEARCHER', margin + 4, y + 6);
  doc.text('SCHOOL / INSTITUTION', margin + contentW * 0.42, y + 6);
  doc.text('SAMPLES ANALYSED', margin + contentW * 0.80, y + 6);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(16, 30, 48);
  doc.text(input.studentName || 'Not specified', margin + 4, y + 13);
  doc.text(input.institution || 'Not specified', margin + contentW * 0.42, y + 13);
  doc.text(String(input.sampleStats.length), margin + contentW * 0.80, y + 13);

  y += 26;

  // Section 1: Summary Calculations & Sample Ranking
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(16, 30, 48);
  doc.text('1. Sample Summary & Statistical Calculations', margin, y);
  y += 6;

  // Table header
  const colX = [margin + 2, margin + 36, margin + 56, margin + 74, margin + 94, margin + 114, margin + 132, margin + 150];
  doc.setFillColor(16, 30, 48);
  doc.rect(margin, y, contentW, 7.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(255, 255, 255);
  doc.text('Sample', colX[0], y + 5);
  doc.text('Category', colX[1], y + 5);
  doc.text('Avg pH', colX[2], y + 5);
  doc.text('Log Avg', colX[3], y + 5);
  doc.text('Min–Max', colX[4], y + 5);
  doc.text('Std Dev', colX[5], y + 5);
  doc.text('Trials', colX[6], y + 5);
  doc.text('Classification', colX[7], y + 5);
  y += 7.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  input.sampleStats.forEach((stat, idx) => {
    ensureSpace(8);
    if (idx % 2 === 1) {
      doc.setFillColor(245, 248, 252);
      doc.rect(margin, y, contentW, 6.8, 'F');
    }
    doc.setTextColor(16, 30, 48);
    doc.text(stat.sampleName.slice(0, 17), colX[0], y + 4.8);
    doc.text(stat.category, colX[1], y + 4.8);
    doc.text(stat.avgPh.toFixed(input.decimalPlaces), colX[2], y + 4.8);
    doc.text(stat.logMeanPh.toFixed(input.decimalPlaces), colX[3], y + 4.8);
    doc.text(`${stat.minPh.toFixed(1)}–${stat.maxPh.toFixed(1)}`, colX[4], y + 4.8);
    doc.text(stat.stdDev.toFixed(2), colX[5], y + 4.8);
    doc.text(String(stat.count), colX[6], y + 4.8);
    doc.text(stat.subdivision, colX[7], y + 4.8);
    y += 6.8;
  });

  y += 4;
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7.5);
  doc.setTextColor(78, 98, 120);
  const noteLines = doc.splitTextToSize(
    'Scientific note: "Avg pH" is the arithmetic mean of repeated electrode readings for the same sample. "Log Avg" represents -log10(mean([H+])) because pH is a logarithmic scale; physical mixture pH cannot be computed by averaging pH numbers directly.',
    contentW
  );
  doc.text(noteLines, margin, y);
  y += noteLines.length * 3.8 + 6;

  // Section 2: Comparison Chart
  if (input.sampleStats.length > 0) {
    const chartDataUrl = renderComparisonChartDataUrl(input.sampleStats, input.decimalPlaces);
    if (chartDataUrl) {
      const imgHeight = Math.min(95, Math.max(48, 20 + input.sampleStats.length * 8.2));
      ensureSpace(imgHeight + 16);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11.5);
      doc.setTextColor(16, 30, 48);
      doc.text('2. pH Comparison Chart', margin, y);
      y += 5;
      doc.addImage(chartDataUrl, 'PNG', margin, y, contentW, imgHeight);
      y += imgHeight + 8;
    }
  }

  // Section 3: Individual Experiment Readings
  ensureSpace(22);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(16, 30, 48);
  doc.text('3. Recorded Experiment Readings', margin, y);
  y += 6;

  const rCol = [margin + 2, margin + 24, margin + 54, margin + 68, margin + 84, margin + 102, margin + 132];
  doc.setFillColor(232, 238, 246);
  doc.rect(margin, y, contentW, 7, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.4);
  doc.setTextColor(16, 30, 48);
  doc.text('Date', rCol[0], y + 4.8);
  doc.text('Sample', rCol[1], y + 4.8);
  doc.text('Trial', rCol[2], y + 4.8);
  doc.text('pH', rCol[3], y + 4.8);
  doc.text('[H+] (mol/L)', rCol[4], y + 4.8);
  doc.text('Category', rCol[5], y + 4.8);
  doc.text('Classification', rCol[6], y + 4.8);
  y += 7;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.3);
  input.selectedExperiments.forEach((exp, idx) => {
    ensureSpace(7);
    if (idx % 2 === 1) {
      doc.setFillColor(249, 251, 254);
      doc.rect(margin, y, contentW, 6.2, 'F');
    }
    const primary = classifyPrimary(exp.phValue);
    const sub = classifySubdivision(exp.phValue);
    doc.setTextColor(30, 41, 59);
    doc.text(exp.date, rCol[0], y + 4.3);
    doc.text(exp.sampleName.slice(0, 16), rCol[1], y + 4.3);
    doc.text(`#${exp.trialNumber}`, rCol[2], y + 4.3);
    doc.text(exp.phValue.toFixed(input.decimalPlaces), rCol[3], y + 4.3);
    doc.text(formatHydrogenIon(exp.phValue).replace(' mol/L', ''), rCol[4], y + 4.3);
    doc.text(`${primary}`, rCol[5], y + 4.3);
    doc.text(`${sub}`, rCol[6], y + 4.3);
    y += 6.2;
  });

  y += 8;

  // Section 4: Rule-Based Scientific Observations
  ensureSpace(26);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(16, 30, 48);
  doc.text('4. Scientific Observations', margin, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(30, 41, 59);
  input.observations.forEach((obs) => {
    const lines = doc.splitTextToSize(`• ${obs}`, contentW - 2);
    ensureSpace(lines.length * 4.5 + 3);
    doc.text(lines, margin + 1, y);
    y += lines.length * 4.5 + 1.8;
  });

  y += 5;

  // Section 5: Conclusion
  ensureSpace(28);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(16, 30, 48);
  doc.text('5. Conclusion', margin, y);
  y += 6;

  doc.setFillColor(245, 248, 252);
  doc.setDrawColor(220, 228, 238);
  const concLines = doc.splitTextToSize(
    input.conclusion ||
      'Measured fruit and vegetable juice samples exhibited distinct pH values across the 0–14 scale based on recorded browser data.',
    contentW - 8
  );
  const boxH = Math.max(16, concLines.length * 4.8 + 8);
  ensureSpace(boxH + 4);
  doc.roundedRect(margin, y, contentW, boxH, 2, 2, 'FD');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(16, 30, 48);
  doc.text(concLines, margin + 4, y + 6.5);

  // Footer across all pages
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.line(margin, pageH - 12, pageW - margin, pageH - 12);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text('AcidSense – Smart pH Analysis Platform · Data generated locally in browser', margin, pageH - 7.5);
    doc.text(`Page ${p} of ${totalPages}`, pageW - margin, pageH - 7.5, { align: 'right' });
  }

  const safeTitle = (input.title || 'acidsense-report')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);
  doc.save(`${safeTitle || 'acidsense-report'}-${input.reportDate}.pdf`);
}
