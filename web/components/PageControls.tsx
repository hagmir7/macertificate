"use client";
import { useState } from "react";
import { Check, ShieldCheck, Download, Mail, RotateCcw } from "lucide-react";
import type { Locale } from "@/lib/catalog";
import {
  fieldControl,
  fieldTextarea,
  primaryButton,
  secondaryButton,
} from "./ui";
const text = {
  en: {
    essential: "Essential preference",
    essentialDesc:
      "Remembers your privacy choice in this browser. Always available.",
    analytics: "Analytics",
    advertising: "Advertising",
    unused: "Not in use. No scripts from this category are loaded.",
    save: "Save essential-only choice",
    clear: "Clear saved preference",
    saved: "Your choice has been saved in this browser.",
    cleared:
      "Your saved choice was cleared. The privacy notice will appear again.",
    subject: "Subject",
    message: "Your message",
    email: "Open in email app",
    download: "Save message",
    unavailable:
      "Direct email contact is not available yet. You can prepare and save your message below.",
    note: "Saving creates a text file on your device. It does not send a message to macertificate.com.",
  },
  fr: {
    essential: "Préférence essentielle",
    essentialDesc:
      "Mémorise votre choix de confidentialité dans ce navigateur. Toujours disponible.",
    analytics: "Analyse",
    advertising: "Publicité",
    unused: "Non utilisé. Aucun script de cette catégorie n’est chargé.",
    save: "Enregistrer le choix essentiel",
    clear: "Effacer la préférence",
    saved: "Votre choix est enregistré dans ce navigateur.",
    cleared: "La préférence a été effacée. La notice s’affichera à nouveau.",
    subject: "Objet",
    message: "Votre message",
    email: "Ouvrir dans la messagerie",
    download: "Enregistrer le message",
    unavailable:
      "Le contact direct par email n’est pas encore disponible. Vous pouvez préparer et enregistrer votre message ci-dessous.",
    note: "L’enregistrement crée un fichier texte sur votre appareil. Aucun message n’est envoyé à macertificate.com.",
  },
  ar: {
    essential: "تفضيل الخصوصية الضروري",
    essentialDesc: "يتذكر اختيار الخصوصية في هذا المتصفح. متاح دائمًا.",
    analytics: "التحليلات",
    advertising: "الإعلانات",
    unused: "غير مستخدم. لا تُحمّل أي نصوص من هذه الفئة.",
    save: "حفظ خيار الضروري فقط",
    clear: "مسح التفضيل المحفوظ",
    saved: "تم حفظ اختيارك في هذا المتصفح.",
    cleared: "تم مسح اختيارك. سيظهر إشعار الخصوصية مجددًا.",
    subject: "الموضوع",
    message: "رسالتك",
    email: "فتح في برنامج البريد",
    download: "حفظ الرسالة",
    unavailable:
      "الاتصال المباشر بالبريد غير متاح بعد. يمكنك تحضير رسالتك وحفظها أدناه.",
    note: "ينشئ الحفظ ملفًا نصيًا على جهازك ولا يرسل رسالة إلى macertificate.com.",
  },
};
export function CookieSettings({ locale }: { locale: Locale }) {
  const d = text[locale];
  const [status, setStatus] = useState("");
  return (
    <section
      aria-label={
        locale === "ar"
          ? "إعدادات الخصوصية"
          : locale === "fr"
            ? "Préférences de confidentialité"
            : "Privacy settings"
      }
      className="my-10 space-y-4 not-italic"
    >
      {[
        { title: d.essential, description: d.essentialDesc, checked: true },
        { title: d.analytics, description: d.unused, checked: false },
        { title: d.advertising, description: d.unused, checked: false },
      ].map((item) => (
        <label
          key={item.title}
          className="flex items-start gap-4 rounded-2xl border border-line bg-paper p-5"
        >
          <input
            type="checkbox"
            checked={item.checked}
            disabled
            className="mt-1 size-5 shrink-0 accent-brand-500"
          />
          <span>
            <strong className="font-semibold text-ink">{item.title}</strong>
            <span className="mt-1 block text-base text-muted">
              {item.description}
            </span>
          </span>
        </label>
      ))}
      <div className="flex flex-wrap gap-3 pt-3">
        <button
          className={primaryButton}
          onClick={() => {
            localStorage.setItem("substudio-consent", "essential");
            setStatus(d.saved);
            window.dispatchEvent(new Event("privacy-preference-saved"));
          }}
        >
          <ShieldCheck size={18} />
          {d.save}
        </button>
        <button
          className={secondaryButton}
          onClick={() => {
            localStorage.removeItem("substudio-consent");
            setStatus(d.cleared);
            window.dispatchEvent(new Event("cookie-settings"));
          }}
        >
          <RotateCcw size={18} />
          {d.clear}
        </button>
      </div>
      {status && (
        <p
          role="status"
          className="flex items-start gap-2 rounded-xl bg-[#eaf1e8] p-4 text-brand-500"
        >
          <Check size={19} className="shrink-0" />
          {status}
        </p>
      )}
    </section>
  );
}
export function ContactPanel({ locale }: { locale: Locale }) {
  const d = text[locale];
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "";
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  function download() {
    const url = URL.createObjectURL(
      new Blob([`${subject}\n\n${message}`], {
        type: "text/plain;charset=utf-8",
      }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "macertificate-message.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }
  return (
    <section className="my-10 rounded-2xl border border-line bg-paper p-6">
      <label className="mb-5 block font-semibold">
        {d.subject}
        <input
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          maxLength={160}
          className={fieldControl}
        />
      </label>
      <label className="mb-5 block font-semibold">
        {d.message}
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={5000}
          rows={7}
          className={fieldTextarea}
        />
      </label>
      {!validEmail && (
        <p className="mb-5 text-base text-muted">{d.unavailable}</p>
      )}
      <div className="flex flex-wrap gap-3">
        {validEmail && (
          <a
            className={primaryButton}
            href={`mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`}
          >
            <Mail size={18} />
            {d.email}
          </a>
        )}
        <button
          className={validEmail ? secondaryButton : primaryButton}
          disabled={!message.trim()}
          onClick={download}
        >
          <Download size={18} />
          {d.download}
        </button>
      </div>
      <p className="mt-4 text-base leading-relaxed text-muted">{d.note}</p>
      {validEmail && (
        <p className="mt-3 text-base">
          <a className="underline" href={`mailto:${email}`}>
            {email}
          </a>
        </p>
      )}
    </section>
  );
}
