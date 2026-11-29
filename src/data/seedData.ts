import type {
  AnatomyDiagram,
  ClinicalCase,
  EmergencyScenario,
  ImplantFlashcard,
  ImplantLevel,
  SurgicalChecklist,
} from '../types/implant';

export const CLINICAL_ASSETS = {
  cbctMandible: '/src/assets/images/cbct_mandible_cross_section_1795944655922.jpg',
  preOpRidge: '/src/assets/images/clinical_implant_pre_op_1795944656081.jpg',
  postOpImplant: '/src/assets/images/clinical_implant_post_op_1795944657743.jpg',
  surgicalKit: '/src/assets/images/surgical_kit_drills_1795944657673.jpg',
  sinusLift: '/src/assets/images/sinus_lift_maxilla_1795944657814.jpg',
};

export const SEED_FLASHCARDS: ImplantFlashcard[] = [
  {
    id: 'fc-pilot-20',
    lesson_id: 'lesson-2-1',
    category: 'instruments',
    title: { ar: 'المثقاب الاسترشادي (Pilot Drill 2.0mm)', en: 'Pilot Drill (2.0 mm)' },
    subtitle: { ar: 'تحديد المحور والعمق الأولي (Initial Osteotomy)', en: 'Initial Axis & Depth Osteotomy' },
    diameter: '2.0 mm',
    rpm: '800 – 1,200 RPM',
    torque: '35 – 45 Ncm',
    irrigation: {
      ar: 'تبريد خارجي غزير بمحلول ملحي معقم (Saline 0.9%) مع حركة ضخ (Pumping Motion) لتجنب النخر الحراري > 47°C.',
      en: 'Copious external sterile saline (0.9%) irrigation with intermittent pumping motion to avoid thermal necrosis > 47°C.',
    },
    clinicalUsage: {
      ar: 'يُستخدم بعد مثقاب الرمح (Lance Drill) لتحديد المحور الثلاثي الأبعاد والعمق النهائي مع التحقق بدبوس التوازي (Paralleling Pin).',
      en: 'Used after initial cortical perforation to establish 3D angulation and final working depth; verify with a paralleling pin.',
    },
    iconType: 'pilot',
  },
  {
    id: 'fc-twist-28',
    lesson_id: 'lesson-4-1',
    category: 'instruments',
    title: { ar: 'مثقاب التوسيع الحلزوني (Twist Drill 2.8mm)', en: 'Twist Drill (2.8 mm)' },
    subtitle: { ar: 'توسيع تدريجي لموضع الغرسة القياسية', en: 'Sequential Osteotomy Widening' },
    diameter: '2.8 mm',
    rpm: '800 – 1,000 RPM',
    torque: '35 – 45 Ncm',
    irrigation: {
      ar: 'ريّ مستمر مع سحب المثقاب كل 2-3 مم لإزالة نشارة العظم وتبريد القمة.',
      en: 'Continuous external irrigation; withdraw drill every 2–3 mm to clear bone chips and cool the osteotomy.',
    },
    clinicalUsage: {
      ar: 'المثقاب النهائي لغرسات القطر الضيق (3.3–3.5 مم) في عظم D3/D4 (تحت التحضير Under-sizing)، أو خطوة وسطى لغرسات 4.0+ مم.',
      en: 'Final drill for narrow-platform implants (3.3–3.5 mm) in D3/D4 bone (under-sizing), or intermediate step for 4.0+ mm fixtures.',
    },
    iconType: 'twist',
  },
  {
    id: 'fc-twist-35',
    lesson_id: 'lesson-4-1',
    category: 'instruments',
    title: { ar: 'مثقاب التحضير النهائي (Final Drill 3.5mm)', en: 'Final Shaping Drill (3.5 mm)' },
    subtitle: { ar: 'التشكيل النهائي لغرسات Ø 4.0–4.2 مم', en: 'Final Osteotomy for Ø 4.0–4.2 mm Fixtures' },
    diameter: '3.5 mm',
    rpm: '600 – 800 RPM',
    torque: '40 – 45 Ncm',
    irrigation: {
      ar: 'تبريد خارجي أو داخلي-خارجي مزدوج لتقليل الحرارة عند العمل قرب القشرة العظمية.',
      en: 'Copious chilled saline irrigation; reduce speed in dense cortical layers.',
    },
    clinicalUsage: {
      ar: 'يُستخدم لكامل العمق المخطط في عظم D2؛ وفي عظم D4 يُستبدل بضغط العظم (Osteotome / Osseodensification) أو يُتخطى جزئياً.',
      en: 'Full-depth preparation in D2 bone; in D4 trabecular bone, consider under-preparation or osseodensification.',
    },
    iconType: 'twist',
  },
  {
    id: 'fc-countersink',
    lesson_id: 'lesson-2-1',
    category: 'instruments',
    title: { ar: 'مثقاب القشرة العنقي (Cortical Countersink)', en: 'Cortical Countersink / Crestal Drill' },
    subtitle: { ar: 'تخفيف الضغط القشري في عظم D1 / D2', en: 'Crestal Cortical Stress Relief (D1/D2)' },
    diameter: '3.8 – 4.3 mm',
    rpm: '500 – 600 RPM',
    torque: '35 Ncm',
    irrigation: {
      ar: 'تبريد غزير بالمحلول الملحي المبرد؛ مدة ملامسة قصيرة جداً (1–2 ثانية) عند الحافة القشرية.',
      en: 'Chilled saline irrigation; brief 1–2 second crestal engagement only.',
    },
    clinicalUsage: {
      ar: 'يمنع انضغاط العظم القشري الزائد (Pressure Necrosis) حول عنق الغرسة في الفك السفلي الأمامي والخلفي عالي الكثافة.',
      en: 'Prevents crestal cortical compression necrosis and excessive seating torque (> 50 Ncm) in dense D1/D2 bone.',
    },
    iconType: 'countersink',
  },
  {
    id: 'fc-depth-gauge',
    lesson_id: 'lesson-2-1',
    category: 'instruments',
    title: { ar: 'مقياس العمق ودبوس التوازي (Depth Gauge & Pin)', en: 'Depth Gauge & Paralleling Pin' },
    subtitle: { ar: 'التحقق اللمسي والشعاعي من الجدران والعمق', en: 'Tactile Wall Integrity & Radiographic Check' },
    diameter: '2.0 / 2.8 mm',
    rpm: 'Manual (يدوي)',
    torque: 'Hand-placed',
    irrigation: {
      ar: 'يُربط بخيط حريري أو شاش داخل الفم لمنع الابتلاع أو الاستنشاق العرضي.',
      en: 'Secure with dental floss tether to prevent accidental aspiration or ingestion.',
    },
    clinicalUsage: {
      ar: 'فحص سلامة الجدران العظمية الأربعة (الدهليزي، اللساني، الأنسي، الوحشي) قبل التوسيع النهائي، وإجراء صورة ذروية للتحقق من البعد عن العصب.',
      en: 'Verify intact 4-wall osteotomy integrity and take an intraoral PA radiograph to confirm clearance from IAN/roots.',
    },
    iconType: 'gauge',
  },
  {
    id: 'fc-torque-wrench',
    lesson_id: 'lesson-2-1',
    category: 'instruments',
    title: { ar: 'مفتاح العزم المعاير (Calibrated Torque Wrench)', en: 'Calibrated Surgical Torque Ratchet' },
    subtitle: { ar: 'قياس الاستقرار الأولي (Primary Stability)', en: 'Primary Stability & Insertion Torque' },
    diameter: '10 – 70 Ncm',
    rpm: '15 – 25 RPM (أو يدوي)',
    torque: '30 – 45 Ncm (الهدف)',
    irrigation: {
      ar: 'لا يُستخدم سائل تبريد أثناء إدخال الغرسة ذاتياً لمنع غسل سطح التيتانيوم أو تلويث الخيوط.',
      en: 'Dry final fixture seating or minimal clearance to preserve surface wettability.',
    },
    clinicalUsage: {
      ar: 'الاستقرار المثالي ≥ 35 Ncm للتحميل الفوري (Immediate Loading)، و 25–35 Ncm للشفاء المغلق ثنائي المرحلة.',
      en: 'Target ≥ 35 Ncm for immediate provisionalization; 25–35 Ncm for conventional two-stage submerged healing.',
    },
    iconType: 'wrench',
  },
  {
    id: 'fc-bone-tap',
    lesson_id: 'lesson-4-1',
    category: 'instruments',
    title: { ar: 'صانع اللولب العظمي (Bone Tap)', en: 'Surgical Bone Tap' },
    subtitle: { ar: 'تشكيل مجرى الحلزونات في عظم D1 الكثيف', en: 'Pre-Threading Dense D1 Cortical Bone' },
    diameter: 'Matching Fixture',
    rpm: '15 – 20 RPM',
    torque: 'Max 40 Ncm',
    irrigation: {
      ar: 'تبريد خفيف مع حركة عكسية (Reverse) لإخراجه دون كسر خيوط العظم.',
      en: 'Gentle irrigation; back out in reverse mode (CCW) without lateral torquing.',
    },
    clinicalUsage: {
      ar: 'أساسي في العظم العاجي D1 (> 1250 HU) لمنع تعثر الغرسة أو كسر موصل التركيب (Driver Fracture).',
      en: 'Mandatory in dense cortical D1 bone (> 1250 HU) to prevent fixture binding, driver stripping, or pressure necrosis.',
    },
    iconType: 'tap',
  },
  // ================= BONES (العظام) =================
  {
    id: 'fc-bone-maxilla',
    lesson_id: 'lesson-1-1',
    category: 'anatomy',
    anatomy_system: 'bones',
    imageUrl: CLINICAL_ASSETS.sinusLift,
    hotspots: [
      {
        id: 'hs-anat-max-1',
        lesson_id: 'lesson-1-1',
        x_percent: 50,
        y_percent: 58,
        title: { ar: 'النتوء السنخي العلوي (Maxillary Alveolar Process)', en: 'Maxillary Alveolar Process' },
        measurement: 'D3 / D4 Bone · ≥ 1.5 mm Buccal',
        note: {
          ar: 'يتألف من قشرة دهليزية رقيقة وعظم إسفنجي؛ يمتص أفقياً باتجاه الحنك بعد الخلع مما يتطلب تقييم GBR أو تموضعاً حنكياً.',
          en: 'Thin buccal cortical plate over trabecular bone; post-extraction centripetal resorption shifts the ridge palatally.',
        },
        severity: 'caution',
      },
      {
        id: 'hs-anat-max-2',
        lesson_id: 'lesson-1-1',
        x_percent: 50,
        y_percent: 30,
        title: { ar: 'قاع الأنف والجيب الفكي (Nasal Floor & Sinus Wall)', en: 'Nasal Floor & Maxillary Sinus Walls' },
        measurement: 'Bicortical Anchorage',
        note: {
          ar: 'قشرة قاع الأنف تمنح ارتكازاً ثنائي القشرة (Bicortical Stability) للغرسات الأمامية، بينما تحدد جدران الجيب الفكي ارتفاع الغرسات الخلفية.',
          en: 'Cortical nasal floor offers bicortical fixation anteriorly; maxillary sinus medial/lateral walls govern posterior sinus lift height.',
        },
        severity: 'safe',
      },
    ],
    title: { ar: 'الفك العلوي وقاع الأنف وجدران الجيب (Maxilla & Nasal Floor)', en: 'Maxilla, Nasal Floor & Sinus Walls' },
    subtitle: { ar: 'النتوء السنخي العلوي، الارتكاز ثنائي القشرة، وجدران الجيب الفكي', en: 'Alveolar Process, Bicortical Nasal Floor & Sinus Walls' },
    diameter: 'D3–D4 (150–850 HU)',
    rpm: '800–1,000 RPM',
    torque: 'Under-size in D4',
    irrigation: {
      ar: 'القشرة الدهليزية العلوية رقيقة (< 1 مم غالباً)؛ حافظ على ≥ 1.5 مم دهليزياً أو أضف طعماً عظمياً (GBR).',
      en: 'Thin maxillary buccal plate often requires palatal implant positioning or simultaneous buccal GBR.',
    },
    clinicalUsage: {
      ar: 'تحديد الحاجز الأنفي وجدران الجيب الفكي (الأنسي والوحشي) عبر CBCT لتفادي الانثقاب والاستفادة من الارتكاز القشري.',
      en: 'Map nasal floor cortex and medial/lateral sinus walls on CBCT to optimize primary stability and avoid perforations.',
    },
    iconType: 'bone',
  },
  {
    id: 'fc-bone-mandible',
    lesson_id: 'lesson-1-1',
    category: 'anatomy',
    anatomy_system: 'bones',
    imageUrl: CLINICAL_ASSETS.cbctMandible,
    hotspots: [
      {
        id: 'hs-anat-mand-1',
        lesson_id: 'lesson-1-1',
        x_percent: 55,
        y_percent: 46,
        title: { ar: 'الصفائح القشرية للفك السفلي (Mandibular Cortical Plates)', en: 'Mandibular Buccal/Lingual Cortical Plates' },
        measurement: 'D1 / D2 (> 850 HU)',
        note: {
          ar: 'عظم قشري كثيف في المنطقة الأمامية والخلفية يتطلب تبريداً غزيراً واستخدام مثقاب القشرة (Countersink) لتفادي النخر الحراري.',
          en: 'Dense D1/D2 cortical bone requires copious chilled saline irrigation and crestal countersinking to avoid pressure necrosis.',
        },
        severity: 'caution',
      },
      {
        id: 'hs-anat-mand-2',
        lesson_id: 'lesson-1-1',
        x_percent: 62,
        y_percent: 64,
        title: { ar: 'التقعر اللساني تحت الفكي (Submandibular Fossa)', en: 'Submandibular Lingual Undercut' },
        measurement: 'Palpate Lingual Wall',
        note: {
          ar: 'انحناء عظمي غائر تحت الخط الضرسي اللامي؛ إمالة الغرسة دهليزياً تمنع انثقاب الصفيحة اللسانية.',
          en: 'Deep lingual concavity below mylohyoid ridge; verify angulation on cross-sectional CBCT to prevent lingual perforation.',
        },
        severity: 'critical',
      },
    ],
    title: { ar: 'الفك السفلي والصفائح القشرية (Mandible & Cortical Plates)', en: 'Mandible & Submandibular Fossa' },
    subtitle: { ar: 'السمفيز الذقني، الخط الضرسي اللامي، والتقعر اللساني', en: 'Mandibular Symphysis, Mylohyoid Ridge & Lingual Cortex' },
    diameter: 'D1–D2 (> 850 HU)',
    rpm: '600–800 RPM',
    torque: 'Countersink + Tap',
    irrigation: {
      ar: 'أعلى خطورة لارتفاع الحرارة (> 47°C) تقع في القشرة السفلية الكثيفة D1/D2.',
      en: 'Highest thermal osteonecrosis risk occurs in dense D1/D2 mandibular cortex; use sharp drills and pumping motion.',
    },
    clinicalUsage: {
      ar: 'الارتكاز الأساسي في المنطقة الأمامية والخلفية، مع الحذر الشديد من التقعر اللساني تحت الخط الضرسي اللامي.',
      en: 'Provides high primary stability; assess lingual concavity angle on CBCT before posterior mandibular osteotomy.',
    },
    iconType: 'bone',
  },
  {
    id: 'fc-bone-zygoma',
    lesson_id: 'lesson-1-1',
    category: 'anatomy',
    anatomy_system: 'bones',
    imageUrl: CLINICAL_ASSETS.sinusLift,
    hotspots: [
      {
        id: 'hs-anat-zyg-1',
        lesson_id: 'lesson-1-1',
        x_percent: 72,
        y_percent: 25,
        title: { ar: 'العظم الوجني والقوس الوجنية (Zygomatic Buttress & Arch)', en: 'Zygomatic Buttress & Arch' },
        measurement: '30–52.5 mm Zygomatic',
        note: {
          ar: 'عظم قشري كثيف جداً يُستخدم لارتكاز الغرسات الوجنية (Zygomatic Implants) في حالات الضمور الفكي العلوي الشديد (Cawood V–VI).',
          en: 'Dense cortical bone anchoring zygomatic implants (30–52.5 mm) in severely atrophic posterior maxillae (Cawood V–VI).',
        },
        severity: 'safe',
      },
    ],
    title: { ar: 'القوس الوجنية والدعامة الوجنية (Zygomatic Arch & Buttress)', en: 'Zygomatic Arch & Malar Buttress' },
    subtitle: { ar: 'الارتكاز الوجني للضمور الفكي العلوي الشديد', en: 'Zygomatic Implant Anchorage Zone' },
    diameter: 'Cortical 30–52.5 mm',
    rpm: '600–800 RPM',
    torque: '≥ 45 Ncm Anchor',
    irrigation: {
      ar: 'مراقبة حافة الحجاج الوحشية السفلية والحفرة الصدغية السفلية (Infratemporal Fossa) عند التوجيه الجراحي.',
      en: 'Protect the inferior orbital rim and infratemporal fossa during extramaxillary or intrasinus zygomatic osteotomy.',
    },
    clinicalUsage: {
      ar: 'بديل متقدم لرفع الجيب الفكي وتطعيم العرف الحرقفي في إعادة تأهيل الفك العلوي الكامل بدون تطعيم.',
      en: 'Graftless full-arch anchorage in severely resorbed maxillae via zygomatic/quad-zygoma protocols.',
    },
    iconType: 'bone',
  },
  {
    id: 'fc-bone-pterygoid',
    lesson_id: 'lesson-1-1',
    category: 'anatomy',
    anatomy_system: 'bones',
    imageUrl: CLINICAL_ASSETS.sinusLift,
    hotspots: [
      {
        id: 'hs-anat-pt-1',
        lesson_id: 'lesson-1-1',
        x_percent: 82,
        y_percent: 52,
        title: { ar: 'منطقة الحدبة والصفائح الجناحية (Pterygoid Plates)', en: 'Pterygoid Plates & Pyramidal Process' },
        measurement: '45°–55° Posterior Tilt',
        note: {
          ar: 'تمنح الغرسات الجناحية ارتكازاً في العظم القشري الكثيف للالتحام الحدبي الجناحي وتجنب الكانتيليفر الخلفي.',
          en: 'Engages the dense cortical pyramidal process of palatine bone and pterygoid plates to eliminate posterior cantilevers.',
        },
        severity: 'caution',
      },
    ],
    title: { ar: 'الصفائح الجناحية والحدبة الفكية (Pterygoid Plates)', en: 'Pterygoid Plates & Maxillary Tuberosity' },
    subtitle: { ar: 'ارتكاز الغرسات الجناحية خلف الجيب الفكي', en: 'Posterior Cortical Anchorage Behind Sinus' },
    diameter: '15–20 mm Length',
    rpm: '800 RPM',
    torque: '35–45 Ncm',
    irrigation: {
      ar: 'الحذر من الشريان الحنكي النازل (Descending Palatine Artery) والضفيرة الوريدية الجناحية (Pterygoid Plexus).',
      en: 'Avoid medial angulation toward the descending palatine canal or posterior pterygoid venous plexus.',
    },
    clinicalUsage: {
      ar: 'توجه الغرسة بزاوية 45–55° خلفياً و10–15° حنكياً لاختراق الصفيحة الجناحية الوحشية وإلغاء الحاجة لرفع الجيب الفكي.',
      en: 'Angled 45–55° posteriorly and 10–15° palatally to bypass the sinus and achieve bicortical pterygoid fixation.',
    },
    iconType: 'bone',
  },
  {
    id: 'fc-sinus-membrane',
    lesson_id: 'lesson-1-1',
    category: 'anatomy',
    anatomy_system: 'bones',
    imageUrl: CLINICAL_ASSETS.sinusLift,
    hotspots: [
      {
        id: 'hs-anat-sin-1',
        lesson_id: 'lesson-1-1',
        x_percent: 50,
        y_percent: 29,
        title: { ar: 'غشاء شنايدر والجيب الفكي (Schneiderian Membrane)', en: 'Maxillary Sinus Cavity & Floor' },
        measurement: '0.8–1.5 mm Membrane',
        note: {
          ar: 'الارتفاع العظمي المتبقي (RBH) ≥ 5 مم يسمح بالرفع القمي؛ أقل من 4 مم يتطلب نافذة جانبية.',
          en: 'RBH ≥ 5 mm supports transcrestal elevation; RBH < 4 mm indicates lateral window sinus augmentation.',
        },
        severity: 'critical',
      },
    ],
    title: { ar: 'جدران الجيب الفكي وغشاء شنايدر (Maxillary Sinus)', en: 'Maxillary Sinus Walls & Floor' },
    subtitle: { ar: 'سماكة الغشاء 0.8–1.5 مم والحواجز العظمية (Septa)', en: 'Sinus Cortical Floor, Septa & Membrane' },
    diameter: 'RBH ≥ 5.0 mm Crestal',
    rpm: 'Piezosurgery / Osteotome',
    torque: 'Gentle Elevation',
    irrigation: {
      ar: 'انتبه لوجود الحواجز العظمية (Underwood Septa) والشريان السنخي العلوي الخلفي (PSAA) في الجدار الوحشي.',
      en: 'Evaluate CBCT for Underwood septa and the Posterior Superior Alveolar Artery (PSAA) inside the lateral wall.',
    },
    clinicalUsage: {
      ar: 'الارتفاع المتبقي (RBH) ≥ 5 مم يسمح بالرفع الداخلي (Crestal/Summers)؛ أقل من 4 مم يفضل الرفع الجانبي (Lateral Window).',
      en: 'Residual bone height (RBH) ≥ 5 mm favors transcrestal elevation; < 4 mm typically indicates lateral window sinus augmentation.',
    },
    iconType: 'sinus',
  },
  {
    id: 'fc-misch-bone',
    lesson_id: 'lesson-3-1',
    category: 'anatomy',
    anatomy_system: 'bones',
    imageUrl: CLINICAL_ASSETS.cbctMandible,
    hotspots: [
      {
        id: 'hs-anat-misch-1',
        lesson_id: 'lesson-3-1',
        x_percent: 48,
        y_percent: 52,
        title: { ar: 'مناطق الكثافة العظمية D1–D4 (Misch Density)', en: 'Misch Bone Density Zones (D1–D4)' },
        measurement: '150 to >1,250 HU',
        note: {
          ar: 'D1 قشري صلب؛ D2 قشري سميك ولب كثيف؛ D3 قشري رقيق ولب إسفنجي؛ D4 إسفنجي رخو.',
          en: 'D1 dense cortical; D2 thick cortex/coarse trabecular; D3 thin cortex/fine trabecular; D4 fine trabecular only.',
        },
        severity: 'safe',
      },
    ],
    title: { ar: 'تصنيف ميش لكثافة العظم (Misch D1–D4)', en: 'Misch Bone Density Classification (D1–D4)' },
    subtitle: { ar: 'وحدات هاونسفيلد (HU) وبروتوكول التحضير', en: 'Hounsfield Units & Drilling Adaptation' },
    diameter: 'D1 > 1250 HU',
    rpm: 'D1: 600 / D4: 1000',
    torque: 'Modify Sequence',
    irrigation: {
      ar: 'D1 (قشري كثيف كالبلوط) · D2 (قشري سميك ولب كثيف) · D3 (قشري رقيق ولب إسفنجي) · D4 (عظم إسفنجي رخو < 350 HU).',
      en: 'D1 (>1250 HU) · D2 (850–1250 HU) · D3 (350–850 HU) · D4 (150–350 HU, porous posterior maxilla).',
    },
    clinicalUsage: {
      ar: 'في D1 استخدم مثقاب التوسيع القشري واللولب (Bone Tap)؛ في D4 اعتمد تقنية التصغير (Under-preparation) أو تكثيف العظم.',
      en: 'Use countersink + bone tap in D1; under-prepare osteotomy or use osseodensification in D4 to maximize BIC and stability.',
    },
    iconType: 'bone',
  },

  // ================= MUSCLES (العضلات) =================
  {
    id: 'fc-muscle-mastication',
    lesson_id: 'lesson-1-1',
    category: 'anatomy',
    anatomy_system: 'muscles',
    imageUrl: CLINICAL_ASSETS.preOpRidge,
    hotspots: [
      {
        id: 'hs-anat-mus-1',
        lesson_id: 'lesson-1-1',
        x_percent: 32,
        y_percent: 45,
        title: { ar: 'العضلة الماضغة والصدغية (Masseter & Temporalis)', en: 'Masseter & Temporalis Occlusal Load' },
        measurement: 'Bite Force up to 800 N',
        note: {
          ar: 'تضخم العضلة الماضغة لدى مرضى صرير الأسنان (Bruxism) يضاعف الأحمال الإطباقية ويستدعي غرسات أوسع قطراً وجبيرة ليلية.',
          en: 'Masseter/temporalis hypertrophy in bruxers generates extreme lateral/axial loads—plan wider fixtures, splinted crowns, and nightguards.',
        },
        severity: 'caution',
      },
    ],
    title: { ar: 'عضلات المضغ: الماضغة والصدغية (Masseter & Temporalis)', en: 'Masseter & Temporalis Muscles' },
    subtitle: { ar: 'تأثير قوة المضغ وصرير الأسنان على الإجهاد الميكانيكي للغرسة', en: 'Masticatory Load & Bruxism Biomechanics' },
    diameter: 'Occlusal Load 200–800 N',
    rpm: 'Implant-Protected Occlusion',
    torque: 'Avoid Cantilevers',
    irrigation: {
      ar: 'تحقق من تضخم العضلة الماضغة وحدد خطة إطباق واقي للغرسات (Implant-Protected Occlusion) وتقليل طول الكانتيليفر.',
      en: 'Screen for masseteric hypertrophy; minimize posterior cantilevers and prescribe occlusal nightguards.',
    },
    clinicalUsage: {
      ar: 'تقييم فتح الفم الأقصى (> 35 مم لإدخال المثاقب الخلفية) وشدة العض لتحديد قطر الغرسة وعددها.',
      en: 'Assess interarch clearance (≥ 35 mm mouth opening for surgical handpiece access) and occlusal force profile.',
    },
    iconType: 'muscle',
  },
  {
    id: 'fc-muscle-pterygoids',
    lesson_id: 'lesson-1-1',
    category: 'anatomy',
    anatomy_system: 'muscles',
    imageUrl: CLINICAL_ASSETS.preOpRidge,
    hotspots: [
      {
        id: 'hs-anat-ptm-1',
        lesson_id: 'lesson-1-1',
        x_percent: 70,
        y_percent: 40,
        title: { ar: 'العضلة الجناحية الإنسية والوحشية (Medial & Lateral Pterygoids)', en: 'Medial & Lateral Pterygoid Muscles' },
        measurement: 'Lateral Excursion Forces',
        note: {
          ar: 'تولدان قوى قص جانبية عالية أثناء الحركات الجانبية للفك؛ الغرسات تفتقر للرباط السنخي فتتأثر بقوى القص أكثر من الضغط المحوري.',
          en: 'Generate lateral excursive forces; implants lack periodontal ligaments, making them vulnerable to non-axial shear.',
        },
        severity: 'caution',
      },
    ],
    title: { ar: 'العضلتان الجناحيتان الإنسية والوحشية (Medial & Lateral Pterygoids)', en: 'Medial & Lateral Pterygoid Muscles' },
    subtitle: { ar: 'حركة الفك الجانبية، التحدد العضلي، والمسافة الخلفية', en: 'Excursive Forces & Posterior Mandibular Space' },
    diameter: 'Shear Force Control',
    rpm: 'Shallow Cusp Inclines',
    torque: 'Group / Canine Guidance',
    irrigation: {
      ar: 'تشنج العضلة الجناحية الإنسية بعد حقن العصب أو الشق الخلفي يسبب ضززاً (Trismus) وتحدد فتح الفم.',
      en: 'Avoid excessive medial periosteal stripping near the retromolar pad to prevent post-op trismus.',
    },
    clinicalUsage: {
      ar: 'مراعاة ارتكاز الجناحية الإنسية على الوجه الأنسي لزاوية الفك السفلي عند تمديد الشرائح الخلفية والعمل الجراحي.',
      en: 'Respect medial pterygoid insertion during posterior mandibular flap elevation and design shallow prosthetic cuspal inclines.',
    },
    iconType: 'muscle',
  },
  {
    id: 'fc-muscle-floor',
    lesson_id: 'lesson-1-1',
    category: 'anatomy',
    anatomy_system: 'muscles',
    imageUrl: CLINICAL_ASSETS.preOpRidge,
    hotspots: [
      {
        id: 'hs-anat-flr-1',
        lesson_id: 'lesson-1-1',
        x_percent: 54,
        y_percent: 62,
        title: { ar: 'العضلة الضرسية اللامية والذقنية اللسانية (Mylohyoid & Genioglossus)', en: 'Mylohyoid & Genioglossus Insertion' },
        measurement: 'Lingual Flap Release Zone',
        note: {
          ar: 'تفصل العضلة الضرسية اللامية الحيز تحت اللسان عن الحيز تحت الفك؛ تسليك الشريحة اللسانية فوقها يحقق إغلاقاً دون شد في GBR.',
          en: 'Mylohyoid separates sublingual from submandibular spaces; blunt lingual flap detachment enables tension-free GBR closure.',
        },
        severity: 'critical',
      },
    ],
    title: { ar: 'العضلة الضرسية اللامية والذقنية اللسانية (Mylohyoid & Genioglossus)', en: 'Mylohyoid & Genioglossus (Floor of Mouth)' },
    subtitle: { ar: 'تحرير الشريحة اللسانية، استقرار الأطقم المدعومة بالغرسات، ومجرى الهواء', en: 'Lingual Flap Advancement & Overdenture Stability' },
    diameter: 'Floor of Mouth Barrier',
    rpm: 'Blunt Dissection Only',
    torque: 'Protect Lingual Nerve',
    irrigation: {
      ar: 'تحذير: النزيف فوق العضلة الضرسية اللامية يرفع اللسان فوراً؛ كما يجب عدم فصل ارتكاز Genioglossus كاملاً في الفك الأدرد.',
      en: 'Supramylohyoid bleeding rapidly elevates the tongue; never completely detach genioglossus from genial tubercles.',
    },
    clinicalUsage: {
      ar: 'في تطعيم العظم السفلي الخلفي (GBR)، يتم تحرير الشريحة اللسانية بتسليك كليل (Blunt Dissection) فوق خط الضرسية اللامية.',
      en: 'Key anatomical plane for lingual flap advancement in vertical mandibular GBR and denture flange extension.',
    },
    iconType: 'muscle',
  },
  {
    id: 'fc-muscle-perioral',
    lesson_id: 'lesson-1-1',
    category: 'anatomy',
    anatomy_system: 'muscles',
    imageUrl: CLINICAL_ASSETS.preOpRidge,
    hotspots: [
      {
        id: 'hs-anat-peri-1',
        lesson_id: 'lesson-1-1',
        x_percent: 25,
        y_percent: 58,
        title: { ar: 'العضلة المبوقة والذقنية (Buccinator & Mentalis)', en: 'Buccinator & Mentalis Attachments' },
        measurement: 'Reattach Mentalis in Layers',
        note: {
          ar: 'تحرير الشريحة الدهليزية يعتمد على شق السمحاق فوق خط ارتكاز المبوقة. عدم إعادة تثبيت العضلة الذقنية يسبب تدلي الذقن (Witch’s Chin).',
          en: 'Buccal periosteal release passes superficial to buccinator; failing to re-approximate mentalis causes ptosis ("witch’s chin").',
        },
        severity: 'caution',
      },
    ],
    title: { ar: 'العضلة المبوقة والذقنية (Buccinator & Mentalis)', en: 'Buccinator & Mentalis Muscles' },
    subtitle: { ar: 'إدارة الشرائح، عمق الدهليز، وثبات الأنسجة الرخوة حول الغرسات', en: 'Periosteal Flap Release, Vestibular Depth & Soft Tissue' },
    diameter: 'Vestibular Tension Control',
    rpm: 'Periosteal Scoring',
    torque: 'Layered Closure',
    irrigation: {
      ar: 'عند سحب شريحة GBR دهليزياً، يقلل شد المبوقة عمق الدهليز؛ يُصحح لاحقاً بطعم لثوي حر (FGG) لتأمين لثة متقرنة.',
      en: 'Extensive coronal advancement pulls buccinator/mentalis coronally, shallowing the vestibule—often restored via FGG.',
    },
    clinicalUsage: {
      ar: 'الحفاظ على ارتكاز العضلة الذقنية أو خياطتها على طبقتين بعد التطعيم الأمامي لمنع انكشاف الغرسة وتدلي الشفة السفلية.',
      en: 'Preserve or perform 2-layer mentalis reattachment in anterior mandibular ridge augmentation to prevent lip incompetence.',
    },
    iconType: 'muscle',
  },

  // ================= VESSELS & NERVES (الأوعية الدموية والأعصاب) =================
  {
    id: 'fc-ian-canal',
    lesson_id: 'lesson-1-1',
    category: 'anatomy',
    anatomy_system: 'neurovascular',
    imageUrl: CLINICAL_ASSETS.cbctMandible,
    hotspots: [
      {
        id: 'hs-anat-ian-1',
        lesson_id: 'lesson-1-1',
        x_percent: 60,
        y_percent: 62,
        title: { ar: 'قناة العصب السنخي السفلي (IAN Canal)', en: 'Inferior Alveolar Nerve Canal (IAN)' },
        measurement: 'Safety ≥ 2.0 mm',
        note: {
          ar: 'حافظ على مسافة عمودية ≥ 2.0 مم فوق سقف القناة العصبية مع احتساب طول رأس المثقاب المخروطي (Y-dimension).',
          en: 'Mandatory ≥ 2.0 mm vertical safety clearance superior to canal roof including drill bevel (Y-dimension).',
        },
        severity: 'critical',
      },
    ],
    title: { ar: 'العصب السنخي السفلي (Inferior Alveolar Nerve - IAN)', en: 'Inferior Alveolar Nerve (IAN)' },
    subtitle: { ar: 'المعلم العصبي الأخطر في الفك السفلي الخلفي', en: 'Critical Posterior Mandibular Neurovascular Bundle' },
    diameter: '2.0 mm Safety',
    rpm: 'Stop ≥ 2.0 mm',
    torque: 'Zero Tolerance',
    irrigation: {
      ar: 'هامش الأمان الإجباري ≥ 2.0 مم فوق سقف القناة العصبية (يشمل طول طرف المثقاب Y-dimension).',
      en: 'Mandatory 2.0 mm safety zone superior to the cortical roof of the canal (account for drill tip Y-dimension).',
    },
    clinicalUsage: {
      ar: 'تحديد المسار اللساني/الدهليزي للقناة عبر مقاطع CBCT المقطعية (Cross-sectional slices) قبل تحديد طول الغرسة.',
      en: 'Trace buccolingual and apicocoronal trajectory on cross-sectional CBCT slices before selecting fixture length.',
    },
    iconType: 'nerve',
  },
  {
    id: 'fc-mental-loop',
    lesson_id: 'lesson-1-1',
    category: 'anatomy',
    anatomy_system: 'neurovascular',
    imageUrl: CLINICAL_ASSETS.cbctMandible,
    hotspots: [
      {
        id: 'hs-anat-ment-1',
        lesson_id: 'lesson-1-1',
        x_percent: 38,
        y_percent: 70,
        title: { ar: 'العصب الذقني والعروة الأمامية (Mental Nerve & Loop)', en: 'Mental Foramen & Anterior Loop' },
        measurement: 'Anterior Loop 1–5 mm',
        note: {
          ar: 'يمتد العصب أمامياً بمقدار 1–5 مم كعروة أمامية قبل خروجه من الثقبة الذقنية عند ذروة الضاحك الثاني.',
          en: 'Anterior loop can curve 1–5 mm mesially before exiting at the mental foramen near the second premolar apex.',
        },
        severity: 'critical',
      },
    ],
    title: { ar: 'العصب الذقني والعروة الأمامية (Mental Nerve & Loop)', en: 'Mental Nerve & Anterior Loop' },
    subtitle: { ar: 'المنطقة الضاحكية السفلية وحماية الإحساس الشفوي', en: 'Mandibular Premolar Neurovascular Exit' },
    diameter: '3.0–5.0 mm Anterior',
    rpm: 'Safety Margin',
    torque: 'Avoid Traction',
    irrigation: {
      ar: 'قد يمتد العصب أمامياً بمقدار 1–5 مم كعروة أمامية (Anterior Loop) قبل الخروج من الثقبة.',
      en: 'Anterior loop can extend 1–5 mm mesial to the mental foramen before curving distally to exit.',
    },
    clinicalUsage: {
      ar: 'في حالات عدم ظهور العروة بوضوح في CBCT، يُترك هامش أمان 4–5 مم أنسياً عن الحافة الأمامية للثقبة، مع حماية العصب من شد المبعد.',
      en: 'Maintain a 4–5 mm mesial safety zone from the mental foramen if loop length is unclear, and avoid retractor compression.',
    },
    iconType: 'nerve',
  },
  {
    id: 'fc-lingual-nerve',
    lesson_id: 'lesson-1-1',
    category: 'anatomy',
    anatomy_system: 'neurovascular',
    imageUrl: CLINICAL_ASSETS.preOpRidge,
    hotspots: [
      {
        id: 'hs-anat-lingn-1',
        lesson_id: 'lesson-1-1',
        x_percent: 75,
        y_percent: 48,
        title: { ar: 'العصب اللساني (Lingual Nerve)', en: 'Lingual Nerve Trajectory' },
        measurement: '2–3 mm Below Lingual Crest (Molar)',
        note: {
          ar: 'يسير سطحياً على الوجه اللساني لمنطقة الرحى الثالثة وقد يرتفع عند حافة القشرة اللسانية في الفك الضامر؛ لا تجرِ شقوقاً عمودية لسانية.',
          en: 'Runs close to the lingual crest in the third molar/retromolar region—never place lingual vertical releasing incisions.',
        },
        severity: 'critical',
      },
    ],
    title: { ar: 'العصب اللساني (Lingual Nerve)', en: 'Lingual Nerve' },
    subtitle: { ar: 'حماية العصب في منطقة الأرحاء الخلفية والشرائح اللسانية', en: 'Retromolar & Lingual Flap Protection' },
    diameter: 'No Lingual Release',
    rpm: 'Subperiosteal Only',
    torque: 'Protect Lingual Plate',
    irrigation: {
      ar: 'يقع العصب اللساني على بعد < 2 مم من القمة العظمية اللسانية في 15–20% من الحالات عند الأرحاء الثالثة.',
      en: 'Lies within 2 mm of the lingual alveolar crest in 15–20% of third molar regions; stay strictly subperiosteal.',
    },
    clinicalUsage: {
      ar: 'تجنب تماماً الشقوق العمودية اللسانية (Lingual Releasing Incisions) وأبقِ أداة الحماية داخل الطبقة تحت السمحاقية.',
      en: 'Never make lingual vertical incisions; keep flap elevation strictly subperiosteal along the retromolar trigone.',
    },
    iconType: 'nerve',
  },
  {
    id: 'fc-infraorbital-nerve',
    lesson_id: 'lesson-1-1',
    category: 'anatomy',
    anatomy_system: 'neurovascular',
    imageUrl: CLINICAL_ASSETS.sinusLift,
    hotspots: [
      {
        id: 'hs-anat-ion-1',
        lesson_id: 'lesson-1-1',
        x_percent: 22,
        y_percent: 20,
        title: { ar: 'العصب تحت الحجاج (Infraorbital Nerve)', en: 'Infraorbital Nerve & Foramen' },
        measurement: '8–10 mm Below Orbital Rim',
        note: {
          ar: 'في الفك العلوي الضامر بشدة، يصبح مخرج الثقبة تحت الحجاج قريباً من قاع الدهليز العلوي؛ احذر من سحق العصب بالمبعد الجراحي أثناء رفع الجيب الفكي.',
          en: 'In severe maxillary atrophy, the infraorbital foramen lies close to the vestibular reflection—avoid retractor compression during sinus lift.',
        },
        severity: 'caution',
      },
    ],
    title: { ar: 'العصب تحت الحجاج (Infraorbital Nerve)', en: 'Infraorbital Nerve' },
    subtitle: { ar: 'الشفة العلوية وجناح الأنف والمنطقة النابية الضاحكية', en: 'Lateral Maxillary Wall & Sinus Lift Retraction' },
    diameter: '8–10 mm Infraorbital',
    rpm: 'Gentle Retraction',
    torque: 'Avoid Direct Pressure',
    irrigation: {
      ar: 'حدد موقع الثقبة تحت الحجاج في CBCT عند رفع شرائح كبيرة لرفع الجيب الفكي الجانبي أو الغرس الوجني.',
      en: 'Locate the infraorbital neurovascular bundle prior to wide mucoperiosteal reflection for lateral sinus or zygomatic access.',
    },
    clinicalUsage: {
      ar: 'اسند المبعد الجراحي على العظم القشري أعلى من النافذة الجانبية للجيب مع تجنب الضغط المباشر على حزمة العصب تحت الحجاج.',
      en: 'Rest surgical retractors securely on bone without compressing the exiting infraorbital nerve fibers.',
    },
    iconType: 'nerve',
  },
  {
    id: 'fc-sublingual-artery',
    lesson_id: 'lesson-1-1',
    category: 'anatomy',
    anatomy_system: 'neurovascular',
    imageUrl: CLINICAL_ASSETS.cbctMandible,
    hotspots: [
      {
        id: 'hs-anat-subl-1',
        lesson_id: 'lesson-1-1',
        x_percent: 42,
        y_percent: 82,
        title: { ar: 'الشريان تحت اللسان وتحت الذقن (Sublingual & Submental Arteries)', en: 'Sublingual & Submental Arteries' },
        measurement: 'Airway Hemorrhage Risk',
        note: {
          ar: 'انثقاب القشرة اللسانية في المنطقة الأمامية أو الضاحكية السفلية قد يمزق هذه الشرايين مسبباً ورماً دموياً يرفع اللسان ويسد التنفس.',
          en: 'Lingual cortical perforation can lacerate sublingual/submental branches, causing rapidly expanding floor-of-mouth hematoma.',
        },
        severity: 'critical',
      },
    ],
    title: { ar: 'الشريان تحت اللسان وتحت الذقن (Sublingual & Submental Arteries)', en: 'Sublingual & Submental Arteries' },
    subtitle: { ar: 'خطر الورم الدموي في قاع الفم (Floor of Mouth Hematoma)', en: 'Airway-Threatening Hemorrhage Risk' },
    diameter: 'Lingual Concavity',
    rpm: 'Palpate Concavity',
    torque: 'Stop if Perforated',
    irrigation: {
      ar: 'فحص التقعر تحت الفكي (Submandibular Fossa) واللساني الأمامي في CBCT وتوجيه الغرسة وفق المحور الآمن.',
      en: 'Assess lingual concavity depth on CBCT and palpate the lingual cortex intraoperatively.',
    },
    clinicalUsage: {
      ar: 'انثقاب الصفيحة اللسانية قد يمزق فروع الشريان تحت اللسان أو تحت الذقن مسبباً نزيفاً يرفع اللسان ويهدد مجرى التنفس.',
      en: 'Lingual plate perforation in the canine/molar mandible can lacerate sublingual/submental branches, threatening the airway.',
    },
    iconType: 'vessel',
  },
  {
    id: 'fc-greater-palatine',
    lesson_id: 'lesson-1-1',
    category: 'anatomy',
    anatomy_system: 'neurovascular',
    imageUrl: CLINICAL_ASSETS.sinusLift,
    hotspots: [
      {
        id: 'hs-anat-gpa-1',
        lesson_id: 'lesson-1-1',
        x_percent: 62,
        y_percent: 68,
        title: { ar: 'الشريان الحنكي الكبير (Greater Palatine Artery)', en: 'Greater Palatine Artery (GPA)' },
        measurement: '7–17 mm from CEJ (Molar)',
        note: {
          ar: 'يخرج من الثقبة الحنكية الكبرى عند الضرس الثاني/الثالث العلوي؛ يجب احترامه عند حصاد الطعم اللثوي الضام (CTG) أو الشرائح الحنكية.',
          en: 'Exits greater palatine foramen near 2nd/3rd molar; maintain safe palatal zone when harvesting CTG/FGG or releasing palatal flaps.',
        },
        severity: 'critical',
      },
    ],
    title: { ar: 'الشريان الحنكي الكبير (Greater Palatine Artery)', en: 'Greater Palatine Artery (GPA)' },
    subtitle: { ar: 'الحدود الآمنة في قبة الحنك عند حصاد الطعوم اللثوية', en: 'Palatal Safe Zone for Soft Tissue Grafting & Flaps' },
    diameter: '7–17 mm from Palatal Margin',
    rpm: 'No Deep Palatal Vertical Cut',
    torque: 'Compression / Ligature',
    irrigation: {
      ar: 'يقع الشريان على بعد 12–17 مم من حافة اللثة في القبة العالية و 7 مم فقط في القبة المسطحة الضحلة.',
      en: 'Travels ~12–17 mm from gingival margin in high palatal vaults, but as close as 7 mm in shallow/flat palates.',
    },
    clinicalUsage: {
      ar: 'عند حصاد طعم نسيج ضام (CTG) حول الغرسات الأمامية، التزم بالمنطقة بين الضاحك الأول والأنسي للرحى الأولى وتجنب الشق العميق.',
      en: 'Restrict palatal graft harvesting to the premolar–first molar zone and avoid deep vertical incisions near the 2nd molar.',
    },
    iconType: 'vessel',
  },
];

