import packagesData from '../data/constructionPackages.json';
import pricingRules from '../data/pricingRules.json';
import { formatLakhs, formatNumberIN, getFloorLabel } from './calculateConstructionCost.js';

function sanitizePdfText(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/₹/g, 'Rs. ')
    .replace(/×/g, 'x')
    .replace(/[—–]/g, '-')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/≥/g, '>=')
    .replace(/≤/g, '<=')
    .replace(/²/g, '2')
    .replace(/•/g, '-')
    .replace(/[^\x20-\x7E]/g, ' ');
}

function pdfINR(amount) {
  if (!Number.isFinite(amount)) return 'Rs. 0';
  return `Rs. ${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(Math.round(amount))}`;
}

function pdfLakhs(amount) {
  return sanitizePdfText(formatLakhs(amount));
}

async function loadLogoDataUrl(url = './images/skylark-logo.png') {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export async function generateEstimatePDF({ estimate, customer = {} }) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentW = pageW - margin * 2;
  let y = 0;

  const gold = [203, 137, 5];
  const dark = [23, 25, 27];
  const grey = [89, 89, 89];
  const ivory = [247, 245, 240];
  const border = [216, 211, 201];

  const ensureSpace = (needed = 16) => {
    if (y + needed > pageH - 18) {
      drawFooter();
      doc.addPage();
      y = 16;
    }
  };

  const drawFooter = () => {
    doc.setDrawColor(...gold);
    doc.setLineWidth(0.5);
    doc.line(margin, pageH - 13, pageW - margin, pageH - 13);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...grey);
    const c = packagesData.meta.contact;
    doc.text(
      sanitizePdfText(`${packagesData.meta.brandName} | ${c.phone} / ${c.altPhone} | ${c.email}`),
      margin,
      pageH - 8.5
    );
    doc.text(
      sanitizePdfText(`Page ${doc.internal.getNumberOfPages()}`),
      pageW - margin,
      pageH - 8.5,
      { align: 'right' }
    );
  };

  const drawSectionHeading = (title) => {
    ensureSpace(14);
    y += 4;
    doc.setFillColor(...ivory);
    doc.rect(margin, y, contentW, 7.5, 'F');
    doc.setDrawColor(...gold);
    doc.setLineWidth(0.8);
    doc.line(margin, y, margin, y + 7.5);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(...dark);
    doc.text(sanitizePdfText(title.toUpperCase()), margin + 3.5, y + 5.2);
    y += 11;
  };

  const drawKeyValueRow = (label, value, highlight = false) => {
    const lines = doc.splitTextToSize(sanitizePdfText(value), contentW * 0.56);
    const rowH = Math.max(6, lines.length * 4.2 + 2);
    ensureSpace(rowH + 1);
    if (highlight) {
      doc.setFillColor(253, 248, 236);
      doc.rect(margin, y - 3.6, contentW, rowH, 'F');
    }
    doc.setFont('helvetica', highlight ? 'bold' : 'normal');
    doc.setFontSize(8.8);
    doc.setTextColor(...(highlight ? dark : grey));
    doc.text(sanitizePdfText(label), margin + 2, y);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...dark);
    doc.text(lines, margin + contentW * 0.42, y);
    y += rowH;
    doc.setDrawColor(...border);
    doc.setLineWidth(0.15);
    doc.line(margin, y - 2.6, margin + contentW, y - 2.6);
  };

  // Top Header Band
  doc.setFillColor(...dark);
  doc.rect(0, 0, pageW, 30, 'F');
  doc.setFillColor(...gold);
  doc.rect(0, 30, pageW, 1.5, 'F');

  const logoData = await loadLogoDataUrl('./images/skylark-logo.png');
  if (logoData) {
    try {
      doc.addImage(logoData, 'PNG', margin, 5.5, 19, 19);
    } catch {
      // Ignore image decode failure gracefully
    }
  }

  const titleX = logoData ? margin + 23 : margin;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(255, 255, 255);
  doc.text('SKYLARK STRUCTURES', titleX, 13.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(220, 210, 190);
  doc.text(
    sanitizePdfText(`${packagesData.meta.legalEntity} | GSTIN: ${packagesData.meta.gstin}`),
    titleX,
    18.5
  );
  doc.text('PRELIMINARY CONSTRUCTION COST ESTIMATE', titleX, 23.5);

  const dateStr = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  doc.setFontSize(8);
  doc.setTextColor(255, 255, 255);
  doc.text(`Date: ${dateStr}`, pageW - margin, 13.5, { align: 'right' });
  doc.setTextColor(245, 215, 122);
  doc.text('NON-BINDING ESTIMATE', pageW - margin, 19, { align: 'right' });

  y = 38;

  // Prominent preliminary banner
  doc.setFillColor(253, 248, 236);
  doc.setDrawColor(...gold);
  doc.setLineWidth(0.4);
  doc.rect(margin, y, contentW, 11, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.8);
  doc.setTextColor(...dark);
  const bannerLines = doc.splitTextToSize(
    sanitizePdfText(
      'PRELIMINARY ESTIMATE ONLY: Not a legally binding quotation. Final pricing is subject to site inspection, approved drawings, material specifications, applicable taxes and company confirmation.'
    ),
    contentW - 6
  );
  doc.text(bannerLines, margin + 3, y + 4.4);
  y += 15;

  // Customer details (if provided)
  if (customer.name?.trim() || customer.phone?.trim() || customer.email?.trim()) {
    drawSectionHeading('Customer Details');
    if (customer.name?.trim()) drawKeyValueRow('Name', customer.name.trim());
    if (customer.phone?.trim()) drawKeyValueRow('Phone', customer.phone.trim());
    if (customer.email?.trim()) drawKeyValueRow('Email', customer.email.trim());
  }

  // Project details
  const unitMeta = pricingRules.areaUnits.find((u) => u.id === estimate.plotUnit) || pricingRules.areaUnits[0];
  const projectTypeMeta = pricingRules.projectTypes.find((t) => t.id === estimate.projectType);
  drawSectionHeading('Project & Area Summary');
  drawKeyValueRow('Project Location', estimate.location);
  drawKeyValueRow('Project Type', projectTypeMeta ? projectTypeMeta.label : estimate.projectType);
  if (estimate.plotArea > 0) {
    const plotText =
      estimate.plotUnit === 'sqft'
        ? `${formatNumberIN(estimate.plotArea)} sqft`
        : `${formatNumberIN(estimate.plotArea)} ${unitMeta.id} (${formatNumberIN(Math.round(estimate.plotAreaSqft))} sqft)`;
    drawKeyValueRow('Plot Area', plotText);
  }
  drawKeyValueRow('Number of Floors', `${estimate.floorCount}`);
  estimate.floorAreas.forEach((area, idx) => {
    drawKeyValueRow(`  ${getFloorLabel(idx)} Built-up Area`, `${formatNumberIN(area)} sqft`);
  });
  drawKeyValueRow('Total Built-up Area', `${formatNumberIN(estimate.totalBuiltUpArea)} sqft`, true);

  // Cost Summary
  drawSectionHeading('Package & Preliminary Cost Summary');
  drawKeyValueRow('Selected Package', `${estimate.selectedPackage.name} (${estimate.selectedPackage.shortDescription})`);
  drawKeyValueRow('Published Rate (Bangalore)', `${pdfINR(estimate.ratePerSqft)} / sqft`);
  drawKeyValueRow(
    'Base Construction Cost',
    `${pdfINR(estimate.baseConstructionCost)} (${pdfLakhs(estimate.baseConstructionCost)})`,
    true
  );
  drawKeyValueRow(
    'Confirmed Additional Charges',
    estimate.confirmedAdditionalCharges > 0 ? pdfINR(estimate.confirmedAdditionalCharges) : 'Rs. 0 (unpriced add-ons listed below)'
  );
  drawKeyValueRow('Applicable Taxes / GST', estimate.taxStatus.label);
  drawKeyValueRow(
    'Preliminary Estimated Total',
    `${pdfINR(estimate.estimatedTotal)} (${pdfLakhs(estimate.estimatedTotal)})`,
    true
  );

  // Active notices
  const activeNotices = [];
  if (estimate.isBelowMinArea) activeNotices.push(pricingRules.notices.belowMinArea);
  if (estimate.isNonBangalore) activeNotices.push(pricingRules.notices.otherCity);
  if (estimate.isRentalProperty) activeNotices.push(pricingRules.notices.rentalTileRule);
  activeNotices.push(pricingRules.taxStatus.note);

  if (activeNotices.length > 0) {
    drawSectionHeading('Applicable Pricing Conditions & Notices');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(...dark);
    activeNotices.forEach((note) => {
      const lines = doc.splitTextToSize(sanitizePdfText(`- ${note}`), contentW - 4);
      ensureSpace(lines.length * 4 + 2);
      doc.text(lines, margin + 2, y);
      y += lines.length * 3.9 + 1.5;
    });
  }

  // Requirements
  if (estimate.requirementChecks?.length > 0) {
    drawSectionHeading('Selected Requirements & Inclusion Check');
    estimate.requirementChecks.forEach((item) => {
      const statusLabel = pricingRules.statusMeta[item.status]?.label || item.status;
      const lines = doc.splitTextToSize(
        sanitizePdfText(`[${statusLabel}] ${item.label}: ${item.detail}`),
        contentW - 4
      );
      ensureSpace(lines.length * 3.8 + 2.5);
      doc.setFont('helvetica', item.status === 'custom_quote' ? 'bold' : 'normal');
      doc.setFontSize(8);
      doc.setTextColor(...(item.status === 'custom_quote' ? [155, 85, 0] : dark));
      doc.text(lines, margin + 2, y);
      y += lines.length * 3.7 + 1.8;
    });
  }

  // Key Package Highlights
  drawSectionHeading(`Key Specifications - ${estimate.selectedPackage.name}`);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(...dark);
  estimate.selectedPackage.highlights.concat(estimate.selectedPackage.benefits).forEach((point) => {
    const lines = doc.splitTextToSize(sanitizePdfText(`- ${point}`), contentW - 4);
    ensureSpace(lines.length * 3.9 + 1.5);
    doc.text(lines, margin + 2, y);
    y += lines.length * 3.8 + 1.2;
  });

  // Warranty & Guarantee
  drawSectionHeading('Warranty & Guarantee');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...dark);
  packagesData.terms.warrantyAndGuarantee.forEach((point) => {
    const lines = doc.splitTextToSize(sanitizePdfText(`- ${point}`), contentW - 4);
    ensureSpace(lines.length * 3.8 + 1.5);
    doc.text(lines, margin + 2, y);
    y += lines.length * 3.7 + 1.2;
  });

  // Disclaimer & Office Contact
  drawSectionHeading('Disclaimer & Official Contact');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(...grey);
  const discLines = doc.splitTextToSize(
    sanitizePdfText(
      `${pricingRules.notices.preliminaryEstimate} ${packagesData.meta.genericDisclaimer}`
    ),
    contentW - 4
  );
  ensureSpace(discLines.length * 3.8 + 16);
  doc.text(discLines, margin + 2, y);
  y += discLines.length * 3.7 + 3;

  const c = packagesData.meta.contact;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(...dark);
  doc.text(sanitizePdfText(`${packagesData.meta.brandName} (${packagesData.meta.legalEntity})`), margin + 2, y);
  y += 4.2;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(sanitizePdfText(c.address), margin + 2, y);
  y += 4;
  doc.text(sanitizePdfText(`Phone: ${c.phone} | Alt: ${c.altPhone} | Email: ${c.email}`), margin + 2, y);

  drawFooter();

  const fileName = `Skylark-Estimate-${estimate.selectedPackage.id}-${estimate.totalBuiltUpArea}sqft.pdf`;
  doc.save(fileName);
  return fileName;
}

