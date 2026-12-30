import packagesData from '../data/constructionPackages.json';
import pricingRules from '../data/pricingRules.json';

export function formatNumberIN(value) {
  if (!Number.isFinite(value)) return '0';
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(value);
}

export function formatINR(amount) {
  if (!Number.isFinite(amount)) return '₹0';
  const rounded = Math.round(amount);
  return `₹${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(rounded)}`;
}

export function formatLakhs(amount) {
  if (!Number.isFinite(amount)) return '₹0.00 Lakhs';
  const lakhs = amount / 100000;
  return `₹${lakhs.toFixed(2)} Lakhs`;
}

export function formatINRWithLakhs(amount) {
  return `${formatINR(amount)} — ${formatLakhs(amount)}`;
}

export function getFloorLabel(index) {
  const ordinals = [
    'Ground Floor',
    'First Floor',
    'Second Floor',
    'Third Floor',
    'Fourth Floor',
    'Fifth Floor',
    'Sixth Floor',
    'Seventh Floor',
    'Eighth Floor',
    'Ninth Floor',
    'Tenth Floor',
    'Eleventh Floor',
  ];
  return ordinals[index] || `Floor ${index}`;
}

export function convertAreaToSqft(value, unitId) {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return 0;
  const unit = pricingRules.areaUnits.find((u) => u.id === unitId) || pricingRules.areaUnits[0];
  return num * unit.toSqftFactor;
}

export function parsePositiveNumber(raw, { allowZero = false, max = pricingRules.maxUnrealisticAreaSqft } = {}) {
  if (raw === '' || raw === null || raw === undefined) {
    return { valid: false, value: 0, error: 'Required' };
  }
  const num = Number(raw);
  if (!Number.isFinite(num)) {
    return { valid: false, value: 0, error: 'Enter a valid number' };
  }
  if (num < 0 || (!allowZero && num === 0)) {
    return { valid: false, value: 0, error: allowZero ? 'Cannot be negative' : 'Must be greater than 0' };
  }
  if (num > max) {
    return {
      valid: false,
      value: num,
      error: `Value seems unusually large (max ${formatNumberIN(max)})`,
    };
  }
  return { valid: true, value: num, error: null };
}

export function getPackageById(packageId) {
  return packagesData.packages.find((p) => p.id === packageId) || packagesData.packages[0];
}