export const SEED_LEVELS: ImplantLevel[] = [
  {
    id: 'level-1',
    level_number: 1,
    title: {
      ar: 'التشريح الجراحي للرأس والفكين',
      en: 'Surgical Anatomy of Head & Jaws',
    },
    subtitle: {
      ar: 'الفك العلوي والسفلي، القناة العصبية، الجيب الفكي والأوعية',
      en: 'Maxilla, Mandible, IAN Canal, Maxillary Sinus & Vasculature',
    },
    description: {
      ar: 'إتقان المعالم التشريحية الحرجة، ومسارات الأعصاب والأوعية الدموية لتفادي المضاعفات الجراحية الخطيرة.',
      en: 'Master critical osteological landmarks, neurovascular bundles, and sinus anatomy to eliminate surgical morbidity.',
    },
    lessons: [
      {
        id: 'lesson-1-1',
        level_id: 'level-1',
        level_number: 1,
        order_index: 1,
        title: {
          ar: 'المناطق التشريحية الخطرة في الفك السفلي والعلوي',
          en: 'High-Risk Neurovascular & Sinus Landmarks',
        },
        summary: {
          ar: 'تحديد مسار العصب السنخي السفلي (IAN)، الثقبة الذقنية، التقعر اللساني، وغشاء شنايدر في الجيب الفكي.',
          en: 'Locating the IAN canal, mental foramen anterior loop, lingual undercut, and maxillary sinus boundaries.',
        },
        durationMinutes: 14,
        videoThumbnailUrl: CLINICAL_ASSETS.cbctMandible,
        chapters: [
          {
            timeSeconds: 0,
            timeLabel: '00:00',
            stepType: 'flap',
            title: { ar: 'كشف المعالم التشريحية (Flap Reflection)', en: 'Subperiosteal Flap Reflection' },
            description: {
              ar: 'رفع شريحة سماقية كاملة السماكة مع تحديد حافة الثقبة الذقنية بلطف دون شد العصب الذقني.',
              en: 'Full-thickness mucoperiosteal reflection identifying the superior crest of the mental foramen without nerve traction.',
            },
          },
          {
            timeSeconds: 45,
            timeLabel: '00:45',
            stepType: 'pilot',
            title: { ar: 'تحديد مسار القناة العصبية (IAN Mapping)', en: 'IAN Canal Trajectory & 2mm Clearance' },
            description: {
              ar: 'قياس الارتفاع فوق سقف قناة العصب السنخي السفلي وطرح 2.0 مم كهامش أمان إلزامي.',
              en: 'Measure vertical bone above the IAN roof and subtract 2.0 mm mandatory apical safety margin.',
            },
          },
          {
            timeSeconds: 95,
            timeLabel: '01:35',
            stepType: 'depth',
            title: { ar: 'فحص القشرة اللسانية والجيب الفكي', en: 'Lingual Fossa & Sinus Assessment' },
            description: {
              ar: 'التأكد من عدم وجود تقعر لساني حاد يحمي الشريان تحت اللسان، وتقييم سماكة قاع الجيب الفكي.',
              en: 'Palpate the submandibular fossa to avoid lingual perforation and inspect maxillary sinus floor cortical integrity.',
            },
          },
        ],
        hotspotImageUrl: CLINICAL_ASSETS.cbctMandible,
        hotspots: [
          {
            id: 'hs-1-1',
            lesson_id: 'lesson-1-1',
            x_percent: 60,
            y_percent: 62,
            title: { ar: 'قناة العصب السنخي السفلي (IAN Canal)', en: 'Inferior Alveolar Nerve Canal (IAN)' },
            measurement: 'Safety ≥ 2.0 mm',
            note: {
              ar: 'حافظ على مسافة عمودية لا تقل عن 2.0 مم فوق السقف القشري للقناة مع احتساب طول رأس المثقاب المخروطي (Y-dimension).',
              en: 'Maintain ≥ 2.0 mm clearance superior to the canal roof, accounting for drill tip Y-dimension (0.5–1.0 mm).',
            },
            severity: 'critical',
          },
          {
            id: 'hs-1-2',
            lesson_id: 'lesson-1-1',
            x_percent: 38,
            y_percent: 70,
            title: { ar: 'الثقبة الذقنية (Mental Foramen)', en: 'Mental Foramen & Anterior Loop' },
            measurement: 'Loop 1–5 mm',
            note: {
              ar: 'تقع غالباً عند ذروة الضاحك الثاني السفلي؛ راقب وجود العروة الأمامية (Anterior Loop) في مقاطع CBCT الأفقية.',
              en: 'Typically adjacent to the second premolar apex; verify anterior loop extension on axial/panoramic CBCT views.',
            },
            severity: 'critical',
          },
          {
            id: 'hs-1-3',
            lesson_id: 'lesson-1-1',
            x_percent: 56,
            y_percent: 48,
            title: { ar: 'القشرة العظمية والعظم الإسفنجي (Cortical & Trabecular)', en: 'Crestal Cortical & Trabecular Bone' },
            measurement: '≥ 1.5 mm Plate',
            note: {
              ar: 'يجب أن يتبقى على الأقل 1.5 مم من العظم الدهليزي واللساني حول محيط الغرسة لضمان التروية الدموية ومنع الامتصاص.',
              en: 'Ensure ≥ 1.5 mm buccal and lingual bone thickness remains around the osteotomy to preserve periosteal blood supply.',
            },
            severity: 'caution',
          },
        ],
        beforeImageUrl: CLINICAL_ASSETS.preOpRidge,
        afterImageUrl: CLINICAL_ASSETS.postOpImplant,
        beforeLabel: { ar: 'السنخ الأدرد قبل الزراعة (Pre-Op)', en: 'Pre-Op Edentulous Ridge' },
        afterLabel: { ar: 'غرسة مع هامش أمان 2 مم (Post-Op)', en: 'Post-Op 2mm IAN Clearance' },
        flashcards: SEED_FLASHCARDS.filter((f) => f.category === 'anatomy'),
        pearls: [
          {
            ar: 'احتسب دائماً "البُعد Y" لرأس المثقاب (0.5 إلى 1.0 مم إضافية بعد علامة الليزر) عند العمل قرب العصب السنخي السفلي (IAN).',
            en: 'Always account for the drill tip Y-dimension (0.5–1.0 mm beyond the laser depth line) near the IAN canal.',
          },
          {
            ar: 'يقع الشريان السنخي العلوي الخلفي (PSAA) داخل الجدار الوحشي للجيب الفكي في 100% من الحالات تشريحياً ويظهر شعاعياً في ~50% من صور CBCT.',
            en: 'The PSAA intraosseous anastomosis runs in the lateral maxillary sinus wall; locate it on CBCT prior to lateral window osteotomy.',
          },
          {
            ar: 'القناة القاطعة (Nasopalatine Canal) قد تتسع مع فقدان الأسنان الأمامية العلوية؛ التلامس معها يسبب عدم الاندماج العظمي أو خدر الحنك.',
            en: 'Avoid encroaching on an enlarged nasopalatine canal in resorbed anterior maxillae to prevent non-integration and palatal paresthesia.',
          },
        ],
        redFlags: [
          {
            ar: 'انثقاب الصفيحة اللسانية تحت الضرس الأول والثاني السفلي يهدد الشريان تحت اللسان (Sublingual Artery) وقد يسبب ورماً دموياً خانقاً في قاع الفم (Floor of Mouth Hematoma).',
            en: 'Lingual cortical perforation in the posterior mandible can sever the sublingual/submental artery, causing life-threatening floor-of-mouth hematoma and airway compromise.',
          },
        ],
        quizzes: [
          {
            id: 'q-1-1',
            lesson_id: 'lesson-1-1',
            question: {
              ar: 'ما هو الحد الأدنى الإلزامي لهامش الأمان العمودي فوق سقف قناة العصب السنخي السفلي (IAN)؟',
              en: 'What is the mandatory minimum vertical safety clearance above the roof of the IAN canal?',
            },
            options: [
              { ar: '0.5 مم (0.5 mm)', en: '0.5 mm' },
              { ar: '2.0 مم (2.0 mm)', en: '2.0 mm' },
              { ar: '4.5 مم (4.5 mm)', en: '4.5 mm' },
            ],
            correctIndex: 1,
            explanation: {
              ar: 'يوصى بهامش أمان 2.0 مم فوق القناة العصبية لتغطية دقة CBCT وطول رأس المثقاب ومنع الضغط أو الأذية الحرارية للعصب.',
              en: 'A 2.0 mm safety zone compensates for CBCT distortion, drill tip bevel (Y-dimension), and thermal diffusion.',
            },
          },
          {
            id: 'q-1-2',
            lesson_id: 'lesson-1-1',
            question: {
              ar: 'ما هي أخطر مضاعفة فورية عند انثقاب الجدار العظمي اللساني في منطقة الأرحاء السفلية؟',
              en: 'What is the most critical immediate complication of lingual plate perforation in the mandibular molar region?',
            },
            options: [
              { ar: 'نزيف شرياني وورم دموي في قاع الفم يهدد التنفس', en: 'Sublingual arterial hemorrhage & airway-threatening hematoma' },
              { ar: 'التهاب الجيب الفكي الحاد', en: 'Acute maxillary sinusitis' },
              { ar: 'انكشاف خيط الغرسة الحنكي', en: 'Palatal thread exposure' },
            ],
            correctIndex: 0,
            explanation: {
              ar: 'الحفرة تحت الفكية تحتوي على فروع الشريان تحت اللسان وتحت الذقن؛ تمزقها قد يدفع اللسان للأعلى ويسد مجرى الهواء.',
              en: 'Submandibular fossa perforation can lacerate sublingual/submental branches, elevating the tongue and obstructing the airway.',
            },
          },
        ],
        pocketProtocol: {
          rpmRange: '800 – 1,200 RPM',
          insertionTorque: '30 – 45 Ncm',
          safetyDistances: [
            { ar: 'فوق العصب السنخي السفلي (IAN): ≥ 2.0 مم', en: 'Above IAN Canal: ≥ 2.0 mm' },
            { ar: 'أمام الثقبة الذقنية (Mental Foramen): 4.0 – 5.0 مم', en: 'Mesial to Mental Foramen: 4.0–5.0 mm' },
            { ar: 'سمك الصفيحة الدهليزية/اللسانية المتبقي: ≥ 1.5 مم', en: 'Residual Buccal/Lingual Plate: ≥ 1.5 mm' },
          ],
          irrigationRule: {
            ar: 'تبريد مستمر بمحلول ملحي معقم 0.9% لتبقى حرارة العظم دون 47°C.',
            en: 'Continuous 0.9% sterile saline irrigation keeping bone temperature < 47°C.',
          },
          drillingSequence: {
            ar: 'التقييم المقطعي CBCT ← كشف القشرة ← الفحص اللمسي للجدار اللساني ← تحديد العمق الآمن.',
            en: 'CBCT cross-section mapping → Subperiosteal exposure → Lingual undercut palpation → Safe osteotomy.',
          },
        },
        source: 'seed',
      },
    ],
  },
  {
    id: 'level-2',
    level_number: 2,
    title: {
      ar: 'العدة الجراحية والمثاقب',
      en: 'Surgical Armamentarium & Drills',
    },
    subtitle: {
      ar: 'مكونات الطقم الجراحي، الأقطار المتسلسلة، جهاز الفيزيودسبنسر ومفتاح العزم',
      en: 'Surgical Kit, Sequential Drills, Physiodispenser & Torque Wrench',
    },
    description: {
      ar: 'ضبط سرعة الدوران (RPM)، العزم (Torque)، نظام التبريد، وتسلسل الأقطار الجراحية بدقة.',
      en: 'Configure physiodispenser RPM/torque settings, irrigation flow, and sequential drill diameters.',
    },
    lessons: [
      {
        id: 'lesson-2-1',
        level_id: 'level-2',
        level_number: 2,
        order_index: 1,
        title: {
          ar: 'تسلسل المثاقب وإعدادات جهاز الفيزيودسبنسر',
          en: 'Sequential Drilling Cassette & Physiodispenser Settings',
        },
        summary: {
          ar: 'مقارنة أقطار المثاقب المرمزة لونياً، ضبط القبضة الجراحية (20:1 Reduction)، وقراءة مفتاح العزم.',
          en: 'Color-coded osteotomy drills, 20:1 reduction contra-angle setup, and torque ratchet calibration.',
        },
        durationMinutes: 12,
        videoThumbnailUrl: CLINICAL_ASSETS.surgicalKit,
        chapters: [
          {
            timeSeconds: 0,
            timeLabel: '00:00',
            stepType: 'flap',
            title: { ar: 'فحص جهاز الفيزيودسبنسر (20:1 Handpiece)', en: 'Physiodispenser 20:1 Calibration' },
            description: {
              ar: 'تثبيت قبضة 20:1 الخفضية وفحص تدفق المحلول الملحي قبل ملامسة العظم.',
              en: 'Verify 20:1 reduction contra-angle gear ratio and prime external/internal saline irrigation lines.',
            },
          },
          {
            timeSeconds: 40,
            timeLabel: '00:40',
            stepType: 'pilot',
            title: { ar: 'المثقاب الرمحي والاسترشادي (2.0mm)', en: 'Lance & 2.0mm Pilot Osteotomy' },
            description: {
              ar: 'ثقب القشرة بمثقاب الرمح ثم التدرج بالـ 2.0 مم عند سرعة 1000 RPM.',
              en: 'Cortical purchase with lance bur followed by 2.0 mm pilot drill at 1,000 RPM.',
            },
          },
          {
            timeSeconds: 85,
            timeLabel: '01:25',
            stepType: 'implant',
            title: { ar: 'إدخال الغرسة ومفتاح العزم (Torque Wrench)', en: 'Fixture Insertion & Torque Verification' },
            description: {
              ar: 'خفض السرعة إلى 20 RPM مع عزم أقصى 45 Ncm ثم التثبيت النهائي بمفتاح العزم المعاير.',
              en: 'Switch to 20 RPM / 45 Ncm max limit, finishing crestal seating with calibrated torque ratchet.',
            },
          },
        ],
        hotspotImageUrl: CLINICAL_ASSETS.surgicalKit,
        hotspots: [
          {
            id: 'hs-2-1',
            lesson_id: 'lesson-2-1',
            x_percent: 29,
            y_percent: 33,
            title: { ar: 'المثقاب الاسترشادي (Pilot Drill 2.0mm)', en: '2.0 mm Pilot Drill' },
            measurement: '800–1,200 RPM',
            note: {
              ar: 'يحدد المحور والعمق الكامل؛ مزود بعلامات ليزر عند 8، 10، 11.5، 13 مم.',
              en: 'Establishes working depth and 3D axis; laser-etched depth bands at 8, 10, 11.5, and 13 mm.',
            },
            severity: 'safe',
          },
          {
            id: 'hs-2-2',
            lesson_id: 'lesson-2-1',
            x_percent: 54,
            y_percent: 29,
            title: { ar: 'مثاقب التوسيع المتسلسلة (2.8 – 4.2mm)', en: 'Sequential Twist Drills (2.8–4.2 mm)' },
            measurement: '600–800 RPM',
            note: {
              ar: 'يجب تقليل السرعة مع ازدياد قطر المثقاب لتقليل الاحتكاك الحراري بالعظم القشري.',
              en: 'Decrease RPM as drill diameter increases to minimize peripheral linear velocity and heat generation.',
            },
            severity: 'caution',
          },
          {
            id: 'hs-2-3',
            lesson_id: 'lesson-2-1',
            x_percent: 78,
            y_percent: 62,
            title: { ar: 'مفتاح العزم الجراحي (Torque Wrench)', en: 'Calibrated Torque Ratchet' },
            measurement: '30–45 Ncm',
            note: {
              ar: 'تجنب تجاوز 50 Ncm أثناء الإدخال لمنع تموت العظم بالضغط (Compression Necrosis) أو كسر الموصل.',
              en: 'Avoid exceeding 50 Ncm seating torque to prevent crestal bone ischemia or hex driver deformation.',
            },
            severity: 'critical',
          },
        ],
        beforeImageUrl: CLINICAL_ASSETS.preOpRidge,
        afterImageUrl: CLINICAL_ASSETS.postOpImplant,
        beforeLabel: { ar: 'تجهيز السرير العظمي (Osteotomy)', en: 'Prepared Osteotomy Site' },
        afterLabel: { ar: 'استقرار أولي 35 Ncm (Seated Fixture)', en: 'Seated Fixture at 35 Ncm' },
        flashcards: SEED_FLASHCARDS.filter((f) => f.category === 'instruments').slice(0, 6),
        pearls: [
          {
            ar: 'استبدل المثاقب الجراحية بعد كل 20–30 عملية تحضير عظمي (Osteotomies)؛ المثقاب الثلم يرفع الحرارة بنسبة تتجاوز 40%.',
            en: 'Replace surgical twist drills every 20–30 osteotomies; dull cutting flutes spike bone temperature past the 47°C necrosis threshold.',
          },
          {
            ar: 'تأكد دوماً من تطابق نسبة التخفيض على شاشة الفيزيودسبنسر (20:1) مع القبضة المركبة فعلياً لضمان دقة قراءة العزم.',
            en: 'Confirm the physiodispenser console reduction setting (20:1) matches the contra-angle handpiece to prevent false torque readings.',
          },
        ],
        redFlags: [
          {
            ar: 'تجاوز درجة حرارة العظم 47°C لمدة دقيقة واحدة يسبب نخراً حرارياً (Thermal Osteonecrosis) وفشلاً مبكراً في الاندماج العظمي (Fibrous Encapsulation).',
            en: 'Heating bone ≥ 47°C for > 1 minute induces irreversible thermal osteonecrosis and fibrous encapsulation instead of osseointegration.',
          },
        ],
        quizzes: [
          {
            id: 'q-2-1',
            lesson_id: 'lesson-2-1',
            question: {
              ar: 'ما هي العتبة الحرارية الحرجة التي يبدأ عندها النخر العظمي الحراري إذا استمرت لمدة دقيقة واحدة؟',
              en: 'What is the critical bone temperature threshold for thermal necrosis if sustained for 1 minute?',
            },
            options: [
              { ar: '40°C لمدة دقيقة', en: '40°C for 1 minute' },
              { ar: '47°C لمدة دقيقة', en: '47°C for 1 minute' },
              { ar: '60°C لمدة 5 دقائق', en: '60°C for 5 minutes' },
            ],
            correctIndex: 1,
            explanation: {
              ar: 'أثبتت دراسات إريكسون وألبريكتسون أن 47°C لمدة دقيقة واحدة هو حد الأمان الأعلى لبقاء الخلايا البانية للعظم حية.',
              en: 'Eriksson & Albrektsson established 47°C for 1 minute as the critical threshold before osteoblast death and bone resorption.',
            },
          },
        ],
        pocketProtocol: {
          rpmRange: 'Pilot 1,000 RPM · Final 600 RPM · Insertion 20 RPM',
          insertionTorque: '35 – 45 Ncm (Max 50 Ncm)',
          safetyDistances: [
            { ar: 'عمر المثاقب: استبدال كل 20–30 سرير عظمي', en: 'Drill Lifespan: Replace every 20–30 osteotomies' },
            { ar: 'سحب متقطع كل 2–3 مم لتنظيف الأخاديد', en: 'Pumping motion every 2–3 mm to clear bone debris' },
          ],
          irrigationRule: {
            ar: 'محلول ملحي مبرد (4–10°C) بتدفق غزير مستمر أثناء التحضير، وإيقاف الريّ أثناء التثبيت النهائي.',
            en: 'Chilled sterile saline (4–10°C) during drilling; pause irrigation during final fixture seating.',
          },
          drillingSequence: {
            ar: 'Lance → 2.0mm Pilot → Paralleling Pin → 2.8mm → 3.5mm → Countersink (D1/D2) → Fixture.',
            en: 'Lance → 2.0mm Pilot → Paralleling Pin → 2.8mm → 3.5mm → Countersink (D1/D2) → Fixture.',
          },
        },
        source: 'seed',
      },
    ],
  },
  {
    id: 'level-3',
    level_number: 3,
    title: {
      ar: 'التشخيص والتخطيط المقطعي CBCT',
      en: 'Diagnosis & CBCT Planning',
    },
    subtitle: {
      ar: 'كثافة العظم D1-D4، أبعاد السنخ، وهواش الأمان الذهبية',
      en: 'Misch D1–D4 Bone Density, Ridge Dimensions & Safety Margins',
    },
    description: {
      ar: 'قراءة مقاطع CBCT السهمية والمعترضة بدقة وتطبيق قاعدة الأبعاد 1.5 / 2.0 / 3.0 مم.',
      en: 'Interpret cross-sectional CBCT slices and apply the 1.5 mm / 2.0 mm / 3.0 mm spatial safety rules.',
    },
    lessons: [
      {
        id: 'lesson-3-1',
        level_id: 'level-3',
        level_number: 3,
        order_index: 1,
        title: {
          ar: 'هوامش الأمان المليمترية وتصنيف ميش D1–D4',
          en: 'CBCT Safety Margins & Misch D1–D4 Density Protocol',
        },
        summary: {
          ar: 'تطبيق قاعدة (2 مم فوق العصب، 1.5 مم من السن المجاور، 3 مم بين الغرسات) وتعديل القطر حسب الكثافة.',
          en: 'Applying the 2.0mm IAN, 1.5mm tooth-to-implant, and 3.0mm inter-implant rules with D1–D4 planning.',
        },
        durationMinutes: 16,
        videoThumbnailUrl: CLINICAL_ASSETS.cbctMandible,
        chapters: [
          {
            timeSeconds: 0,
            timeLabel: '00:00',
            stepType: 'depth',
            title: { ar: 'قياس العرض والارتفاع على CBCT', en: 'Measuring Ridge Width & Height on CBCT' },
            description: {
              ar: 'يجب أن يتجاوز عرض العظم قطر الغرسة بـ 3 مم على الأقل (1.5 مم دهليزي + 1.5 مم لساني).',
              en: 'Minimum ridge width = Implant Diameter + 3.0 mm (1.5 mm buccal + 1.5 mm lingual cortical preservation).',
            },
          },
          {
            timeSeconds: 50,
            timeLabel: '00:50',
            stepType: 'pilot',
            title: { ar: 'هوامش الأمان الثلاثية (1.5 / 2.0 / 3.0)', en: 'The 1.5 / 2.0 / 3.0 mm Spatial Rules' },
            description: {
              ar: '1.5 مم من جذر السن المجاور، 3.0 مم بين غرستين متجاورتين، و 2.0 مم فوق القناة العصبية.',
              en: '1.5 mm from adjacent tooth root, 3.0 mm inter-implant distance, 2.0 mm above the IAN canal.',
            },
          },
          {
            timeSeconds: 100,
            timeLabel: '01:40',
            stepType: 'implant',
            title: { ar: 'اختيار القطر والطول الأمثل', en: 'Selecting Optimal Diameter & Length' },
            description: {
              ar: 'موازنة المساحة الحيوية مع الأحمال الإطباقية في منطقة الأرحاء مقارنة بالضواحك.',
              en: 'Balancing occlusal load distribution in molar vs. premolar zones against residual bone volume.',
            },
          },
        ],
        hotspotImageUrl: CLINICAL_ASSETS.postOpImplant,
        hotspots: [
          {
            id: 'hs-3-1',
            lesson_id: 'lesson-3-1',
            x_percent: 38,
            y_percent: 48,
            title: { ar: 'المسافة من السن المجاور (Tooth-to-Implant)', en: 'Adjacent Tooth Clearance' },
            measurement: '≥ 1.5 mm',
            note: {
              ar: 'الالتزام بمسافة ≥ 1.5 مم يحافظ على الحليمة اللثوية (Interdental Papilla) ويمنع ارتشاف العظم المجاور للسن.',
              en: 'Maintaining ≥ 1.5 mm prevents lateral periodontal bone loss on the natural tooth and supports the interdental papilla.',
            },
            severity: 'caution',
          },
          {
            id: 'hs-3-2',
            lesson_id: 'lesson-3-1',
            x_percent: 51,
            y_percent: 72,
            title: { ar: 'الهامش القمي فوق القناة (Apical Safety Zone)', en: 'Apical Clearance Above IAN' },
            measurement: '≥ 2.0 mm',
            note: {
              ar: 'عند قياس 12 مم من القمة العظمية حتى سقف القناة، فإن أطول غرسة مسموحة هي 10 مم.',
              en: 'If available vertical bone to canal roof is 12.0 mm, maximum permitted implant length is 10.0 mm.',
            },
            severity: 'critical',
          },
          {
            id: 'hs-3-3',
            lesson_id: 'lesson-3-1',
            x_percent: 64,
            y_percent: 38,
            title: { ar: 'نقطة التماس الحليمية (Tarnow 5mm Rule)', en: 'Papilla Contact Point (5mm Rule)' },
            measurement: '≤ 5.0 mm to Bone',
            note: {
              ar: 'تتشكل الحليمة اللثوية بنسبة 98% إذا كانت المسافة من نقطة التماس التعويضية إلى العظم ≤ 5 مم.',
              en: 'Complete interproximal papilla fill occurs ~98% of the time when the contact point is ≤ 5.0 mm from the interproximal bone crest.',
            },
            severity: 'safe',
          },
        ],
        beforeImageUrl: CLINICAL_ASSETS.preOpRidge,
        afterImageUrl: CLINICAL_ASSETS.postOpImplant,
        beforeLabel: { ar: 'قبل التخطيط: قياس السنخ 7×12 مم', en: 'Pre-Planning: 7×12 mm Ridge' },
        afterLabel: { ar: 'بعد التخطيط: غرسة 4.2×10 مم', en: 'Planned: Ø4.2 × 10 mm Implant' },
        flashcards: SEED_FLASHCARDS.filter((f) => f.id === 'fc-misch-bone' || f.id === 'fc-ian-canal' || f.id === 'fc-twist-35'),
        pearls: [
          {
            ar: 'المسافة البينية بين غرستين متجاورتين يجب أن تكون ≥ 3.0 مم للحفاظ على قمة العظم بينهما (Inter-implant Crest).',
            en: 'Inter-implant distance must be ≥ 3.0 mm (Tarnow et al.) to prevent overlapping saucerization craters and crestal bone loss.',
          },
          {
            ar: 'توزيع الكثافة النمطية لميش: D1 (الفك السفلي الأمامي)، D2 (الفك السفلي الخلفي والأمامي العلوي)، D3 (العلوي الأمامي والخلفي)، D4 (حدبة الفك العلوي الخلفي).',
            en: 'Typical Misch anatomical distribution: D1 anterior mandible; D2 posterior mandible; D3 anterior maxilla; D4 posterior maxilla.',
          },
        ],
        redFlags: [
          {
            ar: 'وضع غرسة بقطر 4.5 مم في سنخ عرضه 5.5 مم فقط يترك 0.5 مم دهليزياً، مما يؤدي حتماً إلى انحسار لثوي وانكشاف حلزونات التيتانيوم.',
            en: 'Placing a 4.5 mm implant into a 5.5 mm ridge leaves < 0.5 mm facial bone, virtually guaranteeing buccal dehiscence and peri-implant recession.',
          },
        ],
        quizzes: [
          {
            id: 'q-3-1',
            lesson_id: 'lesson-3-1',
            question: {
              ar: 'إذا أظهر CBCT ارتفاعاً عظمياً 12.5 مم فوق القناة العصبية وعرضاً 7.0 مم، ما أقصى طول وقطر آمن للغرسة؟',
              en: 'CBCT shows 12.5 mm bone height above IAN and 7.0 mm ridge width. What is the safest maximum fixture size?',
            },
            options: [
              { ar: 'Ø 4.0 × 10.0 mm (هامش 2.5 مم عمودي و 1.5 مم جانبي)', en: 'Ø 4.0 × 10.0 mm (2.5 mm apical, 1.5 mm lateral plate)' },
              { ar: 'Ø 5.5 × 11.5 mm', en: 'Ø 5.5 × 11.5 mm' },
              { ar: 'Ø 4.2 × 12.0 mm', en: 'Ø 4.2 × 12.0 mm' },
            ],
            correctIndex: 0,
            explanation: {
              ar: 'الطول 10.0 مم يترك 2.5 مم أمان فوق العصب (≥ 2.0 مم)، والقطر 4.0 مم يترك 1.5 مم دهليزياً و 1.5 مم لسانياً في عرض 7.0 مم.',
              en: 'A 10.0 mm length preserves 2.5 mm above the IAN (≥ 2.0 mm) and a 4.0 mm diameter preserves 1.5 mm buccal + 1.5 mm lingual bone.',
            },
          },
        ],
        pocketProtocol: {
          rpmRange: 'D1: 600 RPM · D2: 800 RPM · D3/D4: 900–1,000 RPM',
          insertionTorque: '30 – 45 Ncm',
          safetyDistances: [
            { ar: 'من جذر السن المجاور: ≥ 1.5 مم', en: 'Adjacent Tooth Root: ≥ 1.5 mm' },
            { ar: 'بين غرستين متجاورتين: ≥ 3.0 مم', en: 'Inter-Implant Spacing: ≥ 3.0 mm' },
            { ar: 'فوق العصب السنخي السفلي: ≥ 2.0 مم', en: 'Superior to IAN Canal: ≥ 2.0 mm' },
          ],
          irrigationRule: {
            ar: 'تعديل تسلسل التحضير في D4 بتصغير القطر النهائي (Under-sizing 0.5–0.8 mm).',
            en: 'In D4 bone, under-prepare final osteotomy diameter by 0.5–0.8 mm to boost primary stability.',
          },
          drillingSequence: {
            ar: 'قياس العرض (-3 مم) ← قياس الطول (-2 مم) ← تحديد كثافة HU ← اختيار الغرسة وبروتوكول الحفر.',
            en: 'Width (-3 mm) → Height (-2 mm) → HU Density check → Fixture & Protocol selection.',
          },
        },
        source: 'seed',
      },
    ],
  },
  {
    id: 'level-4',
    level_number: 4,
    title: {
      ar: 'البروتوكول الجراحي الأساسي',
      en: 'Basic Surgical Protocol',
    },
    subtitle: {
      ar: 'تصميم الشرائح، الحفر المتسلسل حسب الكثافة، الاستقرار الأولي والخياطة',
      en: 'Flap Design, Density-Specific Drilling, Primary Stability & Suturing',
    },
    description: {
      ar: 'خطوات الجراحة الكاملة من الشق الجراحي حتى الإغلاق الخالي من الشد (Tension-Free Closure).',
      en: 'Complete surgical workflow from crestal incision and osteotomy to tension-free suturing.',
    },
    lessons: [
      {
        id: 'lesson-4-1',
        level_id: 'level-4',
        level_number: 4,
        order_index: 1,
        title: {
          ar: 'الحفر المتسلسل وتحقيق الاستقرار الأولي',
          en: 'Sequential Osteotomy & Primary Stability Protocol',
        },
        summary: {
          ar: 'إدارة الشريحة الجراحية، تعديل الحفر لعظم D1 مقابل D4، وقياس ثبات الغرسة بوحدة Ncm / ISQ.',
          en: 'Flap management, D1 vs. D4 drilling adaptations, and measuring stability via Ncm and RFA (ISQ).',
        },
        durationMinutes: 18,
        videoThumbnailUrl: CLINICAL_ASSETS.postOpImplant,
        chapters: [
          {
            timeSeconds: 0,
            timeLabel: '00:00',
            stepType: 'flap',
            title: { ar: 'الشق القمي والشريحة شبه المخروطية', en: 'Mid-Crestal & Sulcular Flap Design' },
            description: {
              ar: 'شق قمي في وسط اللثة الملتصقة (Keratinized Tissue) لتأمين 2 مم نسيج متقرن دهليزياً ولسانياً.',
              en: 'Mid-crestal incision bisecting keratinized mucosa to preserve ≥ 2 mm buccal/lingual keratinized tissue.',
            },
          },
          {
            timeSeconds: 50,
            timeLabel: '00:50',
            stepType: 'twist',
            title: { ar: 'التدرج في الحفر وضبط العمق', en: 'Sequential Twist Drilling & Verification' },
            description: {
              ar: 'فحص التوازي بالصورة الشعاعية الذروية عند عمق المثقاب 2.0 مم قبل إكمال التوسيع.',
              en: 'Verify mesiodistal and apical alignment on a periapical radiograph with the 2.0 mm paralleling pin.',
            },
          },
          {
            timeSeconds: 105,
            timeLabel: '01:45',
            stepType: 'suture',
            title: { ar: 'تثبيت الغرسة والخياطة دون شد', en: 'Fixture Seating & Tension-Free Suturing' },
            description: {
              ar: 'إنزال الغرسة بعزم 35 Ncm، تركيب برغي التغطية أو دعامة الشفاء، ثم الخياطة بخيط 4-0 PTFE/Monofilament.',
              en: 'Seat fixture at 35 Ncm, place cover screw or healing abutment, and suture with 4-0 monofilament.',
            },
          },
        ],
        hotspotImageUrl: CLINICAL_ASSETS.postOpImplant,
        hotspots: [
          {
            id: 'hs-4-1',
            lesson_id: 'lesson-4-1',
            x_percent: 50,
            y_percent: 34,
            title: { ar: 'العمق التحت-قمي (Subcrestal Placement)', en: 'Crestal / Subcrestal Collar Position' },
            measurement: '0.5–1.0 mm Subcrestal',
            note: {
              ar: 'غرسات التبديل المنصي (Platform-Switched) تُوضع 0.5–1.0 مم تحت الحافة العظمية في اللثة السميكة.',
              en: 'Platform-switched internal hex/conical fixtures are commonly placed 0.5–1.0 mm subcrestally (3–4 mm apical to CEJ).',
            },
            severity: 'safe',
          },
          {
            id: 'hs-4-2',
            lesson_id: 'lesson-4-1',
            x_percent: 50,
            y_percent: 55,
            title: { ar: 'التلاحم الميكانيكي (Primary Stability)', en: 'Mechanical Primary Stability' },
            measurement: '35 Ncm / ISQ ≥ 65',
            note: {
              ar: 'ثبات الغرسة ميكانيكياً لحظة التركيب قبل بدء الاندماج العظمي البيولوجي (Secondary Stability).',
              en: 'Immediate mechanical interlocking prior to biological osseointegration; target 30–45 Ncm and ISQ ≥ 65.',
            },
            severity: 'safe',
          },
        ],
        beforeImageUrl: CLINICAL_ASSETS.preOpRidge,
        afterImageUrl: CLINICAL_ASSETS.postOpImplant,
        beforeLabel: { ar: 'تجهيز السرير الجراحي (Osteotomy)', en: 'Osteotomy Preparation' },
        afterLabel: { ar: 'تركيب الغرسة والدعامة (Seated Implant)', en: 'Seated Implant & Abutment' },
        flashcards: SEED_FLASHCARDS.filter((f) => ['fc-twist-28', 'fc-twist-35', 'fc-bone-tap', 'fc-torque-wrench'].includes(f.id)),
        pearls: [
          {
            ar: 'انخفاض الاستقرار الكلي يحدث عادة في الأسبوع الثاني إلى الرابع بعد الجراحة (Stability Dip) أثناء استبدال العظم القديم بعظم حي جديد.',
            en: 'Expect the physiological stability dip during weeks 2–4 post-op as woven bone replaces initial mechanical bone compression.',
          },
          {
            ar: 'تجنب خيوط الحرير المضفرة (Braided Silk) في جراحة الغرسات لأنها تجذب اللويحة الجرثومية عبر الخاصية الشعرية (Wicking Effect)؛ استخدم خيوط Monofilament أو PTFE.',
            en: 'Avoid braided silk sutures in implant surgery due to bacterial wicking; prefer non-resorbable PTFE or monofilament nylon/polypropylene.',
          },
        ],
        redFlags: [
          {
            ar: 'إجبار غرسة في عظم D1 بعزم يتجاوز 55 Ncm دون استخدام مثقاب التوسيع القشري أو Bone Tap يسبب تموتاً إقفارياً حول العنق وفقدان العظم المبكر.',
            en: 'Forcing a fixture past 55 Ncm in D1 bone without countersinking or tapping causes ischemic pressure necrosis and rapid crestal saucerization.',
          },
        ],
        quizzes: [
          {
            id: 'q-4-1',
            lesson_id: 'lesson-4-1',
            question: {
              ar: 'ما هي القيمة المستهدفة لعزم الإدخال (Insertion Torque) لتحقيق استقرار أولي موثوق؟',
              en: 'What is the target insertion torque range for reliable primary stability?',
            },
            options: [
              { ar: '5 – 10 Ncm', en: '5 – 10 Ncm' },
              { ar: '30 – 45 Ncm', en: '30 – 45 Ncm' },
              { ar: '75 – 90 Ncm', en: '75 – 90 Ncm' },
            ],
            correctIndex: 1,
            explanation: {
              ar: 'النطاق 30–45 Ncm يضمن غياب الحركة الدقيقة (> 150 ميكرون) دون تعريض العظم القشري لنخر الضغط.',
              en: '30–45 Ncm prevents micromotion (> 150 µm) while avoiding excessive cortical compression necrosis.',
            },
          },
        ],
        pocketProtocol: {
          rpmRange: 'Drills 600–1,000 RPM · Fixture 20 RPM',
          insertionTorque: '30 – 45 Ncm (ISQ ≥ 65)',
          safetyDistances: [
            { ar: 'الحافة القمية للغرسة: 0 – 1.0 مم تحت العظم القشري', en: 'Collar Depth: 0–1.0 mm subcrestal' },
            { ar: 'اللثة الملتصقة الدهليزية: ≥ 2.0 مم', en: 'Buccal Keratinized Mucosa: ≥ 2.0 mm' },
          ],
          irrigationRule: {
            ar: 'تبريد غزير مستمر أثناء الحفر، وعزم يدوي مضبوط بالراتشت عند القمة.',
            en: 'Continuous external saline cooling during osteotomy; final hand ratchet seating.',
          },
          drillingSequence: {
            ar: 'Mid-crestal Flap → Pilot 2.0 → PA Check → 2.8 → 3.5 → Tap (if D1) → Seat @ 35 Ncm → Suture.',
            en: 'Mid-crestal Flap → Pilot 2.0 → PA Check → 2.8 → 3.5 → Tap (if D1) → Seat @ 35 Ncm → Suture.',
          },
        },
        source: 'seed',
      },
    ],
  },
  {
    id: 'level-5',
    level_number: 5,
    title: {
      ar: 'الإجراءات الجراحية المتقدمة',
      en: 'Advanced Surgical Procedures',
    },
    subtitle: {
      ar: 'الغرس الفوري، التطعيم العظمي GBR، شق السنخ، ورفع الجيب الفكي',
      en: 'Immediate Implants, GBR Bone Grafting, Ridge Splitting & Sinus Lift',
    },
    description: {
      ar: 'بروتوكولات التعامل مع نقص حجم العظم الأفقي والعمودي في المنطقتين الخلفية والأمامية.',
      en: 'Advanced protocols for horizontal/vertical bone deficiencies, immediate placement, and sinus elevation.',
    },
    lessons: [
      {
        id: 'lesson-5-1',
        level_id: 'level-5',
        level_number: 5,
        order_index: 1,
        title: {
          ar: 'رفع الجيب الفكي (الداخلي والجانبي) وتدبير انثقاب الغشاء',
          en: 'Crestal & Lateral Sinus Floor Elevation Protocols',
        },
        summary: {
          ar: 'اختيار التقنية بناءً على ارتفاع العظم المتبقي (RBH) وحماية غشاء شنايدر والشريان السنخي الخلفي.',
          en: 'Selecting crestal vs. lateral sinus lift by residual bone height (RBH) and managing membrane integrity.',
        },
        durationMinutes: 20,
        videoThumbnailUrl: CLINICAL_ASSETS.sinusLift,
        chapters: [
          {
            timeSeconds: 0,
            timeLabel: '00:00',
            stepType: 'depth',
            title: { ar: 'تقييم ارتفاع العظم المتبقي (RBH)', en: 'Residual Bone Height (RBH) Triage' },
            description: {
              ar: 'أقل من 4 مم: نافذة جانبية (Lateral Window)؛ 5–7 مم: رفع قمي داخلي (Transcrestal/Summers).',
              en: 'RBH < 4 mm requires lateral window elevation; 5–7 mm allows transcrestal osteotome/hydraulic lift.',
            },
          },
          {
            timeSeconds: 55,
            timeLabel: '00:55',
            stepType: 'pilot',
            title: { ar: 'تحرير غشاء شنايدر (Membrane Elevation)', en: 'Schneiderian Membrane Detachment' },
            description: {
              ar: 'استخدام أدوات البيزو (Piezosurgery) لفتح النافذة العظمية ثم تسليك الغشاء بملعقة الجيب على طول العظم.',
              en: 'Outline bony window with piezo tip and elevate membrane cleanly along osseous floor and medial wall.',
            },
          },
          {
            timeSeconds: 110,
            timeLabel: '01:50',
            stepType: 'implant',
            title: { ar: 'وضع الطعم العظمي والغرسة', en: 'Bone Particulate Grafting & Fixture Placement' },
            description: {
              ar: 'تعبئة الطعم العظمي دون ضغط مفرط ثم وضع غشاء الكولاجين على النافذة الجانبية.',
              en: 'Pack xenograft/allograft gently under elevated membrane without compressing vascularity; cover with collagen membrane.',
            },
          },
        ],
        hotspotImageUrl: CLINICAL_ASSETS.sinusLift,
        hotspots: [
          {
            id: 'hs-5-1',
            lesson_id: 'lesson-5-1',
            x_percent: 50,
            y_percent: 29,
            title: { ar: 'غشاء شنايدر المرتفع (Schneiderian Membrane)', en: 'Elevated Schneiderian Membrane' },
            measurement: '0.8–1.5 mm Thick',
            note: {
              ar: 'يجب أن يتحرك الغشاء تنفسياً مع الشهيق والزفير؛ اختبر سلامته عبر مناورة فالسالفا البسيطة قبل وضع الطعم.',
              en: 'Intact membrane rises and falls gently with patient respiration; inspect continuously for micro-tears.',
            },
            severity: 'critical',
          },
          {
            id: 'hs-5-2',
            lesson_id: 'lesson-5-1',
            x_percent: 50,
            y_percent: 45,
            title: { ar: 'منطقة الطعم العظمي تحت الغشاء (Subantral Graft)', en: 'Subantral Particulate Bone Graft' },
            measurement: 'Gain 4–8 mm',
            note: {
              ar: 'الالتصاق بالجدار الأنسي للجيب (Medial Sinus Wall) هو مصدر التروية والأرومات العظمية الأساسي لنجاح الطعم.',
              en: 'Always elevate onto the medial sinus wall—its osseous blood supply drives new bone maturation.',
            },
            severity: 'safe',
          },
          {
            id: 'hs-5-3',
            lesson_id: 'lesson-5-1',
            x_percent: 50,
            y_percent: 62,
            title: { ar: 'ارتكاز الغرسة في العظم القشري المتبقي', en: 'Primary Fixation in Residual Crest' },
            measurement: 'RBH ≥ 4–5 mm',
            note: {
              ar: 'عند وضع الغرسة بنفس الجلسة، يعتمد الثبات الأولي كلياً على الـ 4–5 مم من العظم القشري المتبقي.',
              en: 'Simultaneous implant placement depends strictly on achieving ≥ 25 Ncm stability in the residual 4–5 mm crest.',
            },
            severity: 'caution',
          },
        ],
        beforeImageUrl: CLINICAL_ASSETS.preOpRidge,
        afterImageUrl: CLINICAL_ASSETS.sinusLift,
        beforeLabel: { ar: 'قبل الرفع: ارتفاع عظم غير كافٍ', en: 'Pre-Op Pneumatized Sinus' },
        afterLabel: { ar: 'بعد رفع الجيب الفكي والتطعيم', en: 'Post-Op Sinus Elevation & Graft' },
        flashcards: SEED_FLASHCARDS.filter((f) => ['fc-sinus-membrane', 'fc-misch-bone', 'fc-twist-28'].includes(f.id)),
        pearls: [
          {
            ar: 'في الغرس الفوري (Immediate Implant)، ضع الغرسة حنكياً (Palatal Engagement) مع ترك فجوة قفز دهليزية (Jumping Gap ≥ 2 mm) تُملأ بطعم عظمي بطيء الامتصاص.',
            en: 'For immediate anterior implants, engage the palatal wall and graft any buccal jumping gap ≥ 2 mm with slow-resorbing xenograft.',
          },
          {
            ar: 'العظم المتبقي ≤ 3 مم في الجيب الفكي يتطلب عادة مرحلتين: رفع جيب جانبي أولاً، ثم وضع الغرسة بعد 6 أشهر.',
            en: 'When RBH ≤ 3 mm and primary stability cannot be reached, perform a staged lateral sinus lift and place the implant at 6 months.',
          },
        ],
        redFlags: [
          {
            ar: 'تجاهل انثقاب غشاء شنايدر (> 5 مم) ووضع حبيبات الطعم العظمي داخله يؤدي إلى تسربها في تجويف الجيب وحدوث التهاب جيب فكي مزمن (Sinusitis) وفشل كامل للطعم.',
            en: 'Packing particulate graft through an unrepaired Schneiderian perforation (> 5 mm) seeds particles into the sinus cavity, causing acute/chronic maxillary sinusitis.',
          },
        ],
        quizzes: [
          {
            id: 'q-5-1',
            lesson_id: 'lesson-5-1',
            question: {
              ar: 'في مريض لديه ارتفاع عظم متبقٍ (RBH) يبلغ 3.0 مم تحت الجيب الفكي، ما هو الخيار الجراحي الأكثر أماناً؟',
              en: 'A patient has 3.0 mm of residual bone height (RBH) beneath the maxillary sinus. What is the safest surgical plan?',
            },
            options: [
              { ar: 'رفع جيب جانبي (Lateral Window Sinus Lift) على مرحلتين', en: 'Staged Lateral Window Sinus Lift (graft first, implant at 6 months)' },
              { ar: 'حفر قمي مباشر بمثقاب 4.2 مم وغرس 11.5 مم', en: 'Direct crestal drilling with 4.2 mm drill and 11.5 mm implant' },
              { ar: 'وضع غرسة فورية بدون تطعيم عظمي', en: 'Immediate placement without bone augmentation' },
            ],
            correctIndex: 0,
            explanation: {
              ar: 'ارتفاع 3.0 مم غير كافٍ غالباً لتأمين الثبات الأولي أو الرفع القمي الآمن؛ النافذة الجانبية تمنح رؤية مباشرة وزيادة عظمية 6–10 مم.',
              en: '3.0 mm RBH rarely achieves predictable primary stability or safe transcrestal elevation; a staged lateral window yields 6–10 mm gain safely.',
            },
          },
        ],
        pocketProtocol: {
          rpmRange: 'Piezosurgery Bone Mode · Osteotome Manual · Implant 20 RPM',
          insertionTorque: '≥ 25 Ncm (Simultaneous) or Staged (6 mo)',
          safetyDistances: [
            { ar: 'RBH ≥ 5 مم: رفع داخلي قمي (Crestal Lift)', en: 'RBH ≥ 5 mm: Transcrestal Sinus Elevation' },
            { ar: 'RBH < 4 مم: رفع جانبي (Lateral Window)', en: 'RBH < 4 mm: Lateral Window Augmentation' },
          ],
          irrigationRule: {
            ar: 'تبريد مستمر أثناء فتح النافذة العظمية، وحظر استخدام المثاقب الحادة بعد الوصول لقاع الجيب.',
            en: 'Irrigate piezo tips continuously; switch to blunt sinus curettes once the membrane blue-line appears.',
          },
          drillingSequence: {
            ar: 'CBCT Septa/PSAA Check → Lateral Window → Membrane Release → Collagen Patch (if micro-tear) → Graft → Membrane.',
            en: 'CBCT Septa/PSAA Check → Lateral Window → Membrane Release → Collagen Patch (if micro-tear) → Graft → Membrane.',
          },
        },
        source: 'seed',
      },
    ],
  },
  {
    id: 'level-6',
    level_number: 6,
    title: {
      ar: 'التركيبات والمتابعة السريرية',
      en: 'Prosthetics & Long-Term Maintenance',
    },
    subtitle: {
      ar: 'الكشف، دعامات الشفاء، الطبعات المفتوحة والمغلقة، المسح الرقمي والمتابعة',
      en: 'Uncovering, Healing Abutments, Impressions, Scanbodies & Maintenance',
    },
    description: {
      ar: 'تحويل الغرسة المندمجة عظمياً إلى تعويض سني وظيفي وجمالي مستدام مع بروتوكول الصيانة الدورية.',
      en: 'Restorative phase from Stage-2 uncovering and emergence profile shaping to screw-retained crown delivery.',
    },
    lessons: [
      {
        id: 'lesson-6-1',
        level_id: 'level-6',
        level_number: 6,
        order_index: 1,
        title: {
          ar: 'الطبعات التعويضية، المسح الضوئي (Scanbody)، وتسليم التاج',
          en: 'Impressions, Intraoral Scanbodies & Occlusal Delivery',
        },
        summary: {
          ar: 'متى نختار الطبع المفتوح مقابل المغلق، عزم شد برغي التاج (30–35 Ncm)، وتصميم الإطباق الواقي.',
          en: 'Open vs. closed tray impressions, digital scanbody verification, prosthetic torque, and implant-protected occlusion.',
        },
        durationMinutes: 15,
        videoThumbnailUrl: CLINICAL_ASSETS.postOpImplant,
        chapters: [
          {
            timeSeconds: 0,
            timeLabel: '00:00',
            stepType: 'flap',
            title: { ar: 'الكشف وتشكيل البروفيل اللثوي', en: 'Stage-2 Uncovering & Emergence Profile' },
            description: {
              ar: 'استبدال برغي التغطية بدعامة شفاء متناسبة مع قطر السن المفقود لمدة 2–3 أسابيع.',
              en: 'Place a tissue-level healing abutment for 2–3 weeks to mature the peri-implant mucosal cuff.',
            },
          },
          {
            timeSeconds: 45,
            timeLabel: '00:45',
            stepType: 'depth',
            title: { ar: 'أخذ الطبعة أو المسح الرقمي (Scanbody)', en: 'Open-Tray Impression / Digital Scanbody' },
            description: {
              ar: 'التحقق بصورة شعاعية ذروية من انطباق عمود الطبعة أو Scanbody بالكامل دون فجوة.',
              en: 'Always capture a PA radiograph verifying complete seating of the impression coping or scanbody.',
            },
          },
          {
            timeSeconds: 95,
            timeLabel: '01:35',
            stepType: 'implant',
            title: { ar: 'الشد النهائي وضبط الإطباق', en: 'Final Torque & Implant-Protected Occlusion' },
            description: {
              ar: 'شد برغي التعويض بعزم المصنّع (عادة 30–35 Ncm) مع إزالة التماسات الجانبية الحادة.',
              en: 'Torque prosthetic screw twice (10 min apart) to 30–35 Ncm; verify light centric contact and no lateral interferences.',
            },
          },
        ],
        hotspotImageUrl: CLINICAL_ASSETS.postOpImplant,
        hotspots: [
          {
            id: 'hs-6-1',
            lesson_id: 'lesson-6-1',
            x_percent: 50,
            y_percent: 25,
            title: { ar: 'التاج المثبت بالبرغي (Screw-Retained Crown)', en: 'Screw-Retained Ceramic Crown' },
            measurement: 'Zero Residual Cement',
            note: {
              ar: 'يفضّل التثبيت بالبرغي كلما سمح المحور بذلك لأنه يلغي خطر التهاب ما حول الغرسة الناتج عن بقايا الإسمنت.',
              en: 'Screw-retained restorations eliminate submucosal cement extrusion—a leading iatrogenic cause of peri-implantitis.',
            },
            severity: 'safe',
          },
          {
            id: 'hs-6-2',
            lesson_id: 'lesson-6-1',
            x_percent: 50,
            y_percent: 38,
            title: { ar: 'الختم الحيوي للنسج الرخوة (Mucosal Seal)', en: 'Peri-Implant Soft Tissue Cuff' },
            measurement: '3.0 mm Biologic Width',
            note: {
              ar: 'يتم فحص السبر اللثوي بلطف (< 0.25 N) وباستخدام مسبار بلاستيكي أو تيتانيوم كل 6 أشهر.',
              en: 'Probe gently (< 0.25 N) at baseline and every 6 months; absence of bleeding on probing confirms mucosal health.',
            },
            severity: 'caution',
          },
        ],
        beforeImageUrl: CLINICAL_ASSETS.preOpRidge,
        afterImageUrl: CLINICAL_ASSETS.postOpImplant,
        beforeLabel: { ar: 'مرحلة الشفاء قبل التركيب', en: 'Healed Site Prior to Restoration' },
        afterLabel: { ar: 'التاج النهائي المثبت بالبرغي', en: 'Definitive Screw-Retained Crown' },
        flashcards: SEED_FLASHCARDS.filter((f) => ['fc-torque-wrench', 'fc-depth-gauge'].includes(f.id)),
        pearls: [
          {
            ar: 'عند وجود أكثر من غرستين أو تباين في المحاور > 15°، استخدم دائماً الطبع المفتوح (Open-Tray Splinted Impression) لدقة أعلى.',
            en: 'For multiple implants or angulation divergence > 15°, always use a splinted open-tray impression for passive framework fit.',
          },
          {
            ar: 'أعد شد برغي الدعامة بعد 10 دقائق من الشد الأول لتعويض ظاهرة ارتخاء البرغي الأولي (Settling Effect).',
            en: 'Re-torque the definitive abutment screw after 10 minutes to compensate for preload loss from the settling effect.',
          },
        ],
        redFlags: [
          {
            ar: 'ترك بقايا إسمنت تحت اللثة في التيجان الملصوقة يسبب التهاباً صامتاً وارتشافاً عظمياً متسارعاً (Cement-Induced Peri-Implantitis).',
            en: 'Undetected subgingival luting cement triggers rapid suppurative peri-implantitis and vertical crater bone loss.',
          },
        ],
        quizzes: [
          {
            id: 'q-6-1',
            lesson_id: 'lesson-6-1',
            question: {
              ar: 'لماذا يُفضل التاج المثبت بالبرغي (Screw-Retained) على التاج الملصوق بالإسمنت عندما يكون المحور مناسباً؟',
              en: 'Why is a screw-retained crown preferred over a cement-retained crown when implant angulation permits?',
            },
            options: [
              { ar: 'لتفادي بقايا الإسمنت تحت اللثة وسهولة الفك والصيانة', en: 'Eliminates subgingival cement risk & ensures retrievability' },
              { ar: 'لأنه لا يحتاج إلى مفتاح عزم', en: 'Because it requires no torque wrench' },
              { ar: 'لأنه يقلل مدة الاندماج العظمي إلى أسبوعين', en: 'Because it shortens osseointegration to 2 weeks' },
            ],
            correctIndex: 0,
            explanation: {
              ar: 'غياب الإسمنت يحمي الأنسجة حول الغرسة، كما تتيح قناة البرغي فحص الغرسة أو إصلاح الخزف بسهولة مستقبلاً.',
              en: 'Eliminating cement prevents cement-induced peri-implantitis and provides effortless retrievability for hygiene or repair.',
            },
          },
        ],
        pocketProtocol: {
          rpmRange: 'Hand Torque Wrench Only (No High-Speed Motor)',
          insertionTorque: '30 – 35 Ncm (Prosthetic Screw)',
          safetyDistances: [
            { ar: 'العرض الحيوي للنسج الرخوة: 3.0 – 4.0 مم', en: 'Peri-Implant Biologic Width: 3.0–4.0 mm' },
            { ar: 'تأمين فجوة 12 ميكرون في الإطباق الخفيف مقارنة بالأسنان الطبيعية', en: 'Shimstock pulls through on light bite; holds on heavy clench' },
          ],
          irrigationRule: {
            ar: 'تعقيم القناة الداخلية بـ Chlorhexidine 0.12% وتغطية رأس البرغي بـ PTFE (تيفلون) قبل الكمبوزيت.',
            en: 'Irrigate screw channel with 0.12% CHX and seal screw head with sterile PTFE tape before composite closure.',
          },
          drillingSequence: {
            ar: 'Uncover → Healing Abutment (2–3 wk) → PA-Verified Scanbody → Try-in → 35 Ncm × 2 → Occlusion Check.',
            en: 'Uncover → Healing Abutment (2–3 wk) → PA-Verified Scanbody → Try-in → 35 Ncm × 2 → Occlusion Check.',
          },
        },
        source: 'seed',
      },
    ],
  },
];

