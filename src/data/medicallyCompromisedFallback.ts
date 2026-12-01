export type RiskLevel = 'high' | 'moderate' | 'low';
export type LeafStatus = 'normal' | 'warning' | 'critical';
export type ImplantCandidacyStatus = 'suitable' | 'conditional' | 'contraindicated';

export interface BeforeImplantEvaluation {
  candidacy_status: ImplantCandidacyStatus;
  status_label: string;
  requirements: string[];
}

export interface ProtocolLeafItem {
  status: LeafStatus;
  text: string;
}

export interface ProtocolBranchSet {
  P_Evaluation?: string[];
  A?: Record<string, ProtocolLeafItem>;
  B?: Record<string, ProtocolLeafItem>;
  C?: Record<string, ProtocolLeafItem>;
  D?: Record<string, ProtocolLeafItem>;
  E?: Record<string, ProtocolLeafItem>;
  F_FollowUp?: string[];
}

export interface ProtocolTreeStandard extends ProtocolBranchSet {
  before_implant?: BeforeImplantEvaluation;
  P_Evaluation: string[];
  A: Record<string, ProtocolLeafItem>;
  B: Record<string, ProtocolLeafItem>;
  C: Record<string, ProtocolLeafItem>;
  D: Record<string, ProtocolLeafItem>;
  E: Record<string, ProtocolLeafItem>;
  F_FollowUp: string[];
}

export interface ProtocolTreeWithSubtypes {
  before_implant?: BeforeImplantEvaluation;
  P_Evaluation?: string[];
  subtypes: Record<string, ProtocolBranchSet>;
}

export type ProtocolTreeData = ProtocolTreeStandard | ProtocolTreeWithSubtypes;

export interface MedicalSystemRow {
  id: string;
  slug: string;
  name: string;
  icon_name: string;
  display_order: number;
}

export interface CompromisedConditionRow {
  id: string;
  system_id: string;
  slug: string;
  name: string;
  risk_level: RiskLevel;
  has_subtypes: boolean;
  protocol_tree: ProtocolTreeData;
}

export const FALLBACK_MEDICAL_SYSTEMS: MedicalSystemRow[] = [
  {
    id: 'sys-cardiovascular',
    slug: 'cardiovascular',
    name: 'Cardiovascular',
    icon_name: 'Heart',
    display_order: 1,
  },
  {
    id: 'sys-hematologic',
    slug: 'hematologic',
    name: 'Hematologic',
    icon_name: 'Droplets',
    display_order: 2,
  },
  {
    id: 'sys-neuro-psych',
    slug: 'neurologic-psychiatric',
    name: 'Neurologic & Psychiatric',
    icon_name: 'Brain',
    display_order: 3,
  },
  {
    id: 'sys-endocrine',
    slug: 'endocrine',
    name: 'Endocrine',
    icon_name: 'Activity',
    display_order: 4,
  },
  {
    id: 'sys-respiratory',
    slug: 'respiratory',
    name: 'Respiratory',
    icon_name: 'Wind',
    display_order: 5,
  },
  {
    id: 'sys-hepatic-gi',
    slug: 'hepatic-gi',
    name: 'Hepatic & GI',
    icon_name: 'Pill',
    display_order: 6,
  },
  {
    id: 'sys-renal',
    slug: 'renal',
    name: 'Renal',
    icon_name: 'Filter',
    display_order: 7,
  },
  {
    id: 'sys-immuno-special',
    slug: 'immunologic-special-states',
    name: 'Immunologic & Special States',
    icon_name: 'ShieldAlert',
    display_order: 8,
  },
];

