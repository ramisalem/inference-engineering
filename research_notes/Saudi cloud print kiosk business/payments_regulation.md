# Saudi Arabia: payments, licensing and regulation for unattended self-service print kiosks (research as of 2026-12-01)

Method note: ~23 tool calls. Several official PDFs (MOMRAH requirements, ZATCA guideline, Al Rajhi rate sheet) were read directly via text extraction; many other claims come from search-result summaries and secondary sources and are flagged. Items I could not source are in the Gaps sections. Not legal advice; verify with the authorities before relying on any figure.

## 1. Payments: SAMA rules, mada/card/wallet acceptance, fees, unattended hardware, QR vs on-machine

### Takeaway
Card acceptance in KSA runs through a SAMA-licensed acquirer or payment-service provider. Typical in-person mada pricing at a major bank (Al Rajhi, rate sheet dated March 2026) is 0.8% capped at SAR 160 (0.7% for transactions of SAR 100 or less), versus ~1.25-2.5% for credit cards. Gateways (Moyasar, HyperPay, Tap, PayTabs) do not publish rate cards, so quote-based. No source found confirming a mada-certified Nayax presence in KSA; Geidea lists a self-service kiosk product and Nearpay lists kiosks, but I could not verify specs or mada-unattended certification. The MOMRAH self-service-machine requirements make electronic payment mandatory for machines that take payment (see section 3).