export const SEED_CASES: ClinicalCase[] = [
  {
    id: 'case-1-mandible-46',
    title: {
      ar: 'الحالة 1: فقدان الضرس السفلي الأول (#46) قرب القناة العصبية',
      en: 'Case 1: Missing Mandibular First Molar (#46) Near IAN Canal',
    },
    patientProfile: {
      ar: 'ذكر، 48 سنة · غير مدخن · صحة عامة جيدة (ASA I)',
      en: 'Male, 48 yrs · Non-smoker · Healthy (ASA I)',
    },
    medicalHistory: {
      ar: 'لا توجد أمراض جهازية، HbA1c طبيعي (5.4%)، خُلع السن #46 منذ 14 شهراً بسبب كسر عمودي.',
      en: 'No systemic contraindications, HbA1c 5.4%, tooth #46 extracted 14 months ago due to vertical root fracture.',
    },
    chiefComplaint: {
      ar: 'استعاضة الضرس المفقود #46 لاستعادة كفاءة المضغ دون تحضير الأسنان المجاورة.',
      en: 'Replace missing #46 to restore masticatory function without preparing adjacent teeth.',
    },
    cbctImageUrl: CLINICAL_ASSETS.cbctMandible,
    siteTooth: '#46 (FDI)',
    boneHeightMm: 12.2,
    boneWidthMm: 7.4,
    boneDensity: 'D2',
    vitalStructure: {
      ar: 'سقف قناة العصب السنخي السفلي (IAN) على بعد 12.2 مم من الحافة العظمية',
      en: 'IAN canal roof located 12.2 mm below alveolar crest',
    },
    step1Eligibility: {
      prompt: {
        ar: 'الخطوة 1: تقييم الأهلية الجراحية والمخاطر الطبية للمريض',
        en: 'Step 1: Patient Eligibility & Systemic Risk Assessment',
      },
      options: [
        {
          id: 'c1-s1-a',
          label: {
            ar: 'مؤهل بالكامل للزراعة القياسية (ASA I · عظم D2 كافٍ مع هامش 2 مم فوق IAN)',
            en: 'Eligible for Standard Placement (ASA I · Adequate D2 bone with 2mm IAN margin)',
          },
          isCorrect: true,
          feedback: {
            ar: 'تقييم دقيق: المريض سليم جراحياً، والارتفاع 12.2 مم والعرض 7.4 مم يسمحان بغرسة قياسية مع الحفاظ على جميع هوامش الأمان.',
            en: 'Correct assessment: ASA I status with 12.2 mm height and 7.4 mm width safely supports a standard molar fixture.',
          },
          alertType: 'success',
        },
        {
          id: 'c1-s1-b',
          label: {
            ar: 'رفض الزراعة لوجود خطورة قطعية على العصب السنخي السفلي',
            en: 'Contraindicated due to insufficient vertical bone height above IAN',
          },
          isCorrect: false,
          feedback: {
            ar: 'غير صحيح: الارتفاع 12.2 مم كافٍ تماماً لوضع غرسة بطول 10 مم مع ترك هامش أمان 2.2 مم فوق القناة.',
            en: 'Incorrect: 12.2 mm height provides ample space for a 10.0 mm implant while preserving 2.2 mm clearance.',
          },
          alertType: 'warning',
        },
        {
          id: 'c1-s1-c',
          label: {
            ar: 'يلزم إجراء تطعيم عظمي عمودي قبل أي تدخل جراحي',
            en: 'Mandatory vertical block bone graft required prior to implant placement',
          },
          isCorrect: false,
          feedback: {
            ar: 'تدخل غير مبرر: العظم بعرض 7.4 مم وارتفاع 12.2 مم لا يحتاج تطعيماً عظمياً إضافياً.',
            en: 'Overtreatment: 7.4 mm width and 12.2 mm height accommodate standard fixture placement without vertical grafting.',
          },
          alertType: 'warning',
        },
      ],
    },
    step2Dimensions: {
      prompt: {
        ar: 'الخطوة 2: اختيار القطر والطول الأمثل للغرسة بناءً على قياسات CBCT',
        en: 'Step 2: Select Optimal Implant Diameter & Length from CBCT Measurements',
      },
      options: [
        {
          id: 'c1-s2-a',
          label: { ar: 'Ø 4.5 × 10.0 mm (هامش 2.2 مم فوق IAN و 1.45 مم دهليزي/لساني)', en: 'Ø 4.5 × 10.0 mm (2.2 mm above IAN · 1.45 mm plates)' },
          isCorrect: true,
          feedback: {
            ar: 'اختيار سريري ممتاز: القطر 4.5 مم يتحمل قوى المضغ في منطقة الأرحاء والطول 10 مم يترك 2.2 مم أمان فوق العصب.',
            en: 'Optimal selection: 4.5 mm platform withstands posterior molar occlusal forces while 10.0 mm length preserves 2.2 mm above the IAN.',
          },
          alertType: 'success',
        },
        {
          id: 'c1-s2-b',
          label: { ar: 'Ø 4.5 × 11.5 mm (أقرب إلى القناة بـ 0.7 مم)', en: 'Ø 4.5 × 11.5 mm (Leaves only 0.7 mm above IAN)' },
          isCorrect: false,
          feedback: {
            ar: 'تحذير أحمر! الطول 11.5 مم يترك 0.7 مم فقط فوق قناة العصب السنخي السفلي مما يعرض المريض لخطر خدر دائم (IAN Paresthesia) عند احتساب رأس المثقاب.',
            en: 'RED ALERT: 11.5 mm leaves only 0.7 mm above the IAN roof—breaching the 2.0 mm safety zone and risking permanent IAN paresthesia!',
          },
          alertType: 'danger',
        },
        {
          id: 'c1-s2-c',
          label: { ar: 'Ø 6.0 × 10.0 mm (يترك 0.7 مم من القشرة الجانبية)', en: 'Ø 6.0 × 10.0 mm (Leaves 0.7 mm lateral plates)' },
          isCorrect: false,
          feedback: {
            ar: 'تحذير أحمر! قطر 6.0 مم في عرض 7.4 مم يترك أقل من 0.7 مم من العظم الدهليزي واللساني ويسبب امتصاصاً قشرياً حتمياً.',
            en: 'RED ALERT: A 6.0 mm fixture in a 7.4 mm ridge leaves only 0.7 mm buccal/lingual bone, causing cortical avascular necrosis.',
          },
          alertType: 'danger',
        },
      ],
    },
    step3Protocol: {
      prompt: {
        ar: 'الخطوة 3: تحديد بروتوكول الحفر والعزم لعظم D2',
        en: 'Step 3: Drilling Protocol & Torque Modification for D2 Bone',
      },
      options: [
        {
          id: 'c1-s3-a',
          label: {
            ar: 'حفر متسلسل كامل عند 800 RPM + مثقاب قشري (Countersink) خفيف + عزم إدخال 35–40 Ncm',
            en: 'Full sequential drilling at 800 RPM + light cortical countersink + 35–40 Ncm seating torque',
          },
          isCorrect: true,
          feedback: {
            ar: 'بروتوكول مثالي لعظم D2: القشرة السميكة تحتاج تخفيف الضغط بـ Countersink مع إبقاء العزم ضمن 35–40 Ncm.',
            en: 'Protocol mastered: Light countersinking relieves dense D2 crestal stress while maintaining optimal 35–40 Ncm stability.',
          },
          alertType: 'success',
        },
        {
          id: 'c1-s3-b',
          label: {
            ar: 'تقليل الحفر (Under-preparation) بمقدار 1.2 مم وإدخال الغرسة بعزم 65 Ncm',
            en: 'Aggressive 1.2 mm under-preparation and force insertion up to 65 Ncm',
          },
          isCorrect: false,
          feedback: {
            ar: 'خطر سريري: عزم 65 Ncm في عظم D2 يسبب نخر ضغط قشري وفقدان العظم العنقي المبكر.',
            en: 'Clinical error: 65 Ncm torque in D2 bone induces ischemic pressure necrosis around the implant neck.',
          },
          alertType: 'danger',
        },
      ],
    },
    masteryPoints: 150,
    source: 'seed',
  },
  {
    id: 'case-2-maxilla-16',
    title: {
      ar: 'الحالة 2: الضرس العلوي الأول (#16) مع تقهقر الجيب الفكي وعظم D4',
      en: 'Case 2: Maxillary First Molar (#16) with Pneumatized Sinus & D4 Bone',
    },
    patientProfile: {
      ar: 'أنثى، 56 سنة · سكري من النوع الثاني مسيطر عليه (HbA1c = 6.6%) · غير مدخنة',
      en: 'Female, 56 yrs · Controlled Type 2 DM (HbA1c 6.6%) · Non-smoker',
    },
    medicalHistory: {
      ar: 'تلتزم بعلاج الميتفورمين، HbA1c = 6.6%، دون تاريخ لتعرض إشعاعي أو بايفوسفونيت.',
      en: 'Managed on Metformin, HbA1c 6.6%, no bisphosphonate or head/neck radiation history.',
    },
    chiefComplaint: {
      ar: 'طلب زراعة ثابتة في منطقة الضرس العلوي الأيمن #16.',
      en: 'Fixed implant restoration for missing upper right first molar #16.',
    },
    cbctImageUrl: CLINICAL_ASSETS.sinusLift,
    siteTooth: '#16 (FDI)',
    boneHeightMm: 6.2,
    boneWidthMm: 7.8,
    boneDensity: 'D4',
    vitalStructure: {
      ar: 'قاع الجيب الفكي على ارتفاع 6.2 مم (غشاء سليم بدون حواجز)',
      en: 'Maxillary sinus floor at 6.2 mm RBH (healthy intact membrane)',
    },
    step1Eligibility: {
      prompt: {
        ar: 'الخطوة 1: تقييم الأهلية الجراحية لمريضة السكري (HbA1c 6.6%)',
        en: 'Step 1: Systemic Eligibility for Controlled Diabetic Patient (HbA1c 6.6%)',
      },
      options: [
        {
          id: 'c2-s1-a',
          label: {
            ar: 'مؤهلة للجراحة لأن HbA1c < 7.0% مع تغطية مضاد حيوي وقائي ومضمضة CHX 0.12%',
            en: 'Eligible (HbA1c < 7.0% threshold) with standard antibiotic prophylaxis & CHX 0.12%',
          },
          isCorrect: true,
          feedback: {
            ar: 'تقييم صحيح: نسبة HbA1c دون 7.0% تضمن التئاماً وعائياً وعظمياً مقارباً للأصحاء.',
            en: 'Correct: Controlled diabetes (HbA1c < 7.0%) shows osseointegration survival rates comparable to normoglycemic patients.',
          },
          alertType: 'success',
        },
        {
          id: 'c2-s1-b',
          label: {
            ar: 'ممنوعة قطعياً من زراعة الأسنان بسبب تشخيص السكري',
            en: 'Absolute contraindication due to Type 2 Diabetes diagnosis',
          },
          isCorrect: false,
          feedback: {
            ar: 'غير دقيق: السكري غير المسيطر عليه (HbA1c > 8.0%) هو المانع النسبي، أما 6.6% فيسمح بالزراعة بأمان.',
            en: 'Incorrect: Uncontrolled diabetes (HbA1c > 8.0%) elevates failure risk; 6.6% is well-controlled.',
          },
          alertType: 'warning',
        },
      ],
    },
    step2Dimensions: {
      prompt: {
        ar: 'الخطوة 2: اختيار الخطة المناسبة لارتفاع عظم متبقٍ 6.2 مم تحت الجيب الفكي',
        en: 'Step 2: Select Fixture Length & Sinus Elevation Plan for 6.2 mm RBH',
      },
      options: [
        {
          id: 'c2-s2-a',
          label: {
            ar: 'رفع جيب فكي داخلي قمي (Crestal Lift 2–3 mm) + غرسة Ø 4.3 × 8.5 mm',
            en: 'Transcrestal Sinus Lift (+2–3 mm) + Ø 4.3 × 8.5 mm Implant',
          },
          isCorrect: true,
          feedback: {
            ar: 'خطة دقيقة: ارتفاع 6.2 مم مثالي للرفع الداخلي القمي بمقدار 2–3 مم لتثبيت غرسة 8.5 مم بأمان.',
            en: 'Optimal choice: 6.2 mm RBH reliably supports a transcrestal elevation of 2–3 mm for an 8.5 mm fixture.',
          },
          alertType: 'success',
        },
        {
          id: 'c2-s2-b',
          label: {
            ar: 'غرسة Ø 4.3 × 11.5 mm بدون رفع الجيب الفكي',
            en: 'Ø 4.3 × 11.5 mm Implant without sinus elevation',
          },
          isCorrect: false,
          feedback: {
            ar: 'تحذير أحمر! اختراق قاع الجيب الفكي بمقدار 5.3 مم دون رفع الغشاء سيمزق غشاء شنايدر ويدخل الغرسة في الجيب الفكي.',
            en: 'RED ALERT: Drilling 11.5 mm into 6.2 mm bone without membrane elevation will perforate the Schneiderian membrane by > 5 mm!',
          },
          alertType: 'danger',
        },
      ],
    },
    step3Protocol: {
      prompt: {
        ar: 'الخطوة 3: تعديل بروتوكول الحفر في عظم D4 الإسفنجي الرخو',
        en: 'Step 3: Osteotomy Adaptation for Soft D4 Posterior Maxillary Bone',
      },
      options: [
        {
          id: 'c2-s3-a',
          label: {
            ar: 'تصغير القطر النهائي (Under-sizing) مع تكثيف العظم (Osseodensification/Osteotome) لتحقيق 30 Ncm',
            en: 'Under-size final drill + osseodensification/osteotome compaction targeting ≥ 30 Ncm',
          },
          isCorrect: true,
          feedback: {
            ar: 'تصرف احترافي: تكثيف جدران السرير العظمي في D4 يرفع كثافة الاتصال العظمي BIC ويعزز الثبات الأولي.',
            en: 'Excellent clinical adaptation: Densifying trabecular walls in D4 bone preserves bone volume and boosts primary stability.',
          },
          alertType: 'success',
        },
        {
          id: 'c2-s3-b',
          label: {
            ar: 'استخدام مثقاب القشرة (Countersink) وصانع اللولب (Bone Tap)',
            en: 'Use cortical countersink and full-depth bone tap',
          },
          isCorrect: false,
          feedback: {
            ar: 'تحذير أحمر! استخدام Countersink و Bone Tap في عظم D4 الرخو يدمر الدعم القشري ويؤدي إلى "غرسة دوارة" (Spinner Implant).',
            en: 'RED ALERT: Countersinking and tapping D4 bone eliminates sparse cortical engagement and causes a spinning implant!',
          },
          alertType: 'danger',
        },
      ],
    },
    masteryPoints: 180,
    source: 'seed',
  },
];