export function evaluateRequirements(selectedPackage, requirements = {}, totalBuiltUpArea = 0, projectType = 'individual-house') {
  const allowances = selectedPackage.allowances;
  const slabBlocks = totalBuiltUpArea > 0 ? Math.max(1, Math.ceil(totalBuiltUpArea / pricingRules.civilSpecSlabUnitSqft)) : 1;
  const isOwnerHouseOrDuplex = projectType === 'individual-house' || projectType === 'residential-duplex' || projectType === 'villa';
  const isRental = projectType === 'rental-property';

  const items = [];

  // Bathrooms limit per PDF: "Toilets beyond one master and one common toilet or powder room for areas up to 1,200 sqft"
  const attachedBaths = Math.max(0, Math.floor(Number(requirements.attachedBathrooms) || 0));
  const commonBaths = Math.max(0, Math.floor(Number(requirements.commonBathrooms) || 0));
  const maxIncludedAttached = slabBlocks; // 1 master per 1,200 sqft block (per PDF wording; confirmation recommended)
  const maxIncludedCommon = slabBlocks; // 1 common/powder per 1,200 sqft block

  items.push({
    id: 'attachedBathrooms',
    label: `Attached Bathrooms (${attachedBaths})`,
    status: attachedBaths > maxIncludedAttached ? 'custom_quote' : 'included_limit',
    detail:
      attachedBaths > maxIncludedAttached
        ? `Exceeds baseline of 1 master per 1,200 sqft (${maxIncludedAttached} for current area). Extra toilets require company confirmation. CP & sanitary allowance: up to ${formatINR(allowances.attachedBathCpLimit)}/attached bath.`
        : `CP & sanitary fixture allowance: up to ${formatINR(allowances.attachedBathCpLimit)} per attached bathroom; washroom area up to ${allowances.toiletAreaPer1200Sqft} sqft per 1,200 sqft built-up area.`,
  });

  items.push({
    id: 'commonBathrooms',
    label: `Common / Powder Bathrooms (${commonBaths})`,
    status: commonBaths > maxIncludedCommon ? 'custom_quote' : 'included_limit',
    detail:
      commonBaths > maxIncludedCommon
        ? `Exceeds baseline of 1 common/powder per 1,200 sqft (${maxIncludedCommon} for current area). Extra toilets require company confirmation. Allowance: up to ${formatINR(allowances.commonBathCpLimit)}/common room.`
        : `CP & sanitary fixture allowance: up to ${formatINR(allowances.commonBathCpLimit)} per powder or common room.`,
  });

  // Kitchens
  const kitchens = Math.max(0, Math.floor(Number(requirements.kitchens) || 0));
  if (kitchens > 0) {
    items.push({
      id: 'kitchens',
      label: `Kitchens (${kitchens})`,
      status: kitchens > 1 ? 'custom_quote' : allowances.interiorsIncluded ? 'included_limit' : 'included',
      detail:
        kitchens > 1
          ? `Multiple kitchens requested (${kitchens}). Modular woodwork/plumbing/counter limits beyond a single standard kitchen require confirmation.`
          : allowances.interiorsIncluded
            ? 'Core civil kitchen + modular kitchen woodwork included up to package sqft/sheet limits.'
            : 'Core civil kitchen, counter, dado and sink allowance included. Modular woodwork is not included in Construction Only packages.',
    });
  }

  // Bedrooms
  const bedrooms = Math.max(0, Math.floor(Number(requirements.bedrooms) || 0));
  if (bedrooms > 0) {
    const isInfinity = selectedPackage.id === 'infinity';
    const isCelestia = selectedPackage.id === 'celestia';
    const isDaybreakOrHorizon = selectedPackage.id === 'daybreak' || selectedPackage.id === 'horizon';
    const acNote = isInfinity
      ? '16A AC point included in all bedrooms.'
      : isDaybreakOrHorizon
        ? '16A AC points not included in bedroom baseline.'
        : isCelestia
          ? '16A AC point in master bedroom only, per floor.'
          : '16A AC point in master bedroom only.';
    items.push({
      id: 'bedrooms',
      label: `Bedrooms (${bedrooms})`,
      status: 'included_limit',
      detail: `${acNote}${allowances.interiorsIncluded ? ' Includes 1 wardrobe up to 100 sqft total (additional wardrobes charged at actuals).' : ''}`,
    });
  }

  // Parking
  if (requirements.parkingRequired) {
    const evLabel =
      allowances.evPointType === 'car_and_bike'
        ? 'One electric car and one bike charging point included.'
        : allowances.evPointType === 'car'
          ? 'One electric car charging point included.'
          : 'One electric bike charging point included.';
    items.push({
      id: 'parkingRequired',
      label: 'Parking Area & EV Point',
      status: 'included_limit',
      detail: `Parking tiles included per package allowance. ${evLabel}`,
    });
  }

  // Basement
  if (requirements.basementRequired) {
    items.push({
      id: 'basementRequired',
      label: 'Basement & Retaining Walls',
      status: 'custom_quote',
      detail: 'Custom Quote Required — Basement and retaining walls are explicitly listed under Customisation (charged additionally).',
    });
  }

  // Lift
  if (requirements.liftRequired) {
    items.push({
      id: 'liftRequired',
      label: 'Lift Provision & Installation',
      status: 'custom_quote',
      detail: 'Custom Quote Required — Lift provision, lift concrete walls, and installation are not included in any package.',
    });
  }

  // Premium elevation
  if (requirements.premiumElevationRequired) {
    items.push({
      id: 'premiumElevationRequired',
      label: 'Premium Elevation Enhancements',
      status: 'custom_quote',
      detail: 'Custom Quote Required — Cladding, grooves, cuts, projections, texture finishes, and architectural detailing are charged separately.',
    });
  }

  // Additional interior work
  if (requirements.additionalInteriorWork) {
    items.push({
      id: 'additionalInteriorWork',
      label: 'Additional Interior Woodwork',
      status: 'custom_quote',
      detail: allowances.interiorsIncluded
        ? 'Custom Quote Required — Woodwork beyond the included package sqft/roll/accessory limits is charged at actuals.'
        : `Custom Quote Required — ${selectedPackage.name} is a Construction Only package and does not include interior woodwork.`,
    });
  }

  // Additional waterproofing
  if (requirements.additionalWaterproofing) {
    items.push({
      id: 'additionalWaterproofing',
      label: 'Additional Waterproofing',
      status: 'custom_quote',
      detail: !allowances.waterproofingIncluded
        ? `Custom Quote Required — Waterproofing is not included in ${selectedPackage.name} and is charged at actuals if required.`
        : 'Custom Quote Required — Standard package waterproofing is already included; any extra scope beyond package areas is charged at actuals.',
    });
  }

  // Home automation
  if (requirements.homeAutomation) {
    items.push({
      id: 'homeAutomation',
      label: 'Home Automation',
      status: allowances.homeAutomationIncluded ? 'conditional' : 'custom_quote',
      detail: allowances.homeAutomationIncluded
        ? 'Provision included for light fixtures only in Infinity (plus digital switch provision). Smart devices/fixtures require a custom quote.'
        : `Custom Quote Required — Home automation is ${selectedPackage.id === 'daybreak' || selectedPackage.id === 'horizon' ? 'not included' : 'not included and charged at actuals if required'}.`,
    });
  }

  // Additional electrical points
  if (requirements.additionalElectricalPoints) {
    items.push({
      id: 'additionalElectricalPoints',
      label: 'Additional Electrical Points',
      status: 'custom_quote',
      detail: allowances.interiorsIncluded
        ? 'Custom Quote Required — False ceiling points are included; all other extra points beyond package quantities are charged at actuals.'
        : 'Custom Quote Required — Electrical points beyond package maximums are charged at actuals.',
    });
  }

  // Larger underground sump
  if (requirements.largerSump) {
    items.push({
      id: 'largerSump',
      label: `Larger Underground Sump (> ${formatNumberIN(allowances.sumpLitres)} L)`,
      status: 'custom_quote',
      detail: `Custom Quote Required — ${selectedPackage.name} includes up to ${formatNumberIN(allowances.sumpLitres)} L. Additional capacity requires a custom quote.`,
    });
  }

  // Material upgrades
  if (requirements.materialUpgrades) {
    items.push({
      id: 'materialUpgrades',
      label: 'Additional Flooring / Material Upgrades',
      status: 'custom_quote',
      detail: 'Custom Quote Required — Material allowances are already built into the package rate; upgrades above published allowances are billed as actual price differences.',
    });
  }

  // Conditional inclusions automatically evaluated from the PDF
  const conditionalInclusions = [];

  if (allowances.glassCubicleMinSqft !== null) {
    const eligible = totalBuiltUpArea > allowances.glassCubicleMinSqft;
    conditionalInclusions.push({
      id: 'glass-cubicle',
      label: 'Glass Cubicle (1 bathroom)',
      eligible,
      detail: eligible
        ? `Eligible — included in ${selectedPackage.name} because built-up area (${formatNumberIN(totalBuiltUpArea)} sqft) exceeds 3,500 sqft.`
        : `Not eligible at ${formatNumberIN(totalBuiltUpArea)} sqft — included only when built-up area strictly exceeds 3,500 sqft.`,
    });
  }

  if (allowances.bathtubMinSqft !== null) {
    const eligible = totalBuiltUpArea > allowances.bathtubMinSqft;
    conditionalInclusions.push({
      id: 'bathtub',
      label: `Jacuzzi / Bathtub (${formatINR(allowances.bathtubBudget)} per project)`,
      eligible,
      detail: eligible
        ? `Eligible — worth ${formatINR(allowances.bathtubBudget)} per project with installation (built-up area exceeds 4,500 sqft).`
        : `Not eligible at ${formatNumberIN(totalBuiltUpArea)} sqft — included only when built-up area strictly exceeds 4,500 sqft.`,
    });
  }

  conditionalInclusions.push({
    id: 'main-door-rule',
    label: 'Main Door Specification Condition',
    eligible: isOwnerHouseOrDuplex && totalBuiltUpArea > 2000,
    detail:
      isOwnerHouseOrDuplex && totalBuiltUpArea > 2000
        ? 'Eligible — residential duplex / owner’s house exceeds 2,000 sqft.'
        : 'Per PDF: the main door specification applies only to a residential duplex or owner’s house of more than 2,000 sqft. Rental units use separate rental door rates.',
  });

  if (isRental) {
    conditionalInclusions.push({
      id: 'rental-tile-rule',
      label: 'Rental House Tile-Rate Condition',
      eligible: false,
      detail: pricingRules.notices.rentalTileRule,
    });
  }

  const pendingQuoteItems = items.filter((item) => item.status === 'custom_quote');

  return {
    items,
    pendingQuoteItems,
    conditionalInclusions,
    slabBlocks,
  };
}

