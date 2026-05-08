import { useState, useEffect } from 'react';
import { 
  Building2, 
  Globe, 
  Target, 
  BarChart3, 
  ChevronRight, 
  ChevronLeft, 
  Sparkles, 
  ShieldCheck, 
  Users, 
  Zap, 
  Leaf, 
  MapPin, 
  Gavel, 
  Flag,
  Loader2,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { BusinessProfile, RecommendationSet } from './types';
import { auth, db } from './lib/firebase';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, User } from 'firebase/auth';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { analyzeBusinessSupport } from './lib/gemini';

const STEPS = [
  { id: 'basic', title: 'Basic Info', icon: Building2 },
  { id: 'overview', title: 'Overview', icon: Target },
  { id: 'stage', title: 'Business Stage', icon: BarChart3 },
  { id: 'financial', title: 'Financials', icon: Zap },
  { id: 'innovation', title: 'Innovation', icon: ShieldCheck },
  { id: 'sustainability', title: 'Impact', icon: Leaf },
  { id: 'workforce', title: 'Workforce', icon: Users },
  { id: 'location', title: 'Location', icon: MapPin },
  { id: 'compliance', title: 'Compliance', icon: Gavel },
  { id: 'goals', title: 'Goals', icon: Flag },
];

function handleFirestoreError(error: unknown, operationType: string, path: string | null) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [results, setResults] = useState<RecommendationSet | null>(null);
  const [formData, setFormData] = useState<BusinessProfile>({
    businessName: '',
    operatingCountry: '',
    targetCountry: '',
    website: '',
    registrationStatus: 'No',
    establishedYear: '',
    legalStructure: 'LLC',
    description: '',
    products: '',
    industry: 'Technology',
    problemSolved: '',
    targetCustomers: '',
    businessModel: 'B2B',
    stage: 'Idea stage',
    generatingRevenue: 'No',
    employeeCount: '0',
    revenueRange: 'None',
    planningToHire: 'No',
    planningGlobalExpansion: 'No',
    previousFunding: '',
    fundingTypesSought: [],
    fundingAmount: '',
    profitable: 'No',
    hasInvestors: 'No',
    openToEquity: 'No',
    usesAI: 'No',
    innovativeProduct: 'No',
    conductsRD: 'No',
    ipOwned: [],
    digitalTransformation: 'No',
    sustainabilityGoals: 'No',
    socialImpact: 'No',
    ownershipDiversity: 'None',
    greenInitiatives: 'No',
    hiringChallenges: 'No',
    interestInTraining: 'No',
    internshipSupport: 'No',
    immigrantWorkerPrograms: 'No',
    location: '',
    plannedRelocation: 'No',
    exportAssistance: 'No',
    importExportSupport: 'No',
    requiresCertification: 'No',
    legalComplianceNeeds: 'No',
    taxRegNeeds: 'No',
    regulatedIndustry: 'No',
    goals12Months: '',
    biggestChallenges: '',
    impactSupportType: '',
    additionalInfo: '',
  });

  useEffect(() => {
    return onAuthStateChanged(auth, (u) => setUser(u));
  }, []);

  const login = async () => {
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
    } catch (e: any) {
      if (e.code === 'auth/popup-closed-by-user') {
        return;
      }
      console.error(e);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const toggleArrayItem = (name: keyof BusinessProfile, value: string) => {
    setFormData(prev => {
      const current = prev[name] as string[];
      if (current.includes(value)) {
        return { ...prev, [name]: current.filter(i => i !== value) };
      } else {
        return { ...prev, [name]: [...current, value] };
      }
    });
  };

  const nextStep = () => setCurrentStep(Math.min(currentStep + 1, STEPS.length - 1));
  const prevStep = () => setCurrentStep(Math.max(currentStep - 1, 0));

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      // Save profile to Firestore
      const profileData = {
        ...formData,
        userId: user?.uid || 'anonymous',
        createdAt: serverTimestamp(),
      };
      
      let profileRef;
      try {
        profileRef = await addDoc(collection(db, 'profiles'), profileData);
      } catch (e) {
        handleFirestoreError(e, 'create', 'profiles');
        return;
      }

      // Analyze with Gemini
      const analysis = await analyzeBusinessSupport(formData);
      
      const recommendationSet: RecommendationSet = {
        profileId: profileRef.id,
        summary: analysis.summary,
        recommendations: analysis.recommendations,
        createdAt: serverTimestamp(),
      };

      try {
        await addDoc(collection(db, 'recommendations'), recommendationSet);
      } catch (e) {
        handleFirestoreError(e, 'create', 'recommendations');
        return;
      }
      
      setResults(recommendationSet);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (results) {
    return (
      <div className="min-h-screen p-6 md:p-12 max-w-4xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          <header className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 p-2 rounded-xl">
                <CheckCircle2 className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-3xl font-display font-bold tracking-tight">Analysis Complete</h1>
            </div>
            <div className="flex items-center gap-3 no-print">
              <button 
                onClick={() => window.print()}
                className="btn-secondary flex items-center gap-2"
              >
                <ChevronRight className="w-4 h-4 rotate-90" />
                Download PDF
              </button>
              <button 
                onClick={() => { setResults(null); setCurrentStep(0); }}
                className="btn-secondary"
              >
                Start New Analysis
              </button>
            </div>
          </header>

          <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm leading-relaxed">
            <h2 className="text-xl font-display font-semibold mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-blue-600" />
              Expert Summary
            </h2>
            <p className="text-slate-600 whitespace-pre-wrap">{results.summary}</p>
          </div>

          <div className="space-y-4">
            <h2 className="text-xl font-display font-semibold flex items-center gap-2">
              <Zap className="w-5 h-5 text-yellow-500" />
              Tailored Opportunities
            </h2>
            <div className="grid gap-6">
              {results.recommendations.map((rec, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:border-blue-300 transition-colors"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <span className="inline-block px-2 py-1 bg-blue-50 text-blue-700 text-xs font-bold rounded-full uppercase tracking-wider mb-2">
                        {rec.type}
                      </span>
                      <h3 className="text-xl font-bold font-display">{rec.title}</h3>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-blue-600">{rec.eligibilityScore}%</div>
                      <div className="text-[10px] uppercase font-bold text-slate-400">Match Score</div>
                    </div>
                  </div>
                  
                  <p className="text-slate-600 text-sm mb-6">{rec.description}</p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm mb-6">
                    <div className="space-y-2">
                      <div className="font-bold text-slate-800">Key Details</div>
                      <div className="flex items-center gap-2 text-slate-500">
                        <BarChart3 className="w-4 h-4" />
                        Amount: <span className="text-slate-800 font-medium">{rec.fundingAmount}</span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-500">
                        <BarChart3 className="w-4 h-4" />
                        Deadline: <span className="text-slate-800 font-medium">{rec.deadline}</span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="font-bold text-slate-800">Required Documents</div>
                      <ul className="list-disc list-inside text-slate-500">
                        {rec.requiredDocuments.map((doc, idx) => (
                          <li key={idx}>{doc}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <a 
                    href={rec.link} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="w-full btn-primary block text-center"
                  >
                    View Project Details
                  </a>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDFDFD]">
      {/* Header */}
      <nav className="border-bottom border-slate-100 bg-white/80 backdrop-blur-sm sticky top-0 z-50 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-slate-900 text-white p-1.5 rounded-lg">
              <Globe className="w-5 h-5" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight">BizSupport AI</span>
          </div>
          {user ? (
            <div className="flex items-center gap-4">
              <img src={user.photoURL!} alt="" className="w-8 h-8 rounded-full border border-slate-200" />
              <span className="text-sm font-medium hidden md:block">{user.displayName}</span>
            </div>
          ) : (
            <button onClick={login} className="text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors">
              Sign In
            </button>
          )}
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-6 py-12 flex flex-col md:flex-row gap-12">
        {/* Stepper Side */}
        <aside className="w-full md:w-64 space-y-4 shrink-0">
          <div className="sticky top-24">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6 px-4">Discovery Journey</h2>
            <div className="space-y-1">
              {STEPS.map((step, idx) => {
                const Icon = step.icon;
                const isActive = idx === currentStep;
                const isCompleted = idx < currentStep;
                return (
                  <div 
                    key={step.id} 
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                      isActive ? 'bg-blue-50 text-blue-700 shadow-sm' : isCompleted ? 'text-slate-400' : 'text-slate-300'
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${isActive ? 'text-blue-600' : ''}`} />
                    <span className="text-sm font-semibold">{step.title}</span>
                    {isCompleted && <CheckCircle2 className="w-4 h-4 ml-auto text-blue-500" />}
                  </div>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Form Content */}
        <div className="flex-1 max-w-2xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-white rounded-3xl p-8 md:p-10 border border-slate-100 shadow-sm"
            >
              <div className="mb-8">
                <h1 className="text-3xl font-display font-bold tracking-tight mb-2">
                  {STEPS[currentStep].title}
                </h1>
                <p className="text-slate-500">Provide details to help our AI find the best support for your business.</p>
              </div>

              <div className="space-y-6">
                {currentStep === 0 && (
                  <>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700">Business Name</label>
                      <input 
                        type="text" name="businessName" value={formData.businessName} onChange={handleInputChange} 
                        placeholder="e.g. Acme Solar Solutions" className="input-field" 
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700">Operating In</label>
                        <input type="text" name="operatingCountry" value={formData.operatingCountry} onChange={handleInputChange} placeholder="Country" className="input-field" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700">Seeking Support In</label>
                        <input type="text" name="targetCountry" value={formData.targetCountry} onChange={handleInputChange} placeholder="Target Country" className="input-field" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700">Website / Social</label>
                      <input type="text" name="website" value={formData.website} onChange={handleInputChange} placeholder="https://..." className="input-field" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700">Registered?</label>
                        <select name="registrationStatus" value={formData.registrationStatus} onChange={handleInputChange} className="input-field">
                          <option>Yes</option>
                          <option>No</option>
                          <option>In process</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700">Year Established</label>
                        <input type="number" name="establishedYear" value={formData.establishedYear} onChange={handleInputChange} placeholder="2024" className="input-field" />
                      </div>
                    </div>
                  </>
                )}

                {currentStep === 1 && (
                  <>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700">Business Description</label>
                      <textarea 
                        name="description" value={formData.description} onChange={handleInputChange}
                        rows={3} placeholder="What do you do?" className="input-field"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700">Products & Services</label>
                      <input type="text" name="products" value={formData.products} onChange={handleInputChange} placeholder="Software, Hardware, etc." className="input-field" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700">Industry</label>
                      <select name="industry" value={formData.industry} onChange={handleInputChange} className="input-field">
                        <option>Technology</option>
                        <option>Retail</option>
                        <option>Food & Beverage</option>
                        <option>Manufacturing</option>
                        <option>Healthcare</option>
                        <option>Other</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700">Business Model</label>
                      <select name="businessModel" value={formData.businessModel} onChange={handleInputChange} className="input-field">
                        <option>B2B</option>
                        <option>B2C</option>
                        <option>Both</option>
                      </select>
                    </div>
                  </>
                )}

                {currentStep === 2 && (
                  <>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700">Business Stage</label>
                      <select name="stage" value={formData.stage} onChange={handleInputChange} className="input-field">
                        <option>Idea stage</option>
                        <option>Startup</option>
                        <option>Early revenue</option>
                        <option>Growth stage</option>
                        <option>Expansion stage</option>
                        <option>Established business</option>
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700">Generating Revenue?</label>
                        <select name="generatingRevenue" value={formData.generatingRevenue} onChange={handleInputChange} className="input-field">
                          <option>Yes</option>
                          <option>No</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700">Employee Count</label>
                        <input type="number" name="employeeCount" value={formData.employeeCount} onChange={handleInputChange} className="input-field" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700">Planning to hire soon?</label>
                      <select name="planningToHire" value={formData.planningToHire} onChange={handleInputChange} className="input-field">
                        <option>Yes</option>
                        <option>No</option>
                      </select>
                    </div>
                  </>
                )}

                {currentStep === 3 && (
                  <>
                    <div className="space-y-4">
                      <label className="text-sm font-bold text-slate-700">What type of support are you looking for?</label>
                      <div className="grid grid-cols-2 gap-3">
                        {['Grants', 'Loans', 'Investors', 'Tax credits', 'Wage subsidies', 'R&D funding', 'Training support'].map(type => (
                          <button
                            key={type}
                            onClick={() => toggleArrayItem('fundingTypesSought', type)}
                            className={`p-3 text-sm rounded-xl border text-left transition-all ${
                              formData.fundingTypesSought.includes(type) 
                                ? 'bg-blue-600 border-blue-600 text-white shadow-md' 
                                : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300'
                            }`}
                          >
                            {type}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700">Estimated Requirement</label>
                      <input type="text" name="fundingAmount" value={formData.fundingAmount} onChange={handleInputChange} placeholder="e.g. $50,000" className="input-field" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700">Profitable?</label>
                        <select name="profitable" value={formData.profitable} onChange={handleInputChange} className="input-field">
                          <option>Yes</option>
                          <option>No</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700">Open to Equity?</label>
                        <select name="openToEquity" value={formData.openToEquity} onChange={handleInputChange} className="input-field">
                          <option>Yes</option>
                          <option>No</option>
                        </select>
                      </div>
                    </div>
                  </>
                )}

                {currentStep === 4 && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700">Uses AI?</label>
                        <select name="usesAI" value={formData.usesAI} onChange={handleInputChange} className="input-field">
                          <option>Yes</option>
                          <option>No</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700">Innovative Product?</label>
                        <select name="innovativeProduct" value={formData.innovativeProduct} onChange={handleInputChange} className="input-field">
                          <option>Yes</option>
                          <option>No</option>
                        </select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700">Conduct R&D?</label>
                      <select name="conductsRD" value={formData.conductsRD} onChange={handleInputChange} className="input-field">
                        <option>Yes</option>
                        <option>No</option>
                      </select>
                    </div>
                    <div className="space-y-4">
                      <label className="text-sm font-bold text-slate-700">IP Owned</label>
                      <div className="flex gap-3">
                        {['Patent', 'Trademark', 'Copyright'].map(ip => (
                          <button
                            key={ip}
                            onClick={() => toggleArrayItem('ipOwned', ip)}
                            className={`px-4 py-2 text-sm rounded-full border transition-all ${
                              formData.ipOwned.includes(ip) 
                                ? 'bg-slate-900 border-slate-900 text-white' 
                                : 'bg-white border-slate-200 text-slate-600'
                            }`}
                          >
                            {ip}
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {currentStep === 5 && (
                  <>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700">Sustainability Goals?</label>
                      <select name="sustainabilityGoals" value={formData.sustainabilityGoals} onChange={handleInputChange} className="input-field">
                        <option>Yes</option>
                        <option>No</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700">Ownership Diversity</label>
                      <input type="text" name="ownershipDiversity" value={formData.ownershipDiversity} onChange={handleInputChange} placeholder="e.g. Women-owned, Minority-owned" className="input-field" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700">Social Impact?</label>
                      <select name="socialImpact" value={formData.socialImpact} onChange={handleInputChange} className="input-field">
                        <option>Yes</option>
                        <option>No</option>
                      </select>
                    </div>
                  </>
                )}

                {currentStep === 6 && (
                  <>
                    <div className="grid grid-cols-1 gap-4">
                      <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                        <span className="font-semibold text-slate-700">Hiring Challenges?</span>
                        <select name="hiringChallenges" value={formData.hiringChallenges} onChange={handleInputChange} className="input-field w-32">
                          <option>Yes</option>
                          <option>No</option>
                        </select>
                      </div>
                      <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                        <span className="font-semibold text-slate-700">Need Training Support?</span>
                        <select name="interestInTraining" value={formData.interestInTraining} onChange={handleInputChange} className="input-field w-32">
                          <option>Yes</option>
                          <option>No</option>
                        </select>
                      </div>
                    </div>
                  </>
                )}

                {currentStep === 7 && (
                  <>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700">City / Region</label>
                      <input type="text" name="location" value={formData.location} onChange={handleInputChange} placeholder="e.g. Toronto, Ontario" className="input-field" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700">Interested in Exporting?</label>
                      <select name="exportAssistance" value={formData.exportAssistance} onChange={handleInputChange} className="input-field">
                        <option>Yes</option>
                        <option>No</option>
                      </select>
                    </div>
                  </>
                )}

                {currentStep === 8 && (
                  <>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                        <span className="font-semibold text-slate-700">Legal Compliance Needs?</span>
                        <select name="legalComplianceNeeds" value={formData.legalComplianceNeeds} onChange={handleInputChange} className="input-field w-32">
                          <option>Yes</option>
                          <option>No</option>
                        </select>
                      </div>
                      <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                        <span className="font-semibold text-slate-700">Tax Regulation Help?</span>
                        <select name="taxRegNeeds" value={formData.taxRegNeeds} onChange={handleInputChange} className="input-field w-32">
                          <option>Yes</option>
                          <option>No</option>
                        </select>
                      </div>
                    </div>
                  </>
                )}

                {currentStep === 9 && (
                  <>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700">Top Goals (12 MO)</label>
                      <textarea name="goals12Months" value={formData.goals12Months} onChange={handleInputChange} rows={2} className="input-field" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700">Biggest Challenges</label>
                      <textarea name="biggestChallenges" value={formData.biggestChallenges} onChange={handleInputChange} rows={2} className="input-field" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700">Additional Context</label>
                      <textarea name="additionalInfo" value={formData.additionalInfo} onChange={handleInputChange} rows={2} className="input-field" />
                    </div>
                  </>
                )}
              </div>

              <div className="mt-12 flex items-center justify-between gap-4 border-t border-slate-100 pt-8">
                <button 
                  onClick={prevStep} 
                  disabled={currentStep === 0 || isSubmitting}
                  className="btn-secondary flex items-center gap-2"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Back
                </button>

                <div className="h-2 flex-1 mx-4 bg-slate-100 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${((currentStep + 1) / STEPS.length) * 100}%` }}
                    className="h-full bg-blue-600 rounded-full"
                  />
                </div>

                {currentStep === STEPS.length - 1 ? (
                  <button 
                    onClick={handleSubmit} 
                    disabled={isSubmitting || !formData.businessName}
                    className="btn-primary flex items-center gap-2 bg-blue-600 hover:bg-blue-700"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Researching Local Grants...
                      </>
                    ) : (
                      <>
                        Analyze Global Support
                        <Sparkles className="w-4 h-4" />
                      </>
                    )}
                  </button>
                ) : (
                  <button 
                    onClick={nextStep} 
                    disabled={currentStep === 0 && !formData.businessName}
                    className="btn-primary flex items-center gap-2"
                  >
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}
              </div>
              
              {!user && currentStep === 0 && (
                <div className="mt-6 p-4 bg-blue-50 rounded-2xl flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                  <p className="text-sm text-blue-800 leading-relaxed">
                    You're currently in guest mode. <button onClick={login} className="font-bold underline decoration-blue-300">Sign in with Google</button> to preserve your analysis history.
                  </p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