export const SEED_CHECKLISTS: SurgicalChecklist[] = [
  {
    id: 'chk-preop',
    phase: 'preop',
    order_index: 1,
    title: { ar: 'قائمة ما قبل الجراحة (Pre-Op Checklist)', en: 'Pre-Operative Preparation Checklist' },
    subtitle: { ar: 'التقييم الجهازي، CBCT، والتعقيم المسبق', en: 'Systemic Screening, CBCT Verification & Asepsis' },
    items: [
      {
        id: 'pre-1',
        text: {
          ar: 'مراجعة التاريخ الطبي: HbA1c < 7.0%، ضغط الدم، مميعات الدم، وتاريخ البايفوسفونيت',
          en: 'Verify medical clearance: HbA1c < 7.0%, BP, anticoagulants, bisphosphonate screening',
        },
        criticalSpec: 'ASA I–II',
      },
      {
        id: 'pre-2',
        text: {
          ar: 'مراجعة قياسات CBCT: الارتفاع (≥ 2 مم فوق IAN)، العرض (≥ قطر الغرسة + 3 مم)، وكثافة D1–D4',
          en: 'Confirm CBCT measurements: Height (≥ 2mm above IAN), Width (Ø + 3mm), Misch D1–D4 density',
        },
        criticalSpec: '2.0 / 1.5 / 3.0 mm',
      },
      {
        id: 'pre-3',
        text: {
          ar: 'توقيع الموافقة المستنيرة الجراحية ومطابقة أبعاد الغرسات الاحتياطية في العيادة',
          en: 'Obtain signed surgical consent and verify backup implant sizes & cover screws are sterile',
        },
      },
      {
        id: 'pre-4',
        text: {
          ar: 'مضمضة ما قبل الجراحة بمحلول Chlorhexidine 0.12% لمدة 60 ثانية وتجهيز المحلول الملحي المبرد',
          en: 'Pre-op 60s Chlorhexidine 0.12% oral rinse and chilled sterile 0.9% saline bags',
        },
        criticalSpec: 'CHX 0.12%',
      },
    ],
  },
  {
    id: 'chk-intraop',
    phase: 'intraop',
    order_index: 2,
    title: { ar: 'قائمة أثناء الجراحة والحفر (Intra-Op Checklist)', en: 'Intra-Operative Drilling & Placement' },
    subtitle: { ar: 'إعدادات الجهاز، التحقق الشعاعي، والثبات الأولي', en: 'Physiodispenser Calibration, PA Check & Torque' },
    items: [
      {
        id: 'intra-1',
        text: {
          ar: 'التحقق من ضبط قبضة 20:1 على الفيزيودسبنسر وتدفق التبريد الغزير قبل ملامسة العظم',
          en: 'Verify 20:1 contra-angle setting on physiodispenser and active external saline irrigation',
        },
        criticalSpec: '20:1 · < 47°C',
      },
      {
        id: 'intra-2',
        text: {
          ar: 'فحص التوازي والعمق بعد المثقاب الاسترشادي 2.0 مم عبر دبوس التوازي وصورة ذروية',
          en: 'Verify axis and depth after 2.0 mm pilot drill with paralleling pin + PA radiograph',
        },
        criticalSpec: 'Ø 2.0 mm Check',
      },
      {
        id: 'intra-3',
        text: {
          ar: 'فحص الجدران العظمية الأربعة بالمسبر (Depth Gauge) للتأكد من عدم انثقاب الصفيحة الدهليزية أو اللسانية',
          en: 'Sound all 4 osteotomy walls with depth gauge to rule out buccal/lingual fenestration',
        },
      },
      {
        id: 'intra-4',
        text: {
          ar: 'قياس عزم الإدخال النهائي بمفتاح العزم المعاير (الهدف 30–45 Ncm، لا تتجاوز 50 Ncm)',
          en: 'Record final insertion torque with calibrated ratchet (target 30–45 Ncm, max 50 Ncm)',
        },
        criticalSpec: '30–45 Ncm',
      },
      {
        id: 'intra-5',
        text: {
          ar: 'إغلاق اللثة بخياطة خالية من الشد (Tension-Free) بخيط 4-0 PTFE أو Monofilament',
          en: 'Achieve tension-free soft tissue closure using 4-0 PTFE or monofilament sutures',
        },
      },
    ],
  },
  {
    id: 'chk-postop',
    phase: 'postop',
    order_index: 3,
    title: { ar: 'قائمة ما بعد الجراحة والتسليم التعويضي (Post-Op & Prosthetics)', en: 'Post-Op & Prosthetic Delivery Checklist' },
    subtitle: { ar: 'التعليمات الدوائية، الاندماج العظمي، وعزم شد البرغي', en: 'Post-Op Protocol, Osseointegration & Prosthetic Torque' },
    items: [
      {
        id: 'post-1',
        text: {
          ar: 'إجراء صورة ذروية نهائية (Baseline PA) لتوثيق عمق الغرسة ومستوى العظم القشري',
          en: 'Capture baseline post-op PA radiograph confirming crestal bone level and vital clearance',
        },
      },
      {
        id: 'post-2',
        text: {
          ar: 'وصف المسكنات والمضاد الحيوي (عند اللزوم) وتجنب العض المباشر أو استخدام المصاصة لمدة أسبوع',
          en: 'Prescribe analgesics/antibiotics as indicated; soft diet and avoid trauma over surgical site',
        },
      },
      {
        id: 'post-3',
        text: {
          ar: 'عند الكشف (8–12 أسبوعاً في السفلي / 12–16 في العلوي): تحقق من ثبات الغرسة وتركيب دعامة الشفاء',
          en: 'At uncovering (8–12 wks mandible / 12–16 wks maxilla): confirm stability & place healing abutment',
        },
        criticalSpec: 'ISQ ≥ 65',
      },
      {
        id: 'post-4',
        text: {
          ar: 'تأكيد انطباق Scanbody أو عمود الطبعة بصورة ذروية قبل الصب أو التصميم الرقمي',
          en: 'Radiographically verify complete Scanbody / impression coping seating prior to scanning',
        },
      },
      {
        id: 'post-5',
        text: {
          ar: 'شد برغي التاج النهائي مرتين بفاصل 10 دقائق حسب عزم المصنّع وفحص الإطباق الواقي',
          en: 'Torque definitive crown screw twice (10 min interval) to manufacturer spec & adjust occlusion',
        },
        criticalSpec: '30–35 Ncm × 2',
      },
    ],
  },
];

