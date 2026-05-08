/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface BusinessProfile {
  id?: string;
  userId?: string;
  businessName: string;
  operatingCountry: string;
  targetCountry: string;
  website: string;
  registrationStatus: 'Yes' | 'No' | 'In process';
  establishedYear: string;
  legalStructure: string;
  description: string;
  products: string;
  industry: string;
  problemSolved: string;
  targetCustomers: string;
  businessModel: 'B2B' | 'B2C' | 'Both';
  stage: string;
  generatingRevenue: string;
  employeeCount: string;
  revenueRange: string;
  planningToHire: string;
  planningGlobalExpansion: string;
  previousFunding: string;
  fundingTypesSought: string[];
  fundingAmount: string;
  profitable: string;
  hasInvestors: string;
  openToEquity: string;
  usesAI: string;
  innovativeProduct: string;
  conductsRD: string;
  ipOwned: string[];
  digitalTransformation: string;
  sustainabilityGoals: string;
  socialImpact: string;
  ownershipDiversity: string;
  greenInitiatives: string;
  hiringChallenges: string;
  interestInTraining: string;
  internshipSupport: string;
  immigrantWorkerPrograms: string;
  location: string;
  plannedRelocation: string;
  exportAssistance: string;
  importExportSupport: string;
  requiresCertification: string;
  legalComplianceNeeds: string;
  taxRegNeeds: string;
  regulatedIndustry: string;
  goals12Months: string;
  biggestChallenges: string;
  impactSupportType: string;
  additionalInfo: string;
  createdAt?: any;
}

export interface SupportRecommendation {
  title: string;
  type: string;
  description: string;
  eligibilityScore: number;
  requiredDocuments: string[];
  link: string;
  deadline: string;
  fundingAmount: string;
}

export interface RecommendationSet {
  id?: string;
  profileId: string;
  summary: string;
  recommendations: SupportRecommendation[];
  createdAt?: any;
}
