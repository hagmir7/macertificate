import { defaults, type Locale } from "./catalog";

export const categories = ["certificates", "planners", "timetables"] as const;
type SearchCopy = { title: string; description: string };
export const homeCopy: Record<Locale, SearchCopy> = {
  en: {
    title: "Free Certificate, Planner & Timetable Maker",
    description:
      "Create free certificates, weekly and monthly planners, and school timetables. Customize fonts, colors and text, then download PDF or PNG. No account needed.",
  },
  fr: {
    title: "Certificats, plannings et emplois du temps gratuits",
    description:
      "Créez vos certificats, plannings et emplois du temps gratuitement. Personnalisez textes, polices et couleurs, puis téléchargez un PDF ou PNG, sans compte.",
  },
  ar: {
    title: "تصميم شهادات ومخططات وجداول مجانية",
    description:
      "صمّم شهادات تقدير ومخططات أسبوعية وشهرية وجداول دراسية مجانًا. خصّص النصوص والخطوط والألوان وحمّل PDF أو PNG بالعربية والفرنسية والإنجليزية دون حساب.",
  },
};
export const categoryCopy: Record<Locale, Record<string, SearchCopy>> = {
  en: {
    certificates: {
      title: "Free Printable Certificate Templates",
      description:
        "Make appreciation, excellence, participation, graduation, attendance and achievement certificates. Add names, a logo and signature, then download PDF or PNG.",
    },
    planners: {
      title: "Free Weekly & Monthly Planner Templates",
      description:
        "Plan your week or month with editable printable planners. Add tasks, choose colors and fonts, and download your A4 or US Letter planner as PDF or PNG.",
    },
    timetables: {
      title: "Free School Timetable Maker",
      description:
        "Create a printable school timetable with your classes and activities. Customize the grid, fonts and colors, then download an A4 or US Letter PDF or PNG.",
    },
  },
  fr: {
    certificates: {
      title: "Modèles de certificats gratuits à imprimer",
      description:
        "Créez des certificats de reconnaissance, d’excellence, de participation ou de réussite. Ajoutez noms, logo et signature, puis téléchargez un PDF ou PNG.",
    },
    planners: {
      title: "Plannings hebdomadaires et mensuels gratuits",
      description:
        "Organisez votre semaine ou votre mois avec un planning personnalisable. Ajoutez vos tâches, choisissez la police et téléchargez un PDF ou PNG en A4 ou Letter.",
    },
    timetables: {
      title: "Créer un emploi du temps scolaire gratuit",
      description:
        "Préparez un emploi du temps scolaire à imprimer avec vos cours et activités. Modifiez la grille, les couleurs et la police, puis exportez en PDF ou PNG.",
    },
  },
  ar: {
    certificates: {
      title: "قوالب شهادات مجانية قابلة للتعديل والطباعة",
      description:
        "أنشئ شهادات شكر وتفوق ومشاركة وتخرج وحضور وإنجاز. أضف الاسم والشعار والتوقيع واختر الخط والألوان ثم حمّل الشهادة بصيغة PDF أو PNG مجانًا.",
    },
    planners: {
      title: "مخططات أسبوعية وشهرية مجانية للطباعة",
      description:
        "نظّم أسبوعك أو شهرك بمخططات قابلة للتعديل. أضف المهام واختر الخط والألوان ثم حمّل المخطط بصيغة PDF أو PNG بمقاس A4 أو Letter دون حساب.",
    },
    timetables: {
      title: "تصميم جدول دراسي مجاني للطباعة",
      description:
        "أنشئ جدولًا دراسيًا لحصصك وأنشطتك. عدّل الخانات والخط والألوان ثم حمّل جدولك بصيغة PDF أو PNG بمقاس A4 أو Letter بالعربية أو الفرنسية أو الإنجليزية.",
    },
  },
};