export const EMERGENCY_SCENARIOS: EmergencyScenario[] = [
  {
    id: 'emg-spinner',
    title: {
      ar: 'ماذا لو... دارت الغرسة بلا ثبات أولي (Spinner Implant)؟',
      en: 'What If... Lack of Primary Stability (Spinner Implant)?',
    },
    trigger: {
      ar: 'الغرسة تدور بحرية بعزم أقل من 10–15 Ncm في السرير العظمي.',
      en: 'Fixture spins freely inside the osteotomy with insertion torque < 10–15 Ncm.',
    },
    immediateActions: [
      {
        ar: '1. أزل الغرسة فوراً وتحقق من عدم انثقاب الصفيحة الدهليزية أو اللسانية.',
        en: '1. Remove fixture immediately and sound all 4 walls for cortical fenestration.',
      },
      {
        ar: '2. إذا كان العرض العظمي يسمح (≥ 1.5 مم متبقٍ)، ضع غرسة أوسع قطراً (+0.5 مم) أو أطول قليلاً للاستناد على العظم القمي.',
        en: '2. If adequate plate width remains (≥ 1.5 mm), place a wider (+0.5 mm) or slightly longer rescue fixture.',
      },
      {
        ar: '3. في غياب الثبات مع القطر الأوسع: قم بتطعيم السرير العظمي (GBR) وأغلق اللثة، وأجل الغرس لمدة 4 أشهر.',
        en: '3. If still unstable, abort placement, graft the osteotomy site, achieve primary closure, and re-enter at 4 months.',
      },
    ],
    redFlagWarning: {
      ar: 'لا تترك غرسة متحركة بأمل أن "تتماسك لاحقاً"؛ الحركة الدقيقة (> 150 ميكرون) تؤدي حتماً إلى تغلف ليفي وفشل.',
      en: 'Never leave a mobile fixture expecting it to tighten; micromotion > 150 µm guarantees fibrous encapsulation.',
    },
  },
  {
    id: 'emg-sinus-perf',
    title: {
      ar: 'ماذا لو... انثقب غشاء شنايدر أثناء رفع الجيب الفكي؟',
      en: 'What If... Schneiderian Membrane Perforation?',
    },
    trigger: {
      ar: 'ظهور تمزق داكن في الغشاء أو تسرب فقاعات هواء مع التنفس أثناء التسليك.',
      en: 'Visible dark tear in the sinus mucosa or air bubbling with respiration during elevation.',
    },
    immediateActions: [
      {
        ar: '1. أوقف التسليك في منطقة التمزق وابدأ بتحرير الغشاء المحيطي لتخفيف الشد (Tension Relief).',
        en: '1. Stop instrumenting the tear directly; widen bony release peripherally to relieve membrane tension.',
      },
      {
        ar: '2. ثقب صغير (< 5 مم): غطِّ الثقب بغشاء كولاجين سريع الامتصاص (أو غشاء PRF) بحجم أكبر من التمزق قبل وضع الطعم.',
        en: '2. Small tear (< 5 mm): Cover with a resorbable collagen barrier (Loma Linda pouch) or PRF membrane before grafting.',
      },
      {
        ar: '3. ثقب كبير (> 5–10 مم): أوقف وضع الطعم الحبيبي وأغلق النافذة وأجل الجراحة 3–4 أشهر لالتئام الغشاء.',
        en: '3. Large tear (> 5–10 mm) that cannot be contained: Abort particulate grafting, close flap, and re-enter after 3–4 months.',
      },
    ],
    redFlagWarning: {
      ar: 'تسرب حبيبات الطعم العظمي الحر داخل الجيب الفكي يسبب انسداد الفتحة الأنفية (Ostium) والتهاب جيب فكي قيحي حاد.',
      en: 'Uncontained graft granules migrate toward the ostium, risking acute suppurative maxillary sinusitis.',
    },
  },
  {
    id: 'emg-hemorrhage',
    title: {
      ar: 'ماذا لو... حدث نزيف شرياني غزير في قاع الفم (Floor of Mouth Bleeding)؟',
      en: 'What If... Sublingual / Floor of Mouth Arterial Hemorrhage?',
    },
    trigger: {
      ar: 'نزيف نابض من الحفرة اللسانية يتبعه تورم سريع وصلابة تحت اللسان مع رفع قاع الفم.',
      en: 'Pulsatile lingual bleeding followed by rapid sublingual swelling, tongue elevation, and dysphagia.',
    },
    immediateActions: [
      {
        ar: '1. اضغط بيديك مباشرة (Bimanual Compression) بإصبع داخل قاع الفم وإصبع من الخارج تحت الذقن لمدة 15–20 دقيقة متواصلة.',
        en: '1. Apply immediate firm bimanual compression (intraoral finger + extraoral submandibular pressure) for 15–20 minutes.',
      },
      {
        ar: '2. تقييم مجرى الهواء فوراً (Airway Patency)؛ لا تُرجع المريض للخلف بوضعية الاستلقاء التام إذا ارتفع اللسان.',
        en: '2. Monitor airway patency continuously; keep patient upright rather than supine if tongue elevation progresses.',
      },
      {
        ar: '3. إذا استمر التورم أو ظهرت بحة/ضيق تنفس: نقل إسعافي فوري لقسم الطوارئ والجراحة الوجهية والفكية لتأمين مجرى التنفس.',
        en: '3. If hematoma expands or stridor/dyspnea develops, initiate immediate emergency transport for airway intubation/vessel ligation.',
      },
    ],
    redFlagWarning: {
      ar: 'لا تُخِط اللثة فوق نزيف شرياني نشط! الإغلاق الجراحي يحبس الدم ويدفع الورم الدموي باتجاه البلعوم ومجرى التنفس.',
      en: 'NEVER suture the mucosa tightly over active arterial bleeding—this forces blood deeper into parapharyngeal airway spaces.',
    },
  },
  {
    id: 'emg-ian-contact',
    title: {
      ar: 'ماذا لو... اشتبهت بملامسة أو ضغط العصب السنخي السفلي (IAN)؟',
      en: 'What If... Suspected IAN Canal Proximity or Post-Op Paresthesia?',
    },
    trigger: {
      ar: 'ألم صاعق مفاجئ أثناء الحفر رغم التخدير، أو نزيف غزير من قاع السرير، أو خدر شفة بعد زوال المخدر.',
      en: 'Sudden electric shock sensation during drilling, brisk canal bleeding, or persistent lip numbness post-anesthesia.',
    },
    immediateActions: [
      {
        ar: '1. أثناء الجراحة: التقط صورة CBCT أو ذروية فوراً؛ إذا اقتربت الغرسة من القناة (< 1.5 مم)، فُكها بمقدار 1–2 لفة أو استبدلها بأقصر فوراً.',
        en: '1. Intra-op: Take immediate radiograph; if fixture encroaches within < 1.5 mm, back out 1–2 turns or replace with shorter length immediately.',
      },
      {
        ar: '2. بعد الجراحة (خلال أول 24–36 ساعة): أزل الغرسة فوراً إذا أظهر CBCT انضغاطاً أو اختراقاً للقناة العصبية.',
        en: '2. Post-op (within 24–36 hrs): Immediate fixture removal is the gold standard if CBCT confirms canal impingement.',
      },
      {
        ar: '3. ابدأ بروتوكول الكورتيكوستيرويد (Dexamethasone taper) مع فيتامين B-Complex وتابع تخطيط الحس أسبوعياً.',
        en: '3. Initiate high-dose corticosteroid taper (Dexamethasone) + neurotropic Vitamin B-complex and document sensory mapping.',
      },
    ],
    redFlagWarning: {
      ar: 'التأخير لأكثر من 36 ساعة في فك الغرسة الضاغطة على العصب يخفض فرص تعافي الإحساس إلى النصف.',
      en: 'Delaying decompression beyond 36 hours drastically reduces the probability of complete neurosensory recovery.',
    },
  },
];