export function calculateConstructionCost({
  selectedPackage,
  location = 'Bangalore',
  plotArea = 0,
  plotUnit = 'sqft',
  projectType = 'individual-house',
  floorAreas = [],
  requirements = {},
}) {
  const pkg = typeof selectedPackage === 'string' ? getPackageById(selectedPackage) : selectedPackage || packagesData.packages[0];

  const validFloorAreas = floorAreas.map((area) => {
    const n = Number(area);
    return Number.isFinite(n) && n > 0 && n <= pricingRules.maxUnrealisticAreaSqft ? n : 0;
  });

  const totalBuiltUpArea = validFloorAreas.reduce((total, area) => total + area, 0);
  const baseConstructionCost = totalBuiltUpArea * pkg.ratePerSqft;

  // No unverified fixed prices exist in the PDF for add-ons; keep confirmedAdditionalCharges strictly 0
  const confirmedAdditionalCharges = 0;
  const estimatedTotal = baseConstructionCost + confirmedAdditionalCharges;

  const normalizedLocation = (location || '').trim().toLowerCase();
  const isBangalore =
    normalizedLocation === '' ||
    normalizedLocation === 'bangalore' ||
    normalizedLocation === 'bengaluru' ||
    normalizedLocation.includes('bangalore') ||
    normalizedLocation.includes('bengaluru');

  const isBelowMinArea = totalBuiltUpArea > 0 && totalBuiltUpArea < pricingRules.minAreaForPublishedRatesSqft;
  const isNonBangalore = !isBangalore;
  const isRentalProperty = projectType === 'rental-property';

  const plotAreaSqft = convertAreaToSqft(plotArea, plotUnit);

  const evaluation = evaluateRequirements(pkg, requirements, totalBuiltUpArea, projectType);

  return {
    selectedPackage: pkg,
    location: (location || '').trim() || 'Bangalore',
    plotArea: Number(plotArea) || 0,
    plotUnit,
    plotAreaSqft,
    projectType,
    floorCount: floorAreas.length,
    floorAreas: validFloorAreas,
    totalBuiltUpArea,
    ratePerSqft: pkg.ratePerSqft,
    baseConstructionCost,
    confirmedAdditionalCharges,
    estimatedTotal,
    estimatedTotalFormatted: formatINR(estimatedTotal),
    estimatedTotalLakhs: formatLakhs(estimatedTotal),
    estimatedTotalDisplay: formatINRWithLakhs(estimatedTotal),
    isBelowMinArea,
    isNonBangalore,
    isRentalProperty,
    hasUnpricedCustomItems: evaluation.pendingQuoteItems.length > 0,
    pendingQuoteItems: evaluation.pendingQuoteItems,
    requirementChecks: evaluation.items,
    conditionalInclusions: evaluation.conditionalInclusions,
    slabBlocks: evaluation.slabBlocks,
    taxStatus: pricingRules.taxStatus,
  };
}
