/** Certificates held by the partner that makes the pieces, not by Dine Dura. */
export interface PartnerStandardInfo {
  id: string;
  standard: string;
  title: string;
  scopeSummary: string;
  coversAreca: boolean;
  validUntil: string;
  note?: string;
}

export const PARTNER_STANDARDS: PartnerStandardInfo[] = [
  {
    id: 'fssc-22000',
    standard: 'FSSC 22000:2018',
    title: 'Food Safety System',
    validUntil: 'April 2029',
    scopeSummary:
      'Sugarcane bagasse tableware & takeaways, disposable paper cups, paper & compostable PLA/CPLA cutlery.',
    coversAreca: false,
  },
  {
    id: 'iso-9001',
    standard: 'ISO 9001:2015',
    title: 'Quality Management System',
    validUntil: 'September 2028',
    scopeSummary:
      'Sugarcane bagasse tableware, paper cups, Areca tableware, and paper/PLA cutlery.',
    coversAreca: true,
  },
  {
    id: 'ce',
    standard: 'CE Compliance',
    title: 'Quality System Compliance',
    validUntil: 'September 2028',
    scopeSummary:
      'Sugarcane bagasse tableware, paper cups, Areca tableware, and paper/PLA cutlery.',
    coversAreca: true,
  },
  {
    id: 'us-fda',
    standard: 'US FDA Conformity',
    title: 'Third-Party Conformity Assessment',
    validUntil: 'April 2029',
    scopeSummary:
      'Sugarcane bagasse tableware & takeaways, paper cups, paper & compostable PLA/CPLA cutlery.',
    coversAreca: false,
    note: 'Third-party conformity assessment — not a direct US FDA agency endorsement.',
  },
];