### Cited Findings
- Al Rajhi Bank POS pricing sheet "The updated payment processing fee" (file metadata dated 30 March 2026): general-category mada 0.80% with SAR 160 cap; footnote: "mada rate of 0.8% applies to transactions above 100 SAR, and 0.7% for transactions of 100 SAR or below"; domestic credit card 1.25%+0.15 SAR to 2.5% depending on MCC (e.g. variety stores 5331 and quick-service 5814: 1.25%+0.15 SAR; "General" 2.50%); international credit card 2.5% + 0.10 SAR; petrol 0.07 SAR; footnote: POS with under SAR 15K monthly sales is subject to a low-transaction fee per device per month. I did not see a print/copy-shop or vending-specific MCC row on this sheet (it lists "General" as the fallback). — [Al Rajhi rate sheet PDF](https://www.alrajhibank.com.sa/-/media/Project/AlrajhiPWS/Shared/Home/Business/Products/Reprice-Debit-and-Credit-for-POS-1.pdf)
- SAMA rulebook (merchant/POS pricing circulars): banks must not add installation, monthly, maintenance or communication fees to mada POS terminals (this covers mada cards; other-network cards are governed by bank agreements). — [SAMA rulebook](https://rulebook.sama.gov.sa/en/entiresection/4794)
- SAMA rulebook: older mada merchant-fee structure examples: Naqd (cash-back) circular dated 21/11/2015: interchange 0.4% for purchases up to SAR 1,000, MSC up to 0.8% (to a SAR 40 cap in higher band); refunds incur no interchange/MSC fees (circular dated 22/8/2016); offline authorization floor limit SAR 75 per transaction (cumulative SAR 150, exceptional SAR 225) (14/8/2016). These are historic circulars; the page does not show a current consolidated unattended-terminal rule (the page was truncated at ~100k characters; last ~1k chars unread). — [SAMA rulebook](https://rulebook.sama.gov.sa/en/entiresection/4794)
- SAMA e-commerce rule (2018) per a search summary of the rulebook: max 1.75% paid to acquirer for mada online purchases; MSC otherwise negotiable. Could not independently open the cited rulebook node. — [SAMA rulebook node 4689](https://www.rulebook.sama.gov.sa/en/node/4689) (summary via search only)
- SAMA issued a new Fees Guide on 22 December 2025 replacing the Banking Tariff, applying to banks and payment companies; coverage seen focuses on customer-facing fees, I could not confirm any merchant MSC change. — [SAMA news 1126](https://www.sama.gov.sa/en-US/MediaCenter/News/pages/news-1126.aspx)
- PayTabs "Paymes" (individual/small-merchant app): mada 1%, credit cards 2.25% + SAR 1, SAR 49/month, National ID sign-up; the full PayTabs gateway is quote-based. Source is a secondary article quoting PayTabs' site; Paymes is not the full gateway API. — [Startupik gateway fees 2026](https://startupik.com/saudi-payment-gateway-fees-startups-2026/)
- Moyasar, Tap, HyperPay, Geidea: no published rate cards. Third-party estimates (Moyasar mada 2.5%, Visa/MC 2.9%; Tap 2.75%) are unverified and look high relative to the bank rate sheet above. Moyasar requires a CR or freelance licence and a Saudi bank account; approval ~2-5 business days per secondary source. A 2023 Tap blog claim of 1% capped at SAR 200 conflicts with SAMA text. — [Startupik](https://startupik.com/saudi-payment-gateway-fees-startups-2026/); [Moyasar FAQ](https://www.moyasar.com/en/resources/faqs) (points to sales for pricing)
- Geidea KSA: SoftPOS accepts mada, Visa, Mastercard on an Android smartphone with no extra hardware; onboarding with basic business info; activation "no more than a few days"; "quick and regular settlements" (no timeframe given). Geidea also has a "self-service kiosk" hardware page under its KSA site, but the page content returned only navigation text (no specs). — [Geidea SoftPOS](https://geidea.net/ksa/en/solutions/payments/softpos); [Geidea self-service kiosk page](https://geidea.net/ksa/en/solutions/hardware/self-service-kiosk)
- Nearpay (Saudi SoftPOS): turns NFC devices into payment terminals, lists mada network support; an IBS Intelligence article on its US$14m Series A tags kiosks and lists "phones, tablets, kiosks". Unattended-specific capability not confirmed. SoftPOS on consumer Android devices is not PCI-PTS UPT hardware, so suitability for outdoor unattended use is an open question. — [Nearpay features](https://nearpay.io/features); [IBS Intelligence](https://ibsintelligence.com/ibsi-news/saudi-fintech-nearpay-secures-14m-in-series-a-funding)
- PAX IM30 is an unattended Android SmartPOS (chip, mag-stripe, contactless) aimed at kiosks/vending; Ingenico notes outdoor unattended terminals must be PCI PTS UPT certified. No source found proving Geidea or a KSA acquirer certifies the IM30 for mada. — [PAX IM30](https://www.pax.us/products/unattended-self-service/im30/); [Cybersource IM30 docs](https://developer.cybersource.com/docs/cybs/en-us/pax-im30/activation/all/pax-im30/pax-im30/pax-im30-intro.html); [Ingenico blog](https://ingenico.com/en/newsroom/blogs/implementing-robust-outdoor-unattended-payment-terminals)
- Nayax: found only the UAE partnership (Network International, 2022) covering vending, kiosks, etc. No Saudi partner or mada support found. — [Zawya](https://www.zawya.com/en/press-release/companies-news/network-international-joins-hands-with-nayax-to-expand-uaes-unattended-self-service-retail-segment-iliqfqnb)
- PayTabs partnered with Nearpay for SoftPOS in the region. — [Arab News](https://arabnews.com/node/2454606/amp)
- E-payments reached 85% of total retail payments in 2025 per SAMA (relevance: cashless-only is commercially viable). — [SAMA news 1139](https://www.sama.gov.sa/en-us/mediacenter/news/pages/news-1139.aspx)

### Inferences
- Likely cheapest per-transaction route for a small operator is a bank/acquirer or licensed PSP merchant account with mada at ~0.7-0.8% (capped), versus gateway quotes that may be higher; negotiate per-volume. Because the Al Rajhi sheet penalizes terminals under SAR 15K monthly sales with a per-device fee, a low-volume kiosk should check this.
- Pay-by-QR-on-phone (user pays in a web page/app via a gateway with mada, Apple Pay, STC Pay) avoids certifying unattended card hardware, avoids vandalism/PCI-UPT cost, and still satisfies the MOMRAH "electronic payment" requirement. On-machine tap-to-pay adds convenience but needs a certified unattended reader and an acquirer that supports it.
- Cash: the MOMRAH text requires a clearly specified currency and refund capability if the service fails (section 3), which makes cash handling more burdensome; cashless-only appears viable given 85% e-payment share. This is my inference, not a sourced rule.

### Gaps
- No SAMA rule specific to unattended payment terminals/vending was found (the rulebook page I read was general POS circulars). Not confirmed whether mada requires specific certification for unattended readers.
- Actual published settlement times (T+1/T+2) for mada vs credit via each provider: not found.
- STC Pay / urpay merchant fees and acceptance terms for kiosks: not found. Apple Pay in KSA is processed via mada/Visa/MC rails; per-provider details not verified.
- Whether Geidea/Neoleap/SNB offer a mada-certified unattended reader and its price: not found. Hardware prices (IM30 etc.) in SAR: not found.
- Whether a correct MCC for print kiosks exists on bank rate sheets: not found.

## 2. Business registration (CR, activity codes, MISA, Monsha'at, costs)

### Takeaway
A commercial registration from the Ministry of Commerce is required to open a merchant account and municipal licence; fees reported are low (SAR 200/year main CR per two secondary sources, SAR 500 per one source - conflict). Foreign-investor (MISA) and ISIC-code specifics were not retrievable.

### Cited Findings
- Main CR issue/renewal fee SAR 200/year, branch CR SAR 100/year; late renewal fine SAR 1,000 — [Salla guide](https://help.salla.sa/en/article/get-commercial-registration/dabogzkc3oi967ha6xclbgup); [Qoyod operating costs 2026](https://www.qoyod.com/wp-content/uploads/2026/08/qoyod-operating-costs-en.pdf)
- Conflicting: Deel says SAR 500 to issue a sole-proprietorship CR — [Deel](https://www.deel.com/blog/sole-proprietorship-saudi-arabia/); contradicts the SAR 200 figure above.
- Sole proprietorship is open to Saudi and GCC nationals (secondary source) — [ExpatFocus](https://www.expatfocus.com/?p=25475)
- Ministry of Commerce start-a-business page (official; fee not extracted) — [mc.gov.sa](https://mc.gov.sa/en/Pages/Start-your-project.aspx)
- Kafalah: government-backed guarantee on SME bank loans; applications via partner banks or the Monsha'at-supervised portal; guaranteed SAR 13.9bn for 5,346 SMEs in 2024. Monsha'at also runs Mazaya (discounted services). — [Kafalah FAQ](https://kafalah.gov.sa/en/Help/FAQ/Pages/default.aspx); [Monsha'at programs](https://www.monshaat.gov.sa/en/node/6885); [Arab News on Kafalah](https://www.arabnews.pk/node/2619081/business-economy)

### Inferences
- A Saudi sole proprietorship or LLC is the realistic structure; CR cost is minor vs hardware and rent.

### Gaps
- ISIC activity codes for printing/self-service machines/vending: not found. MISA licensing for foreign owners and capital/fee requirements: not found. SVC and fintech sandbox details: not searched/found. Monsha'at fees/support specific to hardware kiosks: not found.

## 3. Municipal permits (MOMRAH/Balady self-service machine requirements)

### Takeaway
MOMRAH has an official "Self-Service Machine Requirements" (اشتراطات مكائن الخدمة الذاتية) adopted by Ministerial Decision 4400571788 dated 23/08/1445H (~3 March 2024). Non-food self-service machines explicitly include "photo printing/photography" and "electronic services", so a print kiosk falls under it. It sets licence documents, siting, technical and operating rules, but no fee amount is stated in the document.

### Cited Findings (all from the official document unless noted)
- Adopted by Ministerial Decision 4400571788, 23/08/1445H, under the Municipal Licensing Procedures Law (Royal Decree M/59, 23/9/1435H); effective from publication; scope covers all self-service machines except liquid gas. — [MOMRAH requirements PDF (Amana Madinah copy)](https://services.amana-md.gov.sa/DigitLibPanel/StaticFile/PdfFile//778d9ad0-62b4-4d54-ba91-165d1946490a.pdf)
- "Non-food self-service machines" are defined to include ATMs, parcel pickup, electronics repair/sale, photography, electronic services and other services. — same PDF (section 1.4)
- Licence requirements (2.1): licensing procedures per the municipal licensing law; valid municipal licence for the operating establishment; approval of the supervising authority before operation; lease/investment/ownership contract for the machine floor location; site sketch for vehicle-service machines; SASO quality certificate for the machine. — same PDF
- Siting (3.1): permitted in government facilities, private facilities, municipal incubators, malls/commercial centers/shops, public transport stations (as part of existing building); standalone buildings allowed in service centers and commercial streets; public parks/facilities and events listed under a separate class; banned: at traffic lights, directly on the outside edge of main/public roads, within 2 m of a heat source, near pollution sources; 75 cm from the curb for vehicle-serving machines; must leave 1 m of pedestrian clearance. (Gas stations: machines may be in the front setback of stations inside cities.) — same PDF
- Technical (4.2): conform to SASO IEC 60335-2-75 (vending/dispensing machines safety); machine floor area at least 1 m2; at least 15 cm from the back wall; interior lit while in service; no barriers around the machine other than car-protection posts; electrical wiring to SASO specs and earthing per SBC 401 (standalone buildings also SBC 201, 801 fire code). — same PDF
- Operating (5.1-5.3): no operation before municipal licence; machines must record all transactions and be able to print reports on request of regulators; display an operator sign with name, phone and address; display a QR code/sticker/screen showing licence data and complaint numbers; standalone machines need CCTV (except those inside an existing building); out-of-service notice required; electronic payment must be provided for machines that require payment (ATMs excepted); bilingual (Arabic/English) illustrated user guide; the currency used must be clear and requester's money must be refundable if service is not completed; periodic maintenance programs; operator cleans a 2 m radius at least daily; must restore the site after removal. — same PDF
- Okaz reported on the 2023 consultation draft that bans operating before licence and lists prohibited places/products (tobacco, energy drinks mentioned in headline); not applicable to print kiosks but confirms the licence-first rule. — [Okaz](https://www.okaz.com.sa/news/local/2131792) (page returned 403 to my fetch; snippet from search results only)
- Government tender booklets for self-service machines at municipal sites exist (Furas platform), which bind site-specific conditions — [Furas example](https://furas.momah.gov.sa/opportunity/attachment/94930135/مكينة بيع ساحة البلدية/pdf)

### Inferences
- A kiosk in a mall/office building needs: operator's municipal licence (activity: self-service machines), landlord lease, supervising-authority approval, SASO certificate for the machine (a possible hurdle for imported or custom-built enclosures), QR licence sticker and CCTV where standalone. Electronic payment is mandatory, which supports a cashless design.
- Which entity is the "supervising authority" for a print kiosk (possibly GCAM/media) is unclear.

### Gaps
- Fees for the municipal licence (varies by amanah/municipality), Balady portal steps and which activity code to pick: not found. Whether SASO certification applies to a custom-built kiosk and how it is obtained: not found. Whether the supervising authority for printing is the media regulator: not confirmed. Mall-specific/gas-station-specific landlord fees: not found.

## 4. ZATCA: VAT and e-invoicing (Fatoora)

### Takeaway
VAT is 15%; mandatory registration at SAR 375,000 annual taxable supplies (voluntary from SAR 187,500). E-invoicing Phase 2 is being rolled out in waves; Wave 25 (revenue over SAR 187,500 in 2022-2025) must integrate by 1 Feb 2027, so a new operator should plan to be Phase 2 compliant. Every B2C sale needs a simplified tax invoice with QR code; ZATCA's own guideline says it must be presented to the buyer in a printed copy, or, by agreement of the parties, in electronic/human-readable form, which is the hook for SMS/email/on-screen/QR receipts at a kiosk.

### Cited Findings
- Mandatory VAT registration above SAR 375,000; voluntary between SAR 187,500 and SAR 375,000; ineligible below 187,500 — [ZATCA FAQ 024](https://zatca.gov.sa:443/en/HelpCenter/FAQs/Pages/FAQ_024.aspx); [ZATCA eServices](https://zatca.gov.sa/en/eServices/Pages/eservices-002.aspx)
- Phase 2 simplified invoices: generated in XML or PDF/A-3 by an onboarded EGS, stamped with ZATCA CSID, QR code (9 tags TLV base64), "must be shared/presented to the buyer immediately in a printed copy" or, "upon the agreement between the transaction parties", in electronic format or any other human-readable format; reported to FATOORA in XML within 24 hours of generation. Phase 1 text is similar (printed copy, or electronic by agreement). Human-readable form includes PDF or printed with all required visible fields. — [ZATCA Detailed E-Invoicing Guideline v2 (May 2023)](https://zatca.gov.sa/en/E-Invoicing/Introduction/Guidelines/Documents/E-Invoicing_Detailed__Guideline.pdf) (sections 4.2.1-4.2.2)
- Wave 25: taxpayers with VAT-subject revenue above SAR 187,500 in 2022, 2023, 2024 or 2025; integration deadline 1 February 2027; ZATCA notifies at least six months ahead. Wave 24 (above SAR 375,000) deadline was 30 June 2026. — [ZATCA Wave 25](https://zatca.gov.sa/en/MediaCenter/News/Pages/Wave25-E-invoicing.aspx); [EY Wave 25](https://www.ey.com/en_gl/technical/tax-alerts/saudi-arabia-announces-25th-wave-of-phase-2-e-invoicing-integration); [KPMG](https://kpmg.com/us/en/taxnewsflash/news/2026/07/saudi-arabia-e-invoicing-mandatory-for-taxpayers-with-revenue-above-sar-187500.html) (sources differ on the Wave 24 band; Comarch/Sovos describe a 375k-750k band)
- E-invoicing applies to VAT-registered persons; the MOMRAH document also requires machines to log transactions (see section 3).

### Inferences
- Practical design: the kiosk backend (not the card terminal) acts as the EGS, issuing a ZATCA-compliant simplified invoice per job with QR, shown on the kiosk screen/printed on the job sheet and sent by SMS/email/link by prior agreement (accepted via kiosk terms/consent), and reported to FATOORA within 24 hours. Use a ZATCA-certified e-invoicing solution/API provider rather than building from scratch.
- No vending-specific exemption found; the "agreement between parties" clause is the compliance path for electronic delivery.

### Gaps
- No ZATCA statement specifically about vending/unattended machines found. ZATCA's list of approved EGS providers and their cost: not retrieved. Whether the kiosk must display the invoice at point of sale vs sending later: not specified in the text I read.

## 5. Data protection (PDPL, SDAIA) and cloud hosting

### Takeaway
User documents uploaded for printing are personal data when they contain identifiable information; the operator is a controller and must apply purpose limitation, minimal retention, security and breach notification. Draft amendments published Oct 2026 (consultation closed 5 Nov 2026) would require in-Kingdom storage of personal data, so host in KSA (Google Cloud Dammam, Oracle Jeddah/Riyadh, Microsoft Saudi region from Nov 2026).

### Cited Findings
- PDPL Implementing Regulations and Transfer Regulation became enforceable 14 September 2024; transfers abroad allowed under conditions (minimum necessary, risk assessment, Saudi SCCs or certificates, adequacy). — [Clyde & Co](https://www.clydeco.com/en/insights/2023/09/saudi-arabia-issues-implementing-regulations); [King & Spalding](https://www.kslaw.com/insights/articles/international-personal-data-transfers-under-saudi-arabias-data-protection-law); [CMS](https://cms.law/en/are/legal-updates/new-sdaia-rules-and-guidelines-published-as-ksa-s-personal-data-protection-framework-is-now-enforceable) (via search summaries)
- Draft amendments to the Implementing Regulations (consultation to 5 Nov 2026): Art. 23 would require controllers to store personal data within KSA (transfers still allowed under the rules); breach notification to SDAIA within 72 hours without a harm threshold; DPO required where core activities involve large-scale monitoring or sensitive data; mandatory registration in the National Register of Controllers for controllers whose core activities require processing personal data or that transfer data abroad; Arabic privacy notices. No general retention period proposed. Status: proposal, final text not confirmed. — [Clyde & Co, Oct 2026](https://www.clydeco.com/es/insights/2026/10/sdaia-publishes-draft-amendments-to-the-pdpl); [Akin](https://www.akingump.com/print/v2/content/1137625/saudi-data-and-ai-authority-proposes-amendments-to-implementing-regulations-of-the-pdpl-10-key-proposed-changes.pdf)
- Cloud regions: Google Cloud Dammam (me-central2) GA; Oracle Jeddah (me-jeddah-1) and Riyadh (me-riyadh-1) live; Microsoft Saudi Arabia East region announced available November 2026; AWS Saudi region committed (US$5.3bn, 2024) but not listed live as of July 2026 snapshot. — [Microsoft Aug 2026](https://news.microsoft.com/source/emea/2026/08/microsoft-announces-saudi-arabia-east-datacenter-region-will-be-available-in-november-2026/); [vision2030.ai regions snapshot](https://vision2030.ai/sectors/technology/saudi-arabia-cloud-regions/) (secondary)

### Inferences
- Design: auto-delete uploaded files after printing (minutes to 24 h), encrypt in transit/at rest, store in KSA region, publish Arabic/English privacy notice with consent at upload, avoid storing document content in logs. Retention for invoices (ZATCA record-keeping) differs from document-content retention.

### Gaps
- Exact PDPL penalties, mandatory retention/deletion periods and the registration fee were not retrieved. Whether print-job documents are "sensitive data" depends on content (e.g. IDs, medical). Final adoption status of the amendments unknown.

## 6. Content regulation (GCAM/Ministry of Media), print-shop licensing, anti-counterfeiting

### Takeaway
I could not establish whether a media licence is needed for a self-service photocopy/print kiosk. This is the least-resolved area.

### Cited Findings
- The Law of Printed Materials and Publication (Royal Decree M/32, 3/9/1421H, 2000) governs printing/publishing and is administered by the media authority; no text found that licenses document photocopying specifically. — [WIPO Lex](https://www.wipo.int/wipolex/en/legislation/details/8491); [Saudipedia](https://saudipedia.com/ar/نظام-المطبوعات-والنشر-في-السعودية)
- The GAMR (General Authority for Media Regulation) FAQ has a question on "activities required to obtain printing licences" but the answer was not accessible (site did not resolve for me). — [GAMR FAQ](https://gamr.gov.sa/en/faqs)
- The MOMRAH document names a "supervising authority" whose approval is required before operating; for printing it could be the media regulator, unconfirmed. — [MOMRAH PDF](https://services.amana-md.gov.sa/DigitLibPanel/StaticFile/PdfFile//778d9ad0-62b4-4d54-ba91-165d1946490a.pdf)

### Inferences
- Photocopy/print shops usually hold a municipal licence under the commercial-activities scheme; ask GAMR and the municipality in writing whether an unattended print kiosk needs a media licence, and plan terms of use and filtering for official-document forgery (IDs, certificates, banknotes).

### Gaps
- No source on media licence need, prohibited-content restrictions or counterfeiting duties for print kiosks. Not searched: Civil Defense (SCDF) kiosk requirements.

## 7. Civil Defense and safety, Saudization, incentives

### Takeaway
Electrical/fire safety is addressed in the MOMRAH requirements (SASO electrical standards, SBC 401/801 for standalone buildings); no separate Civil Defense kiosk rule was found. Nitaqat: for very small employers, sources conflict; the most recent (Tamimi, Sept 2026) says small entities under six employees must employ at least one Saudi.

### Cited Findings
- MOMRAH electrical/fire clauses — see section 3. — [MOMRAH PDF](https://services.amana-md.gov.sa/DigitLibPanel/StaticFile/PdfFile//778d9ad0-62b4-4d54-ba91-165d1946490a.pdf)
- Nitaqat: Tamimi (22 Sept 2026) says the small-entity exemption was removed, applying Nitaqat to all entities, with entities under six employees not required to employ more than one Saudi; Astrolabs similarly: up to 5 employees, minimum 1 Saudi; older rule exempted fewer than 10. — [Tamimi](https://www.tamimi.com/news/saudi-arabias-2026-2027-saudisation-overview/); [Astrolabs](https://astrolabs.com/business-growth/how-the-nitaqat-saudization-program-works) (not verified against an MHRSD text)
- Incentives: Kafalah guarantees, Monsha'at Mazaya (see section 2).

### Inferences
- A solo Saudi owner with no employees likely satisfies the small-entity rule; confirm via Qiwa.

### Gaps
- Civil Defense requirements, fintech sandbox/SVC eligibility, and Monsha'at hardware-startup grants: not found.
