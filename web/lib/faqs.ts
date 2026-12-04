import { copy, type Locale } from "./catalog";
export type FaqEntry = { question: string; answer: string };
const extra: Record<Locale, FaqEntry[]> = {
  en: [
    {
      question: "Can I choose a different font?",
      answer:
        "Yes. Choose a document font in the editor. The same font files are used for the preview, PNG image, and PDF. Arabic-compatible fonts are offered when editing in Arabic.",
    },
    {
      question: "How do I download an image with a transparent background?",
      answer:
        "Turn on Transparent background in the editor, then choose Save image. The PNG keeps its transparent areas. A checkerboard in the preview shows those areas and is not included in your download.",
    },
    {
      question: "Can I add a logo or signature?",
      answer:
        "Yes. Upload a PNG, JPG, or WebP image under 2 MB. Use a sharp image and only add logos or signatures you have permission to use. You can remove either image before exporting.",
    },
    {
      question: "What happens to the names and images I enter?",
      answer:
        "Editing and PNG export happen in your browser. Requesting a PDF sends the document to our server. Images are processed in memory; generated PDFs may be privately cached for up to 24 hours before scheduled cleanup.",
    },
    {
      question: "Why does my PDF viewer show a white page?",
      answer:
        "Most PDF viewers display a white page even when no background color is painted. For a transparent asset that can be placed over another design, use the PNG image download.",
    },
    {
      question: "Can I create printables on my phone?",
      answer:
        "Yes. The editor works on phones, tablets, and computers. Use short text, check the preview, and open the exported file before printing. The print dialog depends on your device and connected printer.",
    },
    {
      question: "Will my document be saved if I close the page?",
      answer:
        "Drafts are not saved between visits. Download your finished PDF or PNG before closing the page. The cookie settings remember only your privacy choice, not your document.",
    },
  ],
  fr: [
    {
      question: "Puis-je choisir une autre police ?",
      answer:
        "Oui. Sélectionnez une police dans l’éditeur. L’aperçu, l’image PNG et le PDF utilisent les mêmes fichiers de police. En arabe, la liste propose uniquement des polices compatibles avec cette écriture.",
    },
    {
      question: "Comment obtenir une image au fond transparent ?",
      answer:
        "Activez Fond transparent, puis choisissez Enregistrer une image. Le PNG conserve la transparence. Le damier visible dans l’aperçu sert de repère et ne figure pas dans le fichier téléchargé.",
    },
    {
      question: "Puis-je ajouter un logo ou une signature ?",
      answer:
        "Oui, avec une image PNG, JPG ou WebP de moins de 2 Mo. Utilisez une image nette et vérifiez que vous disposez des droits nécessaires. Chaque image peut être retirée avant l’export.",
    },
    {
      question: "Que deviennent les noms et les images saisis ?",
      answer:
        "La saisie et l’export PNG se font dans votre navigateur. Une demande de PDF transmet le document au serveur. Les images sont traitées en mémoire et les PDF peuvent rester en cache privé jusqu’à 24 heures avant le nettoyage prévu.",
    },
    {
      question: "Pourquoi mon lecteur PDF affiche-t-il une page blanche ?",
      answer:
        "Les lecteurs PDF affichent généralement une feuille blanche même lorsqu’aucune couleur de fond n’est dessinée. Pour superposer votre création à un autre visuel avec de la transparence, téléchargez le PNG.",
    },
    {
      question: "Puis-je créer un document sur téléphone ?",
      answer:
        "Oui. L’éditeur fonctionne sur téléphone, tablette et ordinateur. Privilégiez des textes courts et vérifiez le fichier exporté avant impression. La fenêtre d’impression dépend de l’appareil et de l’imprimante.",
    },
    {
      question: "Mon brouillon reste-t-il disponible après fermeture ?",
      answer:
        "Les brouillons ne sont pas conservés entre les visites. Téléchargez votre PDF ou PNG avant de fermer la page. Les préférences de cookies mémorisent uniquement votre choix de confidentialité.",
    },
  ],
  ar: [
    {
      question: "هل يمكنني اختيار خط مختلف؟",
      answer:
        "نعم. اختر خط المستند من المحرر. تستخدم المعاينة وصورة PNG وملف PDF ملفات الخط نفسها. عند التحرير بالعربية تظهر الخطوط المتوافقة مع الحروف العربية فقط.",
    },
    {
      question: "كيف أحفظ صورة بخلفية شفافة؟",
      answer:
        "فعّل خيار الخلفية الشفافة ثم اختر حفظ صورة. تحتفظ صورة PNG بالمناطق الشفافة. المربعات التي تظهر خلف المعاينة توضح الشفافية ولا تُضاف إلى الملف المحمّل.",
    },
    {
      question: "هل يمكنني إضافة شعار أو توقيع؟",
      answer:
        "نعم، يمكنك رفع صورة PNG أو JPG أو WebP بحجم أقل من 2 ميغابايت. اختر صورة واضحة وتأكد من امتلاك إذن استخدامها. يمكنك إزالة أي صورة قبل التصدير.",
    },
    {
      question: "ماذا يحدث للأسماء والصور التي أدخلها؟",
      answer:
        "يتم التحرير وحفظ PNG داخل متصفحك. عند طلب PDF يُرسل المستند إلى الخادم. تُعالج الصور في الذاكرة، وقد تُحفظ ملفات PDF في تخزين مؤقت خاص لمدة تصل إلى 24 ساعة قبل التنظيف المجدول.",
    },
    {
      question: "لماذا يظهر ملف PDF على صفحة بيضاء؟",
      answer:
        "تعرض أغلب برامج قراءة PDF الصفحة بلون أبيض حتى عندما لا يحتوي الملف على تعبئة للخلفية. إذا أردت وضع تصميمك فوق صورة أخرى مع الحفاظ على الشفافية، استخدم تحميل PNG.",
    },
    {
      question: "هل يمكنني استخدام المحرر على الهاتف؟",
      answer:
        "نعم، يعمل المحرر على الهاتف واللوحي والحاسوب. استخدم نصوصًا قصيرة وراجع الملف المحمّل قبل الطباعة. تعتمد نافذة الطباعة على جهازك والطابعة المتصلة به.",
    },
    {
      question: "هل تُحفظ مسودتي عند إغلاق الصفحة؟",
      answer:
        "لا تُحفظ المسودات بين الزيارات. حمّل ملف PDF أو صورة PNG قبل إغلاق الصفحة. تحفظ إعدادات ملفات الارتباط اختيار الخصوصية فقط ولا تحفظ مستندك.",
    },
  ],
};
export function faqEntries(locale: Locale, custom: FaqEntry[] = []) {
  const d = copy[locale];
  const base = [1, 2, 3].map((n) => ({
    question: d[`q${n}` as keyof typeof d],
    answer: d[`a${n}` as keyof typeof d],
  }));
  const key = (q: string) =>
    q
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .toLowerCase()
      .replace(/really|حقا/gu, "")
      .replace(/[^\p{L}\p{N}]/gu, "");
  const entries = new Map<string, FaqEntry>();
  for (const item of [...base, ...extra[locale], ...custom])
    entries.set(key(item.question), item);
  return [...entries.values()];
}
