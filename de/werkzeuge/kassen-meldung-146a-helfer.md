# § 146a AO cash register (TSE) notification helper for ELSTER | Werkbank

> Free helper for the German duty to report cash registers and TSEs to the tax office (§ 146a (4) AO): deadlines, field checks and a filled summary to copy into the official ELSTER form.

Tool (EN/DE switch, runs in the browser, nothing stored): https://werkbank-tools.github.io/startup-test-pages/de/werkzeuge/kassen-meldung-146a-helfer.html
English: https://werkbank-tools.github.io/startup-test-pages/de/werkzeuge/kassen-meldung-146a-helfer.html?lang=en · Deutsch: https://werkbank-tools.github.io/startup-test-pages/de/werkzeuge/kassen-meldung-146a-helfer.html?lang=de

**What this is:** since Jan 1, 2025 German businesses must tell their tax office which electronic cash registers (with a certified security module, TSE) they use, via the ELSTER form “Mitteilung über elektronische Aufzeichnungssysteme”. This helper prepares the data. You still submit it yourself in ELSTER. Official German field names are kept, with English in brackets.

## Report your cash registers to the tax office (§ 146a AO)

Enter each register and its TSE. You get the deadline for each one, a check of the TSE details, and a filled summary that matches the fields of the official ELSTER form.

## Questions

**Who has to report?**

Anyone who records business transactions with an electronic recording system under § 146a (1) AO, such as PC or tablet POS systems, electronic cash registers, taximeters and odometers (BMF guide; ELSTER).

**What are the deadlines?**

Systems bought before Jul 1, 2025 had to be reported by Jul 31, 2025. Systems bought or retired from Jul 1, 2025 must be reported within one month (BMF letter of Jun 28, 2024; § 146a (4) sentence 2 AO).

**Do I report each register separately?**

No. One notification per location covers all its systems, and every update lists all of them again (“Bruttomethode”, ELSTER).

**Does this tool send the notification?**

No. It only prepares the data in your browser. Submit it in Mein ELSTER.

## Official sources (checked Dec 8, 2026)

- [§ 146a Abs. 4 AO – Mitteilungspflicht: Angaben Nr. 1–8, Frist ein Monat nach Anschaffung oder Außerbetriebnahme (gesetze-im-internet.de)](https://www.gesetze-im-internet.de/ao_1977/__146a.html)
- [BMF-Schreiben vom 28.06.2024 (IV D 2 – S 0316-a/19/10011 :009): Beginn der Mitteilungspflicht – Altgeräte bis 31.07.2025, ab 01.07.2025 innerhalb eines Monats](https://www.bundesfinanzministerium.de/Content/DE/Downloads/BMF_Schreiben/Weitere_Steuerthemen/Abgabenordnung/2024-06-28-mitteilungsverpflichtung-nach-AO.html)
- [BMF: Ausfüllanleitung – Mitteilung über elektronische Aufzeichnungssysteme (§ 146a Absatz 4 AO), Stand 02.12.2024 (Feldnamen, TSE-Seriennummer 64 Hex-Zeichen, BSI-Zertifizierungs-ID)](https://www.bundesfinanzministerium.de/Content/DE/Downloads/Steuern/FAQ-Ausfuellanleitung.pdf?__blob=publicationFile)
- [BMF: FAQ zum Kassengesetz und zur Mitteilungspflicht](https://www.bundesfinanzministerium.de/Content/DE/FAQ/FAQ-steuergerechtigkeit-belegpflicht.html)
- [ELSTER: Formular „Mitteilung über elektronische Aufzeichnungssysteme (§ 146a Absatz 4 AO)“ – eine Mitteilung je Betriebsstätte, stets alle Systeme (Bruttomethode), max. 1.000 Systeme](https://www.elster.de/eportal/formulare-leistungen/alleformulare/aufzeichnung146a)
- [§ 108 Abs. 3 AO – Fristende an Samstag, Sonntag oder Feiertag](https://www.gesetze-im-internet.de/ao_1977/__108.html)

General information on § 146a (4) AO, not tax advice. This tool does not submit anything; only the ELSTER form or the ERiC interface counts as a valid notification. Check special cases (taximeters, several locations, cloud TSE) with your tax advisor.

---

# Kassen-Meldung nach § 146a AO: Helfer fürs ELSTER-Formular | Werkbank

> Kostenloser Helfer für die Mitteilungspflicht nach § 146a Abs. 4 AO: Fristen, Prüfung der TSE-Angaben und eine ausgefüllte Übersicht zum Übertragen ins ELSTER-Formular.

**Kurz erklärt:** Seit 01.01.2025 müssen Unternehmen ihre elektronischen Kassen mit TSE über das ELSTER-Formular „Mitteilung über elektronische Aufzeichnungssysteme“ melden. Dieser Helfer bereitet die Daten vor; absenden müssen Sie selbst in ELSTER.

## Kassen ans Finanzamt melden (§ 146a AO)

Jede Kasse mit TSE eintragen. Sie erhalten die Frist pro Kasse, eine Prüfung der TSE-Angaben und eine ausgefüllte Übersicht passend zu den Feldern im ELSTER-Formular.

## Häufige Fragen

**Wer muss melden?**

Wer Geschäftsvorfälle mit einem elektronischen Aufzeichnungssystem nach § 146a Abs. 1 AO erfasst, etwa PC- oder Tablet-Kassen, elektronische Registrierkassen, Taxameter und Wegstreckenzähler (BMF-Ausfüllanleitung; ELSTER).

**Welche Fristen gelten?**

Vor dem 01.07.2025 angeschaffte Systeme waren bis 31.07.2025 zu melden. Ab 01.07.2025 angeschaffte oder außer Betrieb genommene Systeme innerhalb eines Monats (BMF-Schreiben vom 28.06.2024; § 146a Abs. 4 Satz 2 AO).

**Melde ich jede Kasse einzeln?**

Nein. Eine Mitteilung je Betriebsstätte mit allen Systemen; bei jeder Änderung werden wieder alle aufgeführt („Bruttomethode“, ELSTER).

**Sendet das Tool die Mitteilung?**

Nein. Es bereitet die Daten nur in Ihrem Browser vor. Absenden in Mein ELSTER.

Allgemeine Information zu § 146a Abs. 4 AO, keine Steuerberatung. Das Tool übermittelt nichts; wirksam ist nur die Mitteilung über das ELSTER-Formular oder die ERiC-Schnittstelle. Sonderfälle (Taxameter, mehrere Betriebsstätten, Cloud-TSE) mit Ihrer Steuerberatung klären.

MCP tool: `kassen_146a_meldung` on https://werkbank-mcp-remote.ksystemnotifications.workers.dev/mcp