const descriptions: Record<Locale, Record<string, string>> = {
  en: {
    appreciation:
      "Create a free certificate of appreciation to thank teachers, volunteers or colleagues. Personalize the message, font, logo and signature; download PDF or PNG.",
    excellence:
      "Recognize outstanding work with a free certificate of excellence. Add a name and award message, customize the design, and download a printable PDF or PNG.",
    participation:
      "Make free participation certificates for workshops, events and activities. Edit names, dates and text, add your logo, and download a printable PDF or PNG.",
    graduation:
      "Celebrate completing a course or school year with a free graduation certificate. Personalize names, dates and signatures, then export your design as PDF or PNG.",
    attendance:
      "Create a free attendance certificate for a class, seminar or training session. Add the participant and event details, then download a printable PDF or PNG.",
    achievement:
      "Celebrate a milestone with a free certificate of achievement. Customize the recipient, accomplishment, colors and font, then download your PDF or PNG.",
    weekly:
      "Create a free weekly planner for tasks, goals and appointments. Edit the grid, choose fonts and colors, and download your A4 or US Letter PDF or PNG.",
    monthly:
      "Build a free monthly planner for projects, events and reminders. Customize the grid and design, then download a printable PDF or PNG in A4 or US Letter.",
    school:
      "Make a free school timetable for lessons, study sessions and activities. Edit the grid, choose your font and colors, then download a printable PDF or PNG.",
  },
  fr: {
    appreciation:
      "Créez un certificat de reconnaissance gratuit pour remercier enseignants, bénévoles ou collègues. Ajoutez un message, un logo et une signature, puis exportez en PDF ou PNG.",
    excellence:
      "Récompensez un travail remarquable avec un certificat d’excellence gratuit. Personnalisez le nom, le message et le style, puis téléchargez un PDF ou PNG à imprimer.",
    participation:
      "Créez des certificats de participation gratuits pour vos ateliers et événements. Modifiez les noms, dates et textes, ajoutez un logo et exportez en PDF ou PNG.",
    graduation:
      "Célébrez la fin d’une formation ou d’une année scolaire avec un certificat gratuit. Personnalisez noms, dates et signatures, puis téléchargez un PDF ou PNG.",
    attendance:
      "Préparez une attestation de présence gratuite pour un cours, séminaire ou atelier. Ajoutez les informations du participant et exportez votre document en PDF ou PNG.",
    achievement:
      "Soulignez une réussite avec un certificat gratuit à personnaliser. Ajoutez le nom et l’accomplissement, choisissez le style et téléchargez un PDF ou PNG.",
    weekly:
      "Créez un planning hebdomadaire gratuit pour vos tâches, objectifs et rendez-vous. Modifiez la grille et le style, puis téléchargez un PDF ou PNG en A4 ou Letter.",
    monthly:
      "Organisez projets, événements et rappels avec un planning mensuel gratuit. Personnalisez la grille et les couleurs, puis exportez en PDF ou PNG à imprimer.",
    school:
      "Créez un emploi du temps scolaire gratuit pour vos cours et activités. Modifiez la grille, la police et les couleurs, puis téléchargez un PDF ou PNG à imprimer.",
  },
  ar: {
    appreciation:
      "صمّم شهادة شكر وتقدير مجانية للمعلمين والمتطوعين والزملاء. خصّص رسالة الشكر والخط وأضف الشعار والتوقيع ثم حمّل شهادة جاهزة للطباعة بصيغة PDF أو PNG.",
    excellence:
      "كرّم العمل المتميز بشهادة تفوق مجانية. أضف اسم المستلم وعبارة التكريم واختر التصميم والخط والألوان ثم حمّل شهادة التفوق بصيغة PDF أو PNG للطباعة.",
    participation:
      "أنشئ شهادات مشاركة مجانية للورش والفعاليات والأنشطة. عدّل الأسماء والتواريخ والنصوص وأضف شعارك ثم حمّل شهادة المشاركة بصيغة PDF أو PNG جاهزة للطباعة.",
    graduation:
      "احتفل بإتمام دورة أو عام دراسي بشهادة تخرج مجانية. خصّص الأسماء والتاريخ والتوقيع واختر الخط والتصميم ثم حمّل شهادة التخرج بصيغة PDF أو PNG للطباعة.",
    attendance:
      "صمّم شهادة حضور مجانية لدورة أو ندوة أو ورشة تدريبية. أضف اسم المشارك وتفاصيل الفعالية واختر التصميم ثم حمّل شهادة الحضور بصيغة PDF أو PNG للطباعة.",
    achievement:
      "احتفِ بإنجاز مميز بشهادة إنجاز مجانية. عدّل اسم المستلم ووصف الإنجاز والخط والألوان ثم حمّل شهادة جاهزة للطباعة بصيغة PDF أو PNG دون إنشاء حساب.",
    weekly:
      "صمّم مخططًا أسبوعيًا مجانيًا للمهام والأهداف والمواعيد. عدّل الخانات والخط والألوان ثم حمّل مخططك بصيغة PDF أو PNG بمقاس A4 أو Letter للطباعة.",
    monthly:
      "نظّم المشاريع والمناسبات والتذكيرات بمخطط شهري مجاني. خصّص الخانات والخط والألوان ثم حمّل المخطط بصيغة PDF أو PNG بمقاس A4 أو Letter للطباعة.",
    school:
      "أنشئ جدولًا دراسيًا مجانيًا للحصص والمذاكرة والأنشطة. عدّل الخانات والخط والألوان ثم حمّل جدولك الدراسي بصيغة PDF أو PNG جاهزًا للطباعة دون حساب.",
  },
};

export function toolCopy(locale: Locale, tool: string): SearchCopy {
  return {
    title: defaults(locale, tool).title,
    description: descriptions[locale][tool],
  };
}
