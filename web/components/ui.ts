// Shared Tailwind recipes for repeated interface elements.
export const iconButton =
  "inline-flex items-center justify-center border-0 bg-transparent p-[5px] text-inherit";
export const wordmark =
  "flex shrink-0 items-center gap-2 text-[25px] font-[750] tracking-[-1.4px] md:text-[29px]";
export const eyebrow =
  "flex items-center gap-[9px] text-base font-semibold tracking-[1.3px] rtl:tracking-normal [&>span]:size-1.5 [&>span]:rounded-full [&>span]:bg-[#72977b]";
export const mutedEyebrow =
  "flex items-center gap-[9px] text-base font-semibold tracking-[1.8px] text-[#8b9688] rtl:tracking-normal";
export const fieldLabel = "mb-[19px] block font-semibold";
export const fieldControl =
  "mt-2 w-full rounded-[5px] border border-[#dce2d7] bg-white p-[10px] text-base text-ink";
export const fieldTextarea = `${fieldControl} min-h-[85px] resize-y leading-[1.6]`;
export const fieldHint =
  "mt-1.5 block text-base font-normal leading-[1.6] text-muted";
export const primaryButton =
  "inline-flex items-center justify-center gap-3 rounded-md border border-brand-500 bg-brand-500 px-[23px] py-[15px] text-base font-semibold text-white transition-colors duration-200 hover:bg-[#264e3d] disabled:cursor-wait disabled:opacity-60";
export const secondaryButton =
  "inline-flex items-center justify-center gap-3 rounded-md border border-[#d8ddd5] bg-white px-[23px] py-[15px] text-base font-semibold text-ink transition-colors duration-200 hover:bg-[#f2f5ef] disabled:cursor-wait disabled:opacity-60";
export const prose =
  "mx-auto mt-[65px] mb-[90px] max-w-[780px] px-6 leading-[1.9] [&_h1]:mb-[30px] [&_h1]:text-[44px] [&_h1]:font-normal [&_h1]:rtl:tracking-normal [&_h1]:rtl:leading-[1.6] [&_h2]:mt-8 [&_h2]:text-[22px] [&_p]:text-base [&_p]:text-[#667360] [&_a]:underline";
export const thumbnailBackgrounds: Record<string, string> = {
  classic: "bg-[#eae9e1]",
  modern: "bg-[#e6ece4]",
  minimal: "bg-[#e5e9eb]",
  botanical: "bg-[#f0e6e6]",
};