export const FALLBACK_COMPROMISED_CONDITIONS: CompromisedConditionRow[] = [
  // 1. Cardiovascular
  {
    id: 'cond-hypertension',
    system_id: 'sys-cardiovascular',
    slug: 'hypertension',
    name: 'Hypertension',
    risk_level: 'moderate',
    has_subtypes: false,
    protocol_tree: {
      before_implant: {
        candidacy_status: 'conditional',
        status_label: 'Suitable When Blood Pressure Is Controlled (< 160/100 mmHg)',
        requirements: [
          'Document two separate baseline resting blood pressure readings below 160/100 mmHg prior to implant surgery.',
          'Defer elective placement if BP ≥ 180/110 mmHg and refer for medical stabilization first.',
          'Confirm morning antihypertensive medication intake and absence of orthostatic symptoms.',
        ],
      },
      P_Evaluation: [
        'Record resting blood pressure and pulse on both arms at initial and surgical visits.',
        'Verify antihypertensive medication adherence and check for orthostatic hypotension.',
        'Defer elective implant surgery if systolic BP ≥ 180 mmHg or diastolic BP ≥ 110 mmHg.',
      ],
      A: {
        Antibiotics: { status: 'normal', text: 'No issues' },
        Analgesics: {
          status: 'warning',
          text: 'Limit NSAIDs to short courses (< 4–5 days) because chronic use antagonizes ACE inhibitors, beta-blockers, and diuretics.',
        },
        Anesthesia: {
          status: 'warning',
          text: 'Limit epinephrine to ≤ 0.04 mg (2 cartridges of 1:100,000) in uncontrolled/Stage 2 hypertension; avoid gingival retraction cords with epinephrine.',
        },
      },
      B: {
        Bleeding: {
          status: 'warning',
          text: 'Elevated intraoperative systolic pressure increases osteotomy and flap oozing; verify local hemostasis.',
        },
        'Blood Pressure': {
          status: 'critical',
          text: 'BP ≥ 180/110 mmHg is an absolute contraindication to elective implant placement—refer immediately for medical stabilization.',
        },
      },
      C: {
        'Chair Position': {
          status: 'warning',
          text: 'Raise chair slowly from supine to upright to prevent drug-induced orthostatic hypotension (alpha-blockers, diuretics).',
        },
        Consultation: {
          status: 'warning',
          text: 'Obtain physician consultation if resting BP is ≥ 160/100 mmHg or patient has target-organ symptoms.',
        },
      },
      D: {
        Drugs: {
          status: 'warning',
          text: 'Monitor for calcium-channel blocker (nifedipine, amlodipine) gingival hyperplasia around healing abutments.',
        },
        Devices: { status: 'normal', text: 'No issues' },
      },
      E: {
        Equipment: {
          status: 'warning',
          text: 'Maintain calibrated automated sphygmomanometer, pulse oximeter, and hemostatic gauze on surgical tray.',
        },
        Emergencies: {
          status: 'critical',
          text: 'Hypertensive crisis (BP ≥ 180/120 with chest pain, headache, or dyspnea): stop surgery immediately, keep semi-upright, monitor vitals every 5 min, and activate EMS.',
        },
      },
      F_FollowUp: [
        'Re-check postoperative blood pressure prior to clinic discharge.',
        'Reinforce morning continuation of antihypertensive medications on surgery day.',
      ],
    },
  },
  {
    id: 'cond-cad-mi',
    system_id: 'sys-cardiovascular',
    slug: 'coronary-artery-disease',
    name: 'Coronary Artery Disease & Recent MI',
    risk_level: 'high',
    has_subtypes: false,
    protocol_tree: {
      before_implant: {
        candidacy_status: 'contraindicated',
        status_label: 'Contraindicated Within 6 Months of Acute MI or Unstable Angina',
        requirements: [
          'Confirm at least 6 months have elapsed since myocardial infarction, unstable angina, or coronary bypass surgery.',
          'Obtain written cardiologist clearance verifying ≥ 4 METs exercise tolerance and stable cardiac status.',
          'Verify dual antiplatelet therapy plan—never discontinue aspirin or P2Y12 inhibitors unilaterally.',
        ],
      },
      P_Evaluation: [
        'Confirm elapsed time since myocardial infarction (MI), coronary stenting, or CABG.',
        'Elective implant surgery is contraindicated within 6 months of an acute MI or unstable angina.',
        'Assess functional tolerance (≥ 4 METs) and antiplatelet regimen (aspirin, clopidogrel, ticagrelor).',
      ],
      A: {
        Antibiotics: { status: 'normal', text: 'No issues' },
        Analgesics: {
          status: 'warning',
          text: 'Avoid prolonged NSAIDs (prefer acetaminophen); NSAIDs increase cardiovascular thrombotic risk and interact with aspirin.',
        },
        Anesthesia: {
          status: 'critical',
          text: 'Strict maximum of 0.04 mg epinephrine (2 cartridges of 1:100,000) with slow aspiration; never inject intravascularly.',
        },
      },
      B: {
        Bleeding: {
          status: 'warning',
          text: 'Do NOT discontinue dual antiplatelet therapy without cardiologist approval; manage oozing with oxidized cellulose, tranexamic acid rinse, and primary sutures.',
        },
        'Blood Pressure': {
          status: 'warning',
          text: 'Monitor BP and heart rate continuously; avoid tachycardia from pain or anxiety.',
        },
      },
      C: {
        'Chair Position': {
          status: 'warning',
          text: 'Use comfortable semi-supine positioning and schedule short, low-stress morning appointments.',
        },
        Consultation: {
          status: 'critical',
          text: 'Mandatory cardiologist clearance for patients within 6–12 months of ACS, PCI stent, or unstable angina.',
        },
      },
      D: {
        Drugs: {
          status: 'warning',
          text: 'Consider oral anxiolysis (e.g., triazolam/lorazepam) or nitrous oxide-oxygen to blunt endogenous catecholamine release.',
        },
        Devices: {
          status: 'normal',
          text: 'Verify ICD/pacemaker shielding if electrosurgery is ever contemplated (prefer scalpel and bipolar/non-use).',
        },
      },
      E: {
        Equipment: {
          status: 'critical',
          text: 'Have fresh sublingual nitroglycerin (0.4 mg), chewable aspirin (325 mg), supplemental O2, and AED immediately accessible.',
        },
        Emergencies: {
          status: 'critical',
          text: 'Angina / chest pain: stop surgery, sit patient upright, administer 0.4 mg nitroglycerin sublingually (repeat q5min x3 if systolic BP ≥ 90 mmHg) and O2 4–6 L/min; if unrelieved after 5 min or suspected MI, give 325 mg chewable aspirin and call EMS.',
        },
      },
      F_FollowUp: [
        'Confirm bleeding cessation before dismissal and avoid prescribing selective COX-2 inhibitors.',
        'Monitor closely for delayed oozing over the first 48 hours.',
      ],
    },
  },
  {
    id: 'cond-endocarditis-risk',
    system_id: 'sys-cardiovascular',
    slug: 'infective-endocarditis-prophylaxis',
    name: 'Prosthetic Valves & Infective Endocarditis Risk',
    risk_level: 'high',
    has_subtypes: false,
    protocol_tree: {
      before_implant: {
        candidacy_status: 'conditional',
        status_label: 'Suitable With Mandatory Pre-Op Antibiotic Prophylaxis',
        requirements: [
          'Verify cardiac indication for prophylaxis (prosthetic valve, prior infective endocarditis, or unrepaired cyanotic CHD).',
          'Prepare single-dose oral prophylaxis (Amoxicillin 2 g 30–60 min pre-op, or non-penicillin alternative).',
          'Check recent INR (≤ 3.0–3.5) within 24–72 hours if taking warfarin for a mechanical valve.',
        ],
      },
      P_Evaluation: [
        'Screen for prosthetic heart valves, previous infective endocarditis, unrepaired cyanotic congenital heart disease, or cardiac transplant valvulopathy.',
        'Confirm current antibiotic allergies and concurrent warfarin/anticoagulation status.',
      ],
      A: {
        Antibiotics: {
          status: 'critical',
          text: 'Mandatory single-dose antibiotic prophylaxis 30–60 min pre-op: Amoxicillin 2 g PO (or Cephalexin 2 g / Azithromycin 500 mg / Doxycycline 100 mg PO if penicillin-allergic; avoid clindamycin due to C. difficile risk).',
        },
        Analgesics: { status: 'normal', text: 'No issues' },
        Anesthesia: { status: 'normal', text: 'No issues' },
      },
      B: {
        Bleeding: {
          status: 'warning',
          text: 'Check INR within 24–72 hours before surgery if patient takes warfarin for mechanical valve (safe outpatient threshold typically INR ≤ 3.0–3.5).',
        },
        'Blood Pressure': { status: 'normal', text: 'No issues' },
      },
      C: {
        'Chair Position': { status: 'normal', text: 'No issues' },
        Consultation: {
          status: 'warning',
          text: 'Coordinate with cardiologist regarding INR target or complex congenital cardiac history.',
        },
      },
      D: {
        Drugs: {
          status: 'warning',
          text: 'Use 0.12% chlorhexidine pre-op mouthrinse to lower transient bacteremia load; avoid prolonged metronidazole or erythromycin with warfarin.',
        },
        Devices: { status: 'normal', text: 'No issues' },
      },
      E: {
        Equipment: {
          status: 'warning',
          text: 'Keep local hemostatic agents (absorbable gelatin sponge, oxidized regenerated cellulose, 5% tranexamic acid gauze) ready.',
        },
        Emergencies: {
          status: 'critical',
          text: 'Anaphylaxis to prophylactic beta-lactam: stop procedure, position supine with legs elevated, administer Epinephrine 0.3–0.5 mg IM (1:1,000) into anterolateral thigh, give O2, and call EMS.',
        },
      },
      F_FollowUp: [
        'Instruct patient to report unexplained fever, chills, or malaise within weeks following surgery.',
        'Maintain rigorous peri-implant plaque control to prevent chronic bacteremia.',
      ],
    },
  },

  // 2. Hematologic
  {
    id: 'cond-anticoagulation-bleeding',
    system_id: 'sys-hematologic',
    slug: 'anticoagulation-bleeding-disorders',
    name: 'Anticoagulant Therapy & Coagulopathy',
    risk_level: 'high',
    has_subtypes: false,
    protocol_tree: {
      before_implant: {
        candidacy_status: 'conditional',
        status_label: 'Suitable With Verified Coagulation Window & Local Hemostasis',
        requirements: [
          'Obtain INR within 24–72 hours for warfarin patients (safe outpatient surgical window typically INR ≤ 3.5).',
          'Confirm platelet count ≥ 50,000/µL (preferably ≥ 100,000/µL) and factor levels if hereditary coagulopathy exists.',
          'Plan minimally invasive flap design and ensure local hemostatic adjuncts (collagen, oxidized cellulose, tranexamic acid) are stocked.',
        ],
      },
      P_Evaluation: [
        'Identify specific agent: Warfarin (check INR within 24–72h), DOACs (apixaban, rivaroxaban, dabigatran), or antiplatelets.',
        'Verify platelet count (minimum ≥ 50,000/µL; optimal ≥ 100,000/µL) in suspected thrombocytopenia.',
      ],
      A: {
        Antibiotics: {
          status: 'warning',
          text: 'Avoid metronidazole, fluconazole, and macrolides in warfarin patients as they markedly elevate INR and bleeding risk.',
        },
        Analgesics: {
          status: 'critical',
          text: 'Avoid NSAIDs and aspirin; prescribe acetaminophen or careful short-term opioid/tramadol alternatives if needed.',
        },
        Anesthesia: {
          status: 'warning',
          text: 'Avoid deep inferior alveolar nerve blocks in severe coagulopathy/hemophilia until factor replacement or INR confirmation; favor infiltrations or intraligamentary blocks when appropriate.',
        },
      },
      B: {
        Bleeding: {
          status: 'critical',
          text: 'Never stop prescribed anticoagulants unilaterally. For INR ≤ 3.5 or standard DOACs, use atraumatic flapless/minimal flap technique, hemostatic sponges, collagen plugs, and tension-free suturing.',
        },
        'Blood Pressure': { status: 'normal', text: 'No issues' },
      },
      C: {
        'Chair Position': { status: 'normal', text: 'No issues' },
        Consultation: {
          status: 'warning',
          text: 'Consult hematologist or prescribing physician for INR > 3.5, severe liver coagulopathy, hemophilia, or extensive bilateral sinus/block grafting.',
        },
      },
      D: {
        Drugs: {
          status: 'warning',
          text: 'Have 5% tranexamic acid mouthrinse or topical gauze compression available for 2–4 days post-op.',
        },
        Devices: { status: 'normal', text: 'No issues' },
      },
      E: {
        Equipment: {
          status: 'warning',
          text: 'Stock resorbable oxidized cellulose, collagen plugs, bone wax (if cortical bleed), and high-volume suction.',
        },
        Emergencies: {
          status: 'critical',
          text: 'Uncontrolled arterial or floor-of-mouth hemorrhage (sublingual hematoma elevating tongue): apply firm bimanual compression, secure airway, do NOT discharge, and transfer urgently to emergency department.',
        },
      },
      F_FollowUp: [
        'Observe patient 30 minutes in clinic to verify stable clot formation before release.',
        'Advise soft cool diet, zero spitting/straws, and damp tranexamic acid gauze biting if oozing recurs.',
      ],
    },
  },

  // 3. Neurologic & Psychiatric
  {
    id: 'cond-seizure-epilepsy',
    system_id: 'sys-neuro-psych',
    slug: 'epilepsy-seizure-disorder',
    name: 'Epilepsy & Seizure Disorder',
    risk_level: 'moderate',
    has_subtypes: false,
    protocol_tree: {
      before_implant: {
        candidacy_status: 'suitable',
        status_label: 'Suitable When Seizures Are Well-Controlled on Daily Therapy',
        requirements: [
          'Verify adherence to morning antiepileptic medication and normal meal intake before surgery.',
          'Confirm seizure frequency is stable (defer elective surgery and consult neurologist if monthly or escalating episodes occur).',
          'Plan fixed screw-retained prosthetics where possible to eliminate aspiration risk from removable interim appliances.',
        ],
      },
      P_Evaluation: [
        'Assess seizure frequency, last episode date, known triggers (bright operating light, stress, sleep deprivation), and antiepileptic drugs (AEDs).',
        'Confirm patient took morning AED dose and ate normally prior to appointment.',
      ],
      A: {
        Antibiotics: {
          status: 'warning',
          text: 'Avoid erythromycin/clarithromycin with carbamazepine (causes carbamazepine toxicity); check metronidazole interactions.',
        },
        Analgesics: {
          status: 'warning',
          text: 'Avoid tramadol as it lowers the seizure threshold.',
        },
        Anesthesia: {
          status: 'warning',
          text: 'Keep local anesthetic doses strictly below maximum toxic thresholds; high serum lidocaine levels can provoke seizures.',
        },
      },
      B: {
        Bleeding: {
          status: 'warning',
          text: 'Valproic acid can cause mild thrombocytopenia and prolonged bleeding time; check CBC if extensive grafting is planned.',
        },
        'Blood Pressure': { status: 'normal', text: 'No issues' },
      },
      C: {
        'Chair Position': { status: 'normal', text: 'No issues' },
        Consultation: {
          status: 'warning',
          text: 'Consult neurologist if seizures occur more than monthly or remain poorly controlled.',
        },
      },
      D: {
        Drugs: {
          status: 'warning',
          text: 'Inspect gingiva for phenytoin-induced gingival overgrowth around healing caps or prosthetic emergence profiles.',
        },
        Devices: {
          status: 'warning',
          text: 'Avoid removable provisional dentures with fragile clasps or small unsecured parts in poorly controlled seizure patients; attach floss ligatures to tiny implant drivers.',
        },
      },
      E: {
        Equipment: {
          status: 'warning',
          text: 'Use dark protective eyewear to shield against bright dental operatory lamp flicker and keep suction clear.',
        },
        Emergencies: {
          status: 'critical',
          text: 'Active tonic-clonic seizure: clear all drills/instruments from mouth immediately, recline chair supine and turn patient onto left side, protect head, never force objects between teeth, time seizure; if > 5 min (status epilepticus), administer midazolam (IM/intranasal) and call EMS.',
        },
      },
      F_FollowUp: [
        'Schedule extra hygiene maintenance if taking phenytoin to prevent peri-implant mucosal overgrowth.',
        'Prefer screw-retained fixed prostheses over removable appliances when feasible.',
      ],
    },
  },
  {
    id: 'cond-stroke-cva',
    system_id: 'sys-neuro-psych',
    slug: 'cerebrovascular-accident',
    name: 'Cerebrovascular Accident (Stroke / TIA)',
    risk_level: 'high',
    has_subtypes: false,
    protocol_tree: {
      before_implant: {
        candidacy_status: 'contraindicated',
        status_label: 'Contraindicated Within 6 Months Post-Stroke / TIA',
        requirements: [
          'Defer all elective dental implant surgery for a minimum of 6 months following stroke or TIA.',
          'Obtain physician clearance confirming blood pressure stability and antiplatelet/anticoagulant management.',
          'Evaluate swallowing/gag safety and post-op oral hygiene dexterity (or caregiver support) before treatment planning.',
        ],
      },
      P_Evaluation: [
        'Confirm time since stroke/TIA; elective implant surgery is contraindicated within 6 months.',
        'Evaluate residual facial paralysis, dysphagia/gag reflex impairment, and antiplatelet/anticoagulant therapy.',
      ],
      A: {
        Antibiotics: { status: 'normal', text: 'No issues' },
        Analgesics: {
          status: 'warning',
          text: 'Avoid NSAIDs in patients on aspirin/clopidogrel or anticoagulants.',
        },
        Anesthesia: {
          status: 'warning',
          text: 'Limit epinephrine to ≤ 0.04 mg (2 cartridges of 1:100,000) and monitor BP closely.',
        },
      },
      B: {
        Bleeding: {
          status: 'warning',
          text: 'Maintain antiplatelet/anticoagulant therapy; ensure meticulous local hemostasis and primary closure.',
        },
        'Blood Pressure': {
          status: 'critical',
          text: 'Strict blood pressure monitoring before and during surgery; abort if BP climbs toward ≥ 180/110 mmHg.',
        },
      },
      C: {
        'Chair Position': {
          status: 'warning',
          text: 'Keep semi-upright (45°) if patient has dysphagia or impaired gag reflex to prevent saline irrigation aspiration.',
        },
        Consultation: {
          status: 'critical',
          text: 'Physician clearance mandatory before elective surgery, especially within 6–12 months post-CVA.',
        },
      },
      D: {
        Drugs: { status: 'normal', text: 'No issues' },
        Devices: {
          status: 'warning',
          text: 'Assess manual dexterity for oral hygiene; consider wide-grip electric brushes or implant overdenture attachments if hemiparesis limits brushing.',
        },
      },
      E: {
        Equipment: {
          status: 'warning',
          text: 'Use continuous high-volume suction and throat-shield gauze to prevent aspiration during osteotomy irrigation.',
        },
        Emergencies: {
          status: 'critical',
          text: 'Acute neurological deficit (FAST: facial droop, arm weakness, slurred speech): stop procedure immediately, maintain airway & O2, check blood glucose to rule out hypoglycemia, record exact symptom onset time, and call EMS.',
        },
      },
      F_FollowUp: [
        'Involve caregiver in peri-implant home care instructions if dexterity is compromised.',
        'Recall every 3–4 months for professional hygiene.',
      ],
    },
  },

  // 4. Endocrine (including Thyroid Disease WITH SUBTYPES!)
  {
    id: 'cond-diabetes-mellitus',
    system_id: 'sys-endocrine',
    slug: 'diabetes-mellitus',
    name: 'Diabetes Mellitus (Type 1 & Type 2)',
    risk_level: 'moderate',
    has_subtypes: false,
    protocol_tree: {
      before_implant: {
        candidacy_status: 'conditional',
        status_label: 'Suitable if HbA1c ≤ 7.0–7.5%; Defer Elective Surgery if > 8.0%',
        requirements: [
          'Review recent HbA1c (< 3 months old); ideal implant candidacy threshold is ≤ 7.0% (borderline 7.1–7.5% requires strict infection control).',
          'Check chairside blood glucose prior to incision (confirm > 70 mg/dL and < 200 mg/dL) after patient has eaten normally.',
          'Schedule extended osseointegration healing time (add 4–6 weeks) in borderline glycemic control.',
        ],
      },
      P_Evaluation: [
        'Obtain recent HbA1c (< 3 months old) and check fasting/chairside capillary blood glucose prior to surgery.',
        'Target HbA1c ≤ 7.0% (permitted up to 7.5% with strict protocol); defer elective placement if HbA1c > 8.0%.',
        'Confirm patient ate breakfast and took morning insulin/oral hypoglycemics.',
      ],
      A: {
        Antibiotics: {
          status: 'warning',
          text: 'Consider prophylactic antibiotic regimen in borderline controlled diabetics (HbA1c 7.0–7.5%) or complex grafting due to impaired neutrophil chemotaxis.',
        },
        Analgesics: {
          status: 'warning',
          text: 'Avoid systemic corticosteroids post-op (causes rebound hyperglycemia); control pain cleanly so oral intake resumes rapidly.',
        },
        Anesthesia: {
          status: 'warning',
          text: 'Standard epinephrine is safe when controlled; limit high epinephrine loads in poorly controlled or insulin-dependent patients with autonomic neuropathy.',
        },
      },
      B: {
        Bleeding: { status: 'normal', text: 'No issues' },
        'Blood Pressure': {
          status: 'warning',
          text: 'Screen BP carefully—hypertension and cardiovascular disease commonly coexist with long-standing diabetes.',
        },
      },
      C: {
        'Chair Position': { status: 'normal', text: 'No issues' },
        Consultation: {
          status: 'warning',
          text: 'Refer to endocrinologist/physician when HbA1c > 7.5–8.0% or frequent hypoglycemic episodes occur.',
        },
      },
      D: {
        Drugs: {
          status: 'warning',
          text: 'Preoperative 0.12% chlorhexidine mouthrinse reduces wound infection and improves implant survival in diabetics.',
        },
        Devices: { status: 'normal', text: 'No issues' },
      },
      E: {
        Equipment: {
          status: 'warning',
          text: 'Keep calibrated glucometer, oral glucose gel/juice, and IV/IM glucagon or D50 emergency kit ready.',
        },
        Emergencies: {
          status: 'critical',
          text: 'Hypoglycemia (glucose < 70 mg/dL, sweating, tremor, confusion): stop surgery; if conscious give 15 g fast-acting oral carbohydrate (juice/glucose gel) and recheck in 15 min. If unconscious, never give oral fluids—administer 1 mg Glucagon IM or 50% dextrose IV and call EMS.',
        },
      },
      F_FollowUp: [
        'Allow longer osseointegration period (add 4–6 weeks before loading in borderline HbA1c).',
        'Schedule strict 3-month peri-implant maintenance to prevent peri-implantitis.',
      ],
    },
  },
  {
    id: 'cond-thyroid-disease',
    system_id: 'sys-endocrine',
    slug: 'thyroid-disease',
    name: 'Thyroid Disease',
    risk_level: 'high',
    has_subtypes: true,
    protocol_tree: {
      before_implant: {
        candidacy_status: 'conditional',
        status_label: 'Suitable Once Euthyroid; Contraindicated in Uncontrolled Thyrotoxicosis',
        requirements: [
          'Verify recent TSH and free T4 values confirming clinically euthyroid state on stable therapy.',
          'Defer elective implants in symptomatic hyperthyroidism (tachycardia, tremor, heat intolerance) until endocrinology clearance.',
          'Avoid epinephrine completely until euthyroid control is documented in hyperthyroid patients.',
        ],
      },
      P_Evaluation: [
        'Review recent TSH, free T4, and medication adherence (levothyroxine vs methimazole/propylthiouracil).',
        'Distinguish untreated/uncontrolled hyperthyroid vs hypothyroid status before surgical scheduling.',
      ],
      subtypes: {
        'Hyperthyroid Patients': {
          P_Evaluation: [
            'Check resting heart rate (screen for tachycardia > 100 bpm or atrial fibrillation), heat intolerance, and tremor.',
            'Defer elective implant surgery until euthyroid status is confirmed by endocrinologist.',
          ],
          A: {
            Antibiotics: { status: 'normal', text: 'No issues' },
            Analgesics: {
              status: 'warning',
              text: 'Avoid aspirin and NSAIDs if thyrotoxicosis is suspected (can displace bound thyroid hormone and worsen storm).',
            },
            Anesthesia: {
              status: 'critical',
              text: 'Strictly AVOID epinephrine and vasoconstrictors in uncontrolled hyperthyroid patients—risk of hypertensive crisis, severe arrhythmia, or thyroid storm.',
            },
          },
          B: {
            Bleeding: { status: 'normal', text: 'No issues' },
            'Blood Pressure': {
              status: 'critical',
              text: 'Monitor BP and pulse continuously; widened pulse pressure and tachycardia indicate poor control.',
            },
          },
          C: {
            'Chair Position': { status: 'normal', text: 'No issues' },
            Consultation: {
              status: 'critical',
              text: 'Mandatory endocrinology clearance before surgery if symptomatic or TSH suppressed.',
            },
          },
          D: {
            Drugs: {
              status: 'warning',
              text: 'Use stress-reduction protocol; avoid atropine or sympathomimetics.',
            },
            Devices: { status: 'normal', text: 'No issues' },
          },
          E: {
            Equipment: {
              status: 'warning',
              text: 'Maintain continuous pulse oximetry, ECG/BP cuff, and ice packs for hyperthermia.',
            },
            Emergencies: {
              status: 'critical',
              text: 'Thyroid Storm (fever > 38.5°C, severe tachycardia, agitation, delirium): stop surgery immediately, initiate active cooling, administer 100% O2, prepare hydrocortisone/beta-blocker medical support, and call EMS.',
            },
          },
          F_FollowUp: [
            'Avoid epinephrine-impregnated hemostatic cords at restorative impression appointments.',
            'Monitor bone healing normally once patient is maintained euthyroid.',
          ],
        },
        'Hypothyroid Patients': {
          P_Evaluation: [
            'Verify daily levothyroxine compliance and check for bradycardia, hypothermia, lethargy, or facial myxedema.',
            'Well-controlled euthyroid patients on levothyroxine may undergo routine implant placement.',
          ],
          A: {
            Antibiotics: { status: 'normal', text: 'No issues' },
            Analgesics: {
              status: 'critical',
              text: 'Avoid or drastically reduce opioid analgesics in poorly controlled hypothyroid patients due to extreme CNS/respiratory depression sensitivity.',
            },
            Anesthesia: {
              status: 'warning',
              text: 'Reduce CNS depressants and sedatives; standard local anesthesia with epinephrine is safe in euthyroid patients.',
            },
          },
          B: {
            Bleeding: {
              status: 'warning',
              text: 'Severe untreated hypothyroidism may impair coagulation factor synthesis and delay mucosal healing.',
            },
            'Blood Pressure': {
              status: 'warning',
              text: 'Screen for bradycardia (< 55 bpm) and hypotension prior to surgery.',
            },
          },
          C: {
            'Chair Position': { status: 'normal', text: 'No issues' },
            Consultation: {
              status: 'warning',
              text: 'Obtain medical clearance if TSH is markedly elevated or patient shows clinical myxedema.',
            },
          },
          D: {
            Drugs: {
              status: 'critical',
              text: 'Never administer sedatives, barbiturates, or narcotics to an uncontrolled hypothyroid patient—risk of myxedema coma.',
            },
            Devices: { status: 'normal', text: 'No issues' },
          },
          E: {
            Equipment: {
              status: 'warning',
              text: 'Have warming blanket, pulse oximeter, and bag-valve-mask ventilation kit accessible.',
            },
            Emergencies: {
              status: 'critical',
              text: 'Myxedema Coma (hypothermia, bradycardia, hypotension, unresponsiveness): stop procedure, support airway and breathing with O2/BVM, keep patient warm, and activate EMS for IV levothyroxine & hydrocortisone.',
            },
          },
          F_FollowUp: [
            'Monitor soft-tissue healing closely as untreated hypothyroidism slows fibroblast and bone turnover.',
            'Prescribe non-opioid analgesics (acetaminophen) post-op.',
          ],
        },
      },
    },
  },
  {
    id: 'cond-adrenal-steroids',
    system_id: 'sys-endocrine',
    slug: 'adrenal-insufficiency-steroids',
    name: 'Adrenal Insufficiency & Chronic Steroids',
    risk_level: 'moderate',
    has_subtypes: false,
    protocol_tree: {
      before_implant: {
        candidacy_status: 'suitable',
        status_label: 'Suitable With Morning Scheduling & Stress-Dose Assessment',
        requirements: [
          'Document daily corticosteroid dose and duration (note HPA suppression risk if ≥ 20 mg prednisone/day for > 2 weeks within 12 months).',
          'Schedule implant placement early in the morning when endogenous cortisol levels peak.',
          'Coordinate with physician if extensive bilateral grafting or general anesthesia warrants supplemental stress-dose hydrocortisone.',
        ],
      },
      P_Evaluation: [
        'Assess dose and duration of systemic corticosteroid use (e.g., ≥ 20 mg prednisone/day for > 2 weeks within past year) or primary Addison disease.',
        'Check baseline blood pressure and morning appointment readiness.',
      ],
      A: {
        Antibiotics: {
          status: 'warning',
          text: 'Consider postoperative antibiotic coverage in heavily immunosuppressed chronic steroid patients.',
        },
        Analgesics: {
          status: 'warning',
          text: 'Avoid NSAIDs when combined with high-dose corticosteroids due to elevated peptic ulcer/GI bleed risk.',
        },
        Anesthesia: {
          status: 'normal',
          text: 'Ensure profound local anesthesia to minimize surgical pain stress.',
        },
      },
      B: {
        Bleeding: { status: 'normal', text: 'No issues' },
        'Blood Pressure': {
          status: 'warning',
          text: 'Monitor BP closely; unexplained intraoperative hypotension is a hallmark of acute adrenal crisis.',
        },
      },
      C: {
        'Chair Position': { status: 'normal', text: 'No issues' },
        Consultation: {
          status: 'warning',
          text: 'Consult endocrinologist/physician regarding need for supplemental perioperative hydrocortisone (stress-dose steroids) for major bone/sinus surgery.',
        },
      },
      D: {
        Drugs: {
          status: 'warning',
          text: 'Schedule surgery in the morning when endogenous cortisol peaks; confirm morning steroid dose was taken.',
        },
        Devices: { status: 'normal', text: 'No issues' },
      },
      E: {
        Equipment: {
          status: 'warning',
          text: 'Keep IV/IM hydrocortisone sodium succinate (100 mg) and normal saline IV fluids in emergency cart.',
        },
        Emergencies: {
          status: 'critical',
          text: 'Acute Adrenal Crisis (refractory hypotension, pallor, nausea, confusion): stop surgery, position supine with legs elevated, administer 100 mg Hydrocortisone IV/IM, give O2, start fluids, and call EMS.',
        },
      },
      F_FollowUp: [
        'Monitor closely for delayed wound healing and mucosal dehiscence during first 14 days.',
        'Confirm adequate postoperative analgesia to prevent pain-triggered adrenal stress.',
      ],
    },
  },

  // 5. Respiratory
  {
    id: 'cond-asthma',
    system_id: 'sys-respiratory',
    slug: 'asthma',
    name: 'Bronchial Asthma',
    risk_level: 'moderate',
    has_subtypes: false,
    protocol_tree: {
      before_implant: {
        candidacy_status: 'suitable',
        status_label: 'Suitable Between Attacks With Rescue Bronchodilator Chairside',
        requirements: [
          'Confirm absence of active wheezing, recent emergency visits, or acute respiratory infection.',
          'Verify patient brings their personal albuterol rescue inhaler to the surgical appointment.',
          'Screen for aspirin/NSAID sensitivity (AERD) and bisulfite sensitivity prior to prescribing analgesics or vasoconstrictors.',
        ],
      },
      P_Evaluation: [
        'Classify severity, trigger factors (stress, cold air, sulfites, aspirin), emergency room visits, and daily controller vs rescue inhalers.',
        'Ask patient to bring their short-acting beta-2 agonist (albuterol) inhaler to the surgical appointment.',
      ],
      A: {
        Antibiotics: {
          status: 'warning',
          text: 'Avoid macrolides (erythromycin/clarithromycin) if patient takes theophylline (risk of theophylline toxicity).',
        },
        Analgesics: {
          status: 'critical',
          text: 'Avoid aspirin and NSAIDs in patients with aspirin-exacerbated respiratory disease (AERD) or nasal polyps—prescribe acetaminophen.',
        },
        Anesthesia: {
          status: 'warning',
          text: 'Avoid local anesthetics containing sulfite preservatives (vasoconstrictors contain bisulfites) in severe steroid-dependent sulfite-sensitive asthmatics.',
        },
      },
      B: {
        Bleeding: { status: 'normal', text: 'No issues' },
        'Blood Pressure': { status: 'normal', text: 'No issues' },
      },
      C: {
        'Chair Position': { status: 'normal', text: 'No issues' },
        Consultation: {
          status: 'warning',
          text: 'Defer elective surgery and consult pulmonologist if patient is actively wheezing or recently required oral steroid bursts.',
        },
      },
      D: {
        Drugs: {
          status: 'warning',
          text: 'Avoid barbiturates and narcotics that depress respiration or release histamine; consider 1–2 prophylactic albuterol puffs pre-op for moderate/severe asthma.',
        },
        Devices: { status: 'normal', text: 'No issues' },
      },
      E: {
        Equipment: {
          status: 'warning',
          text: 'Keep albuterol MDI with spacer, pulse oximeter, and epinephrine 1:1,000 ampules immediately visible on tray.',
        },
        Emergencies: {
          status: 'critical',
          text: 'Acute Bronchospasm: stop surgery, sit patient upright, administer 2–4 puffs albuterol via spacer + O2; if severe/unresponsive (status asthmaticus), administer Epinephrine 0.3 mg IM (1:1,000) and call EMS.',
        },
      },
      F_FollowUp: [
        'Remind patient to rinse mouth after inhaled corticosteroid use to prevent oral candidiasis around healing abutments.',
      ],
    },
  },
  {
    id: 'cond-copd',
    system_id: 'sys-respiratory',
    slug: 'copd',
    name: 'COPD (Chronic Bronchitis & Emphysema)',
    risk_level: 'high',
    has_subtypes: false,
    protocol_tree: {
      before_implant: {
        candidacy_status: 'conditional',
        status_label: 'Conditional on Pulmonary Clearance & Semi-Upright Tolerance',
        requirements: [
          'Confirm baseline SpO2, absence of acute exacerbation, and ability to tolerate dental surgery in an upright/semi-upright position.',
          'Avoid sedatives, opioids, and supine chair positioning in CO2-retaining or oxygen-dependent patients.',
          'Counsel strongly on smoking cessation before implant placement to reduce early implant failure risk.',
        ],
      },
      P_Evaluation: [
        'Assess baseline dyspnea, home oxygen dependency, baseline SpO2, smoking history, and recent exacerbations.',
        'Defer elective surgery during acute respiratory infection or worsening productive cough.',
      ],
      A: {
        Antibiotics: {
          status: 'warning',
          text: 'Avoid macrolides and ciprofloxacin if patient is taking theophylline.',
        },
        Analgesics: {
          status: 'critical',
          text: 'Avoid respiratory-depressant opioids and heavy sedatives in severe CO2-retaining COPD.',
        },
        Anesthesia: {
          status: 'warning',
          text: 'Avoid bilateral mandibular blocks or palatal blocks that create a sensation of airway obstruction.',
        },
      },
      B: {
        Bleeding: { status: 'normal', text: 'No issues' },
        'Blood Pressure': { status: 'normal', text: 'No issues' },
      },
      C: {
        'Chair Position': {
          status: 'critical',
          text: 'Treat in upright or semi-upright position ONLY; supine positioning impairs diaphragmatic excursion and worsens orthopnea.',
        },
        Consultation: {
          status: 'warning',
          text: 'Obtain pulmonary clearance before IV sedation or prolonged bilateral surgical procedures.',
        },
      },
      D: {
        Drugs: {
          status: 'critical',
          text: 'Avoid benzodiazepines, opioids, and nitrous oxide in bullous emphysema/severe hypercapnia; if giving supplemental O2 to CO2 retainers, titrate cautiously (1–2 L/min) while monitoring ventilation.',
        },
        Devices: { status: 'normal', text: 'No issues' },
      },
      E: {
        Equipment: {
          status: 'warning',
          text: 'Use continuous pulse oximetry and dual suction tips to keep airway clear of saline irrigation.',
        },
        Emergencies: {
          status: 'critical',
          text: 'Acute Respiratory Decompensation / Hypoxia: sit upright, clear oral secretions, give bronchodilator (albuterol), deliver cautious O2 to maintain target SpO2 88–92%, assist ventilation if needed, and call EMS.',
        },
      },
      F_FollowUp: [
        'Reinforce smoking cessation strongly, as continued smoking severely increases marginal bone loss and implant failure.',
      ],
    },
  },

  // 6. Hepatic & GI
  {
    id: 'cond-hepatic-cirrhosis',
    system_id: 'sys-hepatic-gi',
    slug: 'hepatic-cirrhosis',
    name: 'Hepatic Cirrhosis & Liver Failure',
    risk_level: 'high',
    has_subtypes: false,
    protocol_tree: {
      before_implant: {
        candidacy_status: 'conditional',
        status_label: 'Conditional on Coagulation Profile, Platelets & Child-Pugh Status',
        requirements: [
          'Obtain pre-op INR, aPTT, platelet count, liver enzymes, and serum albumin; obtain hepatologist clearance in Child-Pugh B/C.',
          'Defer elective implants if severe thrombocytopenia (< 50,000/µL) or uncorrectable coagulopathy (INR > 2.0) is present.',
          'Plan 50% dose reduction for hepatically metabolized amide anesthetics and strictly avoid NSAIDs/sedatives.',
        ],
      },
      P_Evaluation: [
        'Obtain recent PT/INR, aPTT, platelet count (hypersplenism), AST/ALT, bilirubin, and serum albumin.',
        'Assess Child-Pugh / MELD severity and presence of ascites or hepatic encephalopathy.',
      ],
      A: {
        Antibiotics: {
          status: 'warning',
          text: 'Avoid hepatotoxic antibiotics and erythromycin estolate; reduce doses of hepatically cleared clindamycin/metronidazole.',
        },
        Analgesics: {
          status: 'critical',
          text: 'Avoid NSAIDs (GI bleed & hepatorenal risk) and limit total acetaminophen strictly to ≤ 2 g/day (0 g in active alcoholic cirrhosis).',
        },
        Anesthesia: {
          status: 'warning',
          text: 'All amide local anesthetics (lidocaine, articaine, mepivacaine) are hepatically metabolized—reduce maximum total dose by 50% in advanced cirrhosis (articaine offers partial plasma esterase clearance).',
        },
      },
      B: {
        Bleeding: {
          status: 'critical',
          text: 'Deficient vitamin K-dependent clotting factors + thrombocytopenia cause severe surgical hemorrhage; obtain hematology/hepatology clearance if INR > 1.5–2.0 or platelets < 50,000/µL.',
        },
        'Blood Pressure': { status: 'normal', text: 'No issues' },
      },
      C: {
        'Chair Position': {
          status: 'warning',
          text: 'Use semi-upright chair angle if significant ascites compresses diaphragm.',
        },
        Consultation: {
          status: 'critical',
          text: 'Mandatory hepatologist clearance before surgery in decompensated cirrhosis (Child-Pugh B/C).',
        },
      },
      D: {
        Drugs: {
          status: 'critical',
          text: 'Avoid sedatives (benzodiazepines) and opioids—impaired hepatic clearance can precipitate hepatic encephalopathy and coma.',
        },
        Devices: { status: 'normal', text: 'No issues' },
      },
      E: {
        Equipment: {
          status: 'warning',
          text: 'Have topical hemostatics (collagen sponges, oxidized cellulose, tranexamic acid) and extra suction prepared.',
        },
        Emergencies: {
          status: 'critical',
          text: 'Refractory Surgical Hemorrhage or Altered Mental Status (Encephalopathy): stop procedure, pack wound with hemostatic matrix & firm pressure, avoid sedatives, and transfer to hospital for FFP/platelet support.',
        },
      },
      F_FollowUp: [
        'Inspect surgical wound at 48–72 hours for delayed oozing or early infection.',
      ],
    },
  },

  // 7. Renal (including End-Stage Renal Disease WITH SUBTYPES!)
  {
    id: 'cond-esrd',
    system_id: 'sys-renal',
    slug: 'end-stage-renal-disease',
    name: 'End-Stage Renal Disease (ESRD)',
    risk_level: 'high',
    has_subtypes: true,
    protocol_tree: {
      before_implant: {
        candidacy_status: 'conditional',
        status_label: 'Conditional on Nephrology Clearance & Non-Dialysis Day Scheduling',
        requirements: [
          'Obtain nephrology consultation confirming eGFR, potassium/hemoglobin stability, and antibiotic renal dosing adjustments.',
          'For hemodialysis patients, schedule implant surgery strictly on the day AFTER dialysis (24h heparin washout).',
          'Assess CBCT bone quality closely for renal osteodystrophy and protect any AV fistula arm from BP cuffs or compression.',
        ],
      },
      P_Evaluation: [
        'Review eGFR, serum creatinine, potassium, hemoglobin, blood pressure, and renal osteodystrophy status.',
        'Identify whether the patient is managed conservatively or receiving maintenance hemodialysis.',
      ],
      subtypes: {
        'Under Conservative Care': {
          P_Evaluation: [
            'Verify baseline eGFR (< 30 mL/min) and check for anemia or uremic platelet dysfunction.',
            'Evaluate secondary hyperparathyroidism / renal osteodystrophy on CBCT trabecular pattern.',
          ],
          A: {
            Antibiotics: {
              status: 'warning',
              text: 'Adjust renal-cleared antibiotic intervals (amoxicillin, cephalexin); avoid nephrotoxic aminoglycosides and tetracyclines (except doxycycline).',
            },
            Analgesics: {
              status: 'critical',
              text: 'Strictly AVOID NSAIDs (ibuprofen, naproxen, ketorolac) due to acute nephrotoxicity; use acetaminophen with extended dosing interval if GFR < 10.',
            },
            Anesthesia: {
              status: 'normal',
              text: 'Standard lidocaine/articaine local anesthesia is safe within normal dosing limits.',
            },
          },
          B: {
            Bleeding: {
              status: 'warning',
              text: 'Uremic toxins impair platelet aggregation; verify bleeding time/CBC before extensive bone grafting.',
            },
            'Blood Pressure': {
              status: 'warning',
              text: 'Renal hypertension is very common—record BP pre-op and avoid excessive epinephrine.',
            },
          },
          C: {
            'Chair Position': { status: 'normal', text: 'No issues' },
            Consultation: {
              status: 'warning',
              text: 'Consult nephrologist for drug dosing verification and bone metabolism evaluation.',
            },
          },
          D: {
            Drugs: {
              status: 'warning',
              text: 'Avoid nephrotoxic drugs and magnesium/potassium-heavy supplements; avoid meperidine (normeperidine neurotoxicity).',
            },
            Devices: { status: 'normal', text: 'No issues' },
          },
          E: {
            Equipment: {
              status: 'warning',
              text: 'Keep local hemostatic sponges and tranexamic acid compression gauze available.',
            },
            Emergencies: {
              status: 'critical',
              text: 'Hypertensive Urgency or Persistent Uremic Bleeding: apply direct hemostatic packing, monitor BP/vitals closely, and coordinate urgent nephrology/ED transfer.',
            },
          },
          F_FollowUp: [
            'Extend healing time prior to loading if CBCT reveals poor trabecular mineralization from renal osteodystrophy.',
          ],
        },
        'Receiving Hemodialysis': {
          P_Evaluation: [
            'Identify exact dialysis schedule (MWF vs TTS) and location of arteriovenous (AV) fistula/graft.',
            'Schedule implant surgery ONLY on the day AFTER hemodialysis (when systemic heparin has cleared and uremia/fluid balance are optimal).',
          ],
          A: {
            Antibiotics: {
              status: 'warning',
              text: 'Adjust post-dialysis antibiotic dosing with nephrologist; check whether AV graft/prosthetic access requires prophylaxis per nephrologist.',
            },
            Analgesics: {
              status: 'critical',
              text: 'Avoid ALL NSAIDs and aspirin; avoid meperidine. Use acetaminophen safely within physician-approved dose.',
            },
            Anesthesia: {
              status: 'warning',
              text: 'Avoid excessive vasoconstrictors if severe renal hypertension is present.',
            },
          },
          B: {
            Bleeding: {
              status: 'critical',
              text: 'NEVER perform implant surgery on hemodialysis day due to systemic heparinization and transient thrombocytopenia; wait 24 hours post-dialysis.',
            },
            'Blood Pressure': {
              status: 'critical',
              text: 'NEVER place a blood pressure cuff, IV line, or tourniquet on the arm containing an AV fistula or vascular shunt.',
            },
          },
          C: {
            'Chair Position': { status: 'normal', text: 'No issues' },
            Consultation: {
              status: 'critical',
              text: 'Mandatory nephrologist clearance to confirm non-dialysis day timing, INR/heparin washout, and antibiotic prophylaxis policy.',
            },
          },
          D: {
            Drugs: {
              status: 'warning',
              text: 'Avoid drugs cleared exclusively by kidneys unless renally adjusted; avoid potassium-sparing agents.',
            },
            Devices: {
              status: 'critical',
              text: 'Protect AV fistula arm from any compression, tight sleeves, or surgical armrest pressure.',
            },
          },
          E: {
            Equipment: {
              status: 'warning',
              text: 'Have oxidized cellulose, absorbable collagen, sutures, and contralateral-arm BP cuff ready.',
            },
            Emergencies: {
              status: 'critical',
              text: 'Post-Op Hemorrhage or AV Shunt Compromise: verify AV fistula thrill/bruit is intact, pack surgical site with hemostatic matrix + tranexamic gauze, and contact dialysis unit/ED urgently.',
            },
          },
          F_FollowUp: [
            'Alert dialysis team about surgery so next dialysis heparin dose can be minimized if needed.',
            'Monitor osseointegration closely given high prevalence of secondary hyperparathyroidism.',
          ],
        },
      },
    },
  },

  // 8. Immunologic & Special States
  {
    id: 'cond-antiresorptive-mronj',
    system_id: 'sys-immuno-special',
    slug: 'antiresorptive-mronj-risk',
    name: 'Bisphosphonates & Antiresorptive Therapy (MRONJ)',
    risk_level: 'high',
    has_subtypes: false,
    protocol_tree: {
      before_implant: {
        candidacy_status: 'contraindicated',
        status_label: 'Contraindicated in High-Dose Oncology IV Antiresorptive Therapy',
        requirements: [
          'Verify drug indication and cumulative exposure: high-dose IV zoledronate or monthly denosumab for cancer metastases contraindicates elective implants.',
          'For low-dose oral osteoporosis therapy (< 4 years, no steroids), obtain physician sign-off and informed MRONJ consent.',
          'Never recommend a unilateral "drug holiday" without written approval from the prescribing physician.',
        ],
      },
      P_Evaluation: [
        'Document exact drug (alendronate, zoledronate, denosumab), indication (osteoporosis vs oncology metastases), route (oral vs IV), and total duration.',
        'High-dose IV bisphosphonates/denosumab for oncology carry severe MRONJ risk and contraindicate elective implants.',
      ],
      A: {
        Antibiotics: {
          status: 'warning',
          text: 'For permitted low-dose osteoporosis oral therapy (> 4 years or with steroids), prescribe peri-operative antibiotic prophylaxis and 0.12% chlorhexidine rinse.',
        },
        Analgesics: { status: 'normal', text: 'No issues' },
        Anesthesia: { status: 'normal', text: 'No issues' },
      },
      B: {
        Bleeding: { status: 'normal', text: 'No issues' },
        'Blood Pressure': { status: 'normal', text: 'No issues' },
      },
      C: {
        'Chair Position': { status: 'normal', text: 'No issues' },
        Consultation: {
          status: 'critical',
          text: 'Consult prescribing oncologist or rheumatologist/endocrinologist; NEVER initiate a unilateral "drug holiday" without physician sign-off.',
        },
      },
      D: {
        Drugs: {
          status: 'critical',
          text: 'High-dose IV zoledronic acid or SC denosumab (every 4 weeks for bone metastases) is an absolute contraindication to elective implant placement.',
        },
        Devices: { status: 'normal', text: 'No issues' },
      },
      E: {
        Equipment: {
          status: 'warning',
          text: 'Use minimally traumatic flap design, copious chilled irrigation, and tension-free primary closure without sharp bony edges.',
        },
        Emergencies: {
          status: 'critical',
          text: 'Exposed Necrotic Bone (> 8 weeks non-healing): do NOT aggressively debride blindly in clinic—start 0.12% chlorhexidine + culture-guided antibiotics and refer to oral & maxillofacial surgery for MRONJ staging.',
        },
      },
      F_FollowUp: [
        'Monitor surgical site every 2 weeks until complete mucosal epithelialization is verified.',
        'Avoid ill-fitting removable interim dentures that can cause mucosal pressure ulcers and trigger MRONJ.',
      ],
    },
  },
  {
    id: 'cond-head-neck-radiation',
    system_id: 'sys-immuno-special',
    slug: 'head-neck-radiation',
    name: 'Head & Neck Radiotherapy (ORN Risk)',
    risk_level: 'high',
    has_subtypes: false,
    protocol_tree: {
      before_implant: {
        candidacy_status: 'contraindicated',
        status_label: 'Defer 6–12 Months Post-Radiotherapy; High ORN Risk Above 50–60 Gy',
        requirements: [
          'Review radiation oncology isodose maps to determine exact Gray (Gy) exposure at the planned osteotomy site.',
          'Wait at least 6–12 months after radiotherapy completion and confirm healthy mucosal coverage.',
          'Coordinate with radiation oncologist/oral surgeon regarding adjunctive pentoxifylline-tocopherol or HBO protocols if > 50 Gy.',
        ],
      },
      P_Evaluation: [
        'Verify radiation field (mandible vs maxilla), total Gray (Gy) dose (> 50–60 Gy carries high osteoradionecrosis risk), and time since completion.',
        'Wait at least 6–12 months post-radiotherapy and confirm complete mucosal recovery before evaluation.',
      ],
      A: {
        Antibiotics: {
          status: 'critical',
          text: 'Prophylactic broad-spectrum antibiotics and chlorhexidine rinse are required when operating within or near an irradiated jaw field.',
        },
        Analgesics: { status: 'normal', text: 'No issues' },
        Anesthesia: {
          status: 'warning',
          text: 'Minimize vasoconstrictor load in hypovascular irradiated tissue; use gentle submucosal infiltration.',
        },
      },
      B: {
        Bleeding: { status: 'normal', text: 'No issues' },
        'Blood Pressure': { status: 'normal', text: 'No issues' },
      },
      C: {
        'Chair Position': { status: 'normal', text: 'No issues' },
        Consultation: {
          status: 'critical',
          text: 'Mandatory coordination with radiation oncologist and oral/maxillofacial surgeon to review isodose maps and consider pentoxifylline/tocopherol or hyperbaric oxygen protocols.',
        },
      },
      D: {
        Drugs: {
          status: 'warning',
          text: 'Manage xerostomia aggressively (saliva substitutes, high-fluoride trays for remaining dentition) to protect peri-implant mucosa.',
        },
        Devices: { status: 'normal', text: 'No issues' },
      },
      E: {
        Equipment: {
          status: 'warning',
          text: 'Use ultra-sharp new drills, low RPM, copious chilled saline irrigation, and minimal periosteal stripping.',
        },
        Emergencies: {
          status: 'critical',
          text: 'Suspected Osteoradionecrosis (persistent exposed bone, severe pain, pathologic fracture, or fistula): halt invasive procedures, initiate chlorhexidine + antibiotics, and refer immediately to maxillofacial oncology team.',
        },
      },
      F_FollowUp: [
        'Extend submerged osseointegration period to 6 months in irradiated jaws.',
        'Avoid mucosal-borne prostheses that rub fragile irradiated gingiva.',
      ],
    },
  },
  {
    id: 'cond-pregnancy',
    system_id: 'sys-immuno-special',
    slug: 'pregnancy-special-state',
    name: 'Pregnancy & Lactation',
    risk_level: 'moderate',
    has_subtypes: false,
    protocol_tree: {
      before_implant: {
        candidacy_status: 'contraindicated',
        status_label: 'Contraindicated for Elective Implants During Pregnancy — Defer Postpartum',
        requirements: [
          'Defer all elective dental implant surgery and elective CBCT imaging until 6–8 weeks postpartum.',
          'Limit clinical care during pregnancy strictly to urgent pain or acute odontogenic infection control.',
          'Use left lateral tilt positioning in 2nd/3rd trimester and avoid NSAIDs, tetracyclines, and unnecessary radiographs.',
        ],
      },
      P_Evaluation: [
        'Confirm trimester and obstetric status; elective dental implant surgery and elective CBCT radiation MUST be deferred until postpartum.',
        'Restrict care during pregnancy to emergency infection/pain management only.',
      ],
      A: {
        Antibiotics: {
          status: 'warning',
          text: 'If urgent odontogenic infection occurs: amoxicillin, cephalexin, or azithromycin are generally safe; strictly avoid tetracyclines/doxycycline and metronidazole in 1st trimester.',
        },
        Analgesics: {
          status: 'critical',
          text: 'Acetaminophen is preferred; strictly AVOID NSAIDs (especially in 3rd trimester—risk of premature ductus arteriosus closure) and avoid prolonged opioids.',
        },
        Anesthesia: {
          status: 'warning',
          text: 'Lidocaine 2% with 1:100,000 epinephrine is safest for urgent care; avoid prilocaine (methemoglobinemia) and nitrous oxide in 1st trimester.',
        },
      },
      B: {
        Bleeding: {
          status: 'warning',
          text: 'Pregnancy gingivitis increases mucosal vascularity and bleeding; manage gently.',
        },
        'Blood Pressure': {
          status: 'warning',
          text: 'Screen for gestational hypertension or preeclampsia (BP ≥ 140/90 mmHg with headache/visual changes).',
        },
      },
      C: {
        'Chair Position': {
          status: 'critical',
          text: 'In 2nd/3rd trimester, position patient in left lateral tilt (place pillow under right hip) to prevent inferior vena cava supine hypotensive syndrome.',
        },
        Consultation: {
          status: 'warning',
          text: 'Obtain obstetrician consultation before any urgent surgical intervention.',
        },
      },
      D: {
        Drugs: {
          status: 'critical',
          text: 'Defer elective implant placement and elective radiographic CBCT imaging until after delivery.',
        },
        Devices: { status: 'normal', text: 'No issues' },
      },
      E: {
        Equipment: {
          status: 'warning',
          text: 'Use lead apron with thyroid collar ONLY if an urgent diagnostic radiograph is unavoidable.',
        },
        Emergencies: {
          status: 'critical',
          text: 'Supine Hypotensive Syndrome (dizziness, pallor, BP drop in late pregnancy): turn patient immediately onto left side, elevate legs slightly, give 100% O2, and monitor fetal/maternal status.',
        },
      },
      F_FollowUp: [
        'Re-schedule CBCT and elective implant placement 6–8 weeks postpartum once systemic homeostasis stabilizes.',
      ],
    },
  },
];
