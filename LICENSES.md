# Asset licenses

- Template layouts, borders and decorative shapes: original project assets, MIT. No external backgrounds, school emblems or government crests are included.
- Lucide icons: ISC, https://github.com/lucide-icons/lucide/blob/main/LICENSE
- Tajawal (document fonts, Arabic and Latin): SIL Open Font License 1.1. Source: https://github.com/google/fonts/tree/main/ofl/tajawal. Full notice in `web/public/fonts/Tajawal-OFL.txt`.
- Readex Pro Variable (Arabic website interface): SIL Open Font License 1.1. Source: https://github.com/google/fonts/tree/main/ofl/readexpro. Full notice in `web/public/fonts/ReadexPro-OFL.txt`.
- Manrope variable font (English and French website interface): SIL Open Font License 1.1. Source: https://github.com/google/fonts/tree/main/ofl/manrope. Full notice in `web/public/fonts/manrope-OFL.txt`.
- Lato (Latin document font): SIL Open Font License 1.1. Source: https://github.com/google/fonts/tree/main/ofl/lato. Full notice in `web/public/fonts/lato-OFL.txt`.
- Lateef (Arabic and Latin document font, bundled with mPDF): SIL Open Font License 1.1. Source: https://software.sil.org/lateef/. Full notice in `web/public/fonts/Lateef-OFL.txt`. This regular face is used for both regular and bold requests to keep browser and PDF output consistent.
- Inter (retained unused font asset): SIL Open Font License 1.1. Source: https://github.com/google/fonts/tree/main/ofl/inter. Full notice in `web/public/fonts/Inter-OFL.txt`.
- DejaVu fonts (distributed with mPDF and copied to `web/public/fonts`): Bitstream Vera / DejaVu license. Full notice in `web/public/fonts/LICENSE.txt`. https://dejavu-fonts.github.io/License.html
- System fallback fonts are requested from the visitor's system, not redistributed.
- Next.js, React, Tailwind CSS, Laravel and Filament: MIT. mPDF: GPL-2.0. Consult the installed packages' license notices before redistributing the combined application.

User-provided logos and signatures remain the user's responsibility.

Document font files are mirrored in `shared/fonts` for mPDF and `web/public/fonts` for the browser. Keep both copies identical with `node scripts/sync-fonts.cjs`.