export async function generatePackageBrochurePDF(packageId = null) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 12;
  const contentW = pageW - margin * 2;
  const gold = [203, 137, 5];
  const dark = [23, 25, 27];
  const grey = [89, 89, 89];

  const selectedPkgs = packageId
    ? packagesData.packages.filter((p) => p.id === packageId)
    : packagesData.packages;

  let y = 0;

  const drawFooter = () => {
    doc.setDrawColor(...gold);
    doc.setLineWidth(0.4);
    doc.line(margin, pageH - 12, pageW - margin, pageH - 12);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(...grey);
    const c = packagesData.meta.contact;
    doc.text(
      sanitizePdfText(`${packagesData.meta.brandName} | ${c.phone} | ${c.email} | Cost varies below 3,500 sqft`),
      margin,
      pageH - 7.5
    );
    doc.text(`Page ${doc.internal.getNumberOfPages()}`, pageW - margin, pageH - 7.5, { align: 'right' });
  };

  const ensureSpace = (h = 12) => {
    if (y + h > pageH - 16) {
      drawFooter();
      doc.addPage();
      y = 14;
    }
  };

  doc.setFillColor(...dark);
  doc.rect(0, 0, pageW, 24, 'F');
  doc.setFillColor(...gold);
  doc.rect(0, 24, pageW, 1.2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(255, 255, 255);
  doc.text(
    sanitizePdfText(
      packageId && selectedPkgs[0]
        ? `SKYLARK STRUCTURES - ${selectedPkgs[0].name.toUpperCase()} SPECIFICATIONS`
        : 'SKYLARK STRUCTURES - PACKAGE SPECIFICATION SUMMARY'
    ),
    margin,
    11.5
  );
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(235, 220, 185);
  doc.text(
    sanitizePdfText(`Generated from ${packagesData.meta.sourceDocument} | ${packagesData.meta.contact.address}`),
    margin,
    17.5
  );

  y = 32;

  packagesData.specificationCategories.forEach((cat) => {
    ensureSpace(16);
    doc.setFillColor(...gold);
    doc.rect(margin, y, contentW, 6.5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(...dark);
    doc.text(sanitizePdfText(cat.title.toUpperCase()), margin + 3, y + 4.5);
    y += 9;

    if (cat.note) {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(7.4);
      doc.setTextColor(...grey);
      doc.text(sanitizePdfText(cat.note), margin + 2, y);
      y += 4.5;
    }

    cat.items.forEach((item) => {
      if (selectedPkgs.length === 1) {
        const pkg = selectedPkgs[0];
        const cell = item.values[pkg.id];
        const valText = sanitizePdfText(cell?.text || '-');
        const lines = doc.splitTextToSize(valText, contentW * 0.62);
        const h = Math.max(5.5, lines.length * 3.6 + 1.5);
        ensureSpace(h + 1);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.6);
        doc.setTextColor(...dark);
        doc.text(sanitizePdfText(item.label), margin + 2, y);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(...grey);
        doc.text(lines, margin + contentW * 0.36, y);
        y += h;
      } else {
        ensureSpace(8);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.6);
        doc.setTextColor(...dark);
        doc.text(sanitizePdfText(item.label), margin + 2, y);
        y += 3.8;
        selectedPkgs.forEach((pkg) => {
          const cell = item.values[pkg.id];
          const text = sanitizePdfText(`${pkg.name} (${pdfINR(pkg.ratePerSqft)}): ${cell?.text || '-'}`);
          const lines = doc.splitTextToSize(text, contentW - 8);
          ensureSpace(lines.length * 3.4 + 1);
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(7.1);
          doc.setTextColor(...grey);
          doc.text(lines, margin + 5, y);
          y += lines.length * 3.2 + 0.8;
        });
        y += 1.2;
      }
    });
    y += 3;
  });

  drawFooter();
  const fname =
    packageId && selectedPkgs[0]
      ? `Skylark-${selectedPkgs[0].id}-Specification-Sheet.pdf`
      : 'Skylark-Construction-Packages-Specification-Sheet.pdf';
  doc.save(fname);
  return fname;
}
