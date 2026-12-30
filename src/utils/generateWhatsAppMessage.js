import packagesData from '../data/constructionPackages.json';
import pricingRules from '../data/pricingRules.json';
import { formatINRWithLakhs, formatNumberIN, getFloorLabel } from './calculateConstructionCost.js';

export function buildWhatsAppMessage({ estimate, customer = {} }) {
  const unitMeta = pricingRules.areaUnits.find((u) => u.id === estimate.plotUnit) || pricingRules.areaUnits[0];
  const projectTypeMeta = pricingRules.projectTypes.find((t) => t.id === estimate.projectType);

  const lines = [
    'Hello Skylark Structures,',
    'I would like to request a final construction quotation based on my preliminary estimate:',
    '',
  ];

  if (customer.name?.trim()) {
    lines.push(`Name: ${customer.name.trim()}`);
  }
  if (customer.phone?.trim()) {
    lines.push(`Phone: ${customer.phone.trim()}`);
  }
  if (customer.email?.trim()) {
    lines.push(`Email: ${customer.email.trim()}`);
  }

  lines.push(`Project Location: ${estimate.location}`);
  lines.push(`Project Type: ${projectTypeMeta ? projectTypeMeta.label : estimate.projectType}`);

  if (estimate.plotArea > 0) {
    const sqftSuffix = estimate.plotUnit === 'sqft' ? '' : ` (${formatNumberIN(Math.round(estimate.plotAreaSqft))} sqft)`;
    lines.push(`Plot Area: ${formatNumberIN(estimate.plotArea)} ${unitMeta.id}${sqftSuffix}`);
  }

  lines.push(`Number of Floors: ${estimate.floorCount}`);
  if (estimate.floorAreas.length > 0) {
    const breakdown = estimate.floorAreas
      .map((area, idx) => `${getFloorLabel(idx)}: ${formatNumberIN(area)} sqft`)
      .join(', ');
    lines.push(`Floor-wise Area: ${breakdown}`);
  }
  lines.push(`Total Built-up Area: ${formatNumberIN(estimate.totalBuiltUpArea)} sqft`);
  lines.push('');
  lines.push(`Selected Package: ${estimate.selectedPackage.name} (₹${formatNumberIN(estimate.ratePerSqft)}/sqft)`);
  lines.push(`Preliminary Base Estimate: ${formatINRWithLakhs(estimate.baseConstructionCost)}`);
  lines.push(`Taxes / GST: ${estimate.taxStatus.label}`);

  if (estimate.isBelowMinArea) {
    lines.push('Note: Built-up area is below 3,500 sqft — custom package pricing required.');
  }
  if (estimate.isNonBangalore) {
    lines.push('Note: Location is outside Bangalore — local pricing confirmation required.');
  }
  if (estimate.isRentalProperty) {
    lines.push('Note: Rental property — confirm rental tile-rate condition.');
  }

  if (estimate.pendingQuoteItems.length > 0) {
    lines.push('');
    lines.push('Additional Requirements (Custom Quote Required):');
    estimate.pendingQuoteItems.forEach((item) => {
      lines.push(`- ${item.label}`);
    });
  }

  if (customer.notes?.trim()) {
    lines.push('');
    lines.push(`Notes: ${customer.notes.trim()}`);
  }

  lines.push('');
  lines.push('Please share a final detailed quotation and schedule a consultation.');
  lines.push('(Preliminary estimate only — subject to site inspection, drawings & confirmation.)');

  return lines.join('\n');
}

export function buildWhatsAppUrl({ estimate, customer = {} }) {
  const message = buildWhatsAppMessage({ estimate, customer });
  const phone = packagesData.meta.contact.whatsappNumber;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