export const SEED_ANATOMY_DIAGRAMS: AnatomyDiagram[] = [
  {
    id: 'seed-anat-mandible',
    slug: CLINICAL_ASSETS.cbctMandible,
    category: 'bones',
    title_ar: 'تشريح الفك السفلي والقناة العصبية (CBCT)',
    title_en: 'Mandibular Cross-Section & Cortical Landmarks',
    order_index: 1,
    source: 'seed',
    labels: [
      {
        id: 'lbl-mand-1',
        target_x: 56,
        target_y: 46,
        box_x: 20,
        box_y: 22,
        label_ar: 'الصفيحة القشرية الدهليزية',
        label_en: 'Buccal Cortical Plate',
      },
      {
        id: 'lbl-mand-2',
        target_x: 60,
        target_y: 62,
        box_x: 80,
        box_y: 78,
        label_ar: 'قناة العصب السنخي السفلي',
        label_en: 'Inferior Alveolar Canal',
      },
      {
        id: 'lbl-mand-3',
        target_x: 63,
        target_y: 65,
        box_x: 82,
        box_y: 36,
        label_ar: 'الحفرة اللسانية تحت الفكية',
        label_en: 'Submandibular Lingual Fossa',
      },
    ],
  },
  {
    id: 'seed-anat-sinus',
    slug: CLINICAL_ASSETS.sinusLift,
    category: 'bones',
    title_ar: 'تشريح الجيب الفكي وقاع الأنف',
    title_en: 'Maxillary Sinus Cavity & Floor Anatomy',
    order_index: 2,
    source: 'seed',
    labels: [
      {
        id: 'lbl-sin-1',
        target_x: 50,
        target_y: 29,
        box_x: 22,
        box_y: 18,
        label_ar: 'غشاء شنايدر المخاطي',
        label_en: 'Schneiderian Membrane',
      },
      {
        id: 'lbl-sin-2',
        target_x: 50,
        target_y: 58,
        box_x: 78,
        box_y: 72,
        label_ar: 'الارتفاع العظمي المتبقي (RBH)',
        label_en: 'Residual Alveolar Crest',
      },
    ],
  },
  {
    id: 'seed-anat-perioral',
    slug: CLINICAL_ASSETS.preOpRidge,
    category: 'muscles',
    title_ar: 'العضلات المحيطة بالفم وخط الارتكاز اللثوي',
    title_en: 'Perioral Muscles & Vestibular Soft Tissue',
    order_index: 3,
    source: 'seed',
    labels: [
      {
        id: 'lbl-mus-1',
        target_x: 34,
        target_y: 55,
        box_x: 18,
        box_y: 76,
        label_ar: 'العضلة المبوقة والدهليز',
        label_en: 'Buccinator & Vestibular Depth',
      },
      {
        id: 'lbl-mus-2',
        target_x: 55,
        target_y: 42,
        box_x: 78,
        box_y: 24,
        label_ar: 'اللثة المتقرنة القمية',
        label_en: 'Keratinized Mucosa Crest',
      },
    ],
  },
];

