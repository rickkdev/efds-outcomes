export const SOURCE_DOC = 'https://docs.google.com/document/d/1--ndbqCy7cA1Uy6u3Iia-pY16i61xKfRmnJJDzz-XSg/edit?usp=sharing';
export const AI_SLIDES = 'https://docs.google.com/presentation/d/1QfwhKfH7ZOs1EMZHFfR2OCBtWahRhgTERxWYBoNji44/edit';
export const WALLET_NOTES = 'https://docs.fileverse.io/document/hGrpD3TH1pasTFLjHbEBkt#k=nIuWHw0jcmFqheDRxdyTEw5rPPVwH3bOcs8cb_d3oQ4';
export const FORMAL_MEETING = 'https://notes.granola.ai/d/f630928a-462d-4cf6-847f-fc998dc12b82';
export const FUTURE_VIDEO = 'https://drive.google.com/file/d/18lt5E9PMLLmKqEH2qrwzSeC0YKv6YlyL/view';
export const MEDIA = {
  "presentation-developer-tooling": { title: "Security Developer Tooling", filename: "presentation-developer-tooling.mp4", src: "assets/media/presentation-developer-tooling.mp4", poster: "assets/media/presentation-developer-tooling-poster.jpg", preview: "assets/media/presentation-developer-tooling-preview.mp4", captions: "assets/media/presentation-developer-tooling.vtt", sourceUrl: "https://drive.google.com/file/d/1WdaJ81M0e-ujQCb6FgVArurQ3lYeThzg/view", excerpt: "00:30–00:55", description: "A 25-second presentation highlight. A live deployment inventory helps teams see their dependencies and answer whether an incident affects them." },
  "presentation-opsec": { title: "OpSec & Human Security", filename: "presentation-opsec.mp4", src: "assets/media/presentation-opsec.mp4", poster: "assets/media/presentation-opsec-poster.jpg", preview: "assets/media/presentation-opsec-preview.mp4", captions: "assets/media/presentation-opsec.vtt", sourceUrl: "https://drive.google.com/file/d/1tFjRInzBKf1oDy8Ahk2opK0VTcBGfVXy/view", excerpt: "00:59–01:24", description: "A 25-second presentation highlight. Review the people, policies, and everyday operations behind a protocol, with evidence and clear accountability." },
  "presentation-formal-verification": { kind: "source", title: 'Smart Contract Security & Formal Verification', filename: "presentation-formal-verification.mp4", poster: "assets/media/presentation-formal-verification-poster.jpg", sourceUrl: "https://drive.google.com/file/d/1aiA2hljE2BUmmJ_Dk7zPSNbWcNi0Z72x/view", description: 'A proof is only useful when its specification captures the behavior people intended.' },
  "presentation-ai-security": { title: "AI × Security", filename: "presentation-ai-security.mp4", src: "assets/media/presentation-ai-security.mp4", poster: "assets/media/presentation-ai-security-poster.jpg", preview: "assets/media/presentation-ai-security-preview.mp4", captions: "assets/media/presentation-ai-security.vtt", sourceUrl: "https://drive.google.com/file/d/1fcBmCsjeHRVdx1M6NTId52xErpqVRfWj/view", excerpt: "00:55–01:20", description: "A 25-second presentation highlight. Evaluate autonomous AI auditors on fresh code, then use a human audit informed by their findings as the reference." },
  "presentation-wallet-security": { kind: "source", title: 'Wallet & Transaction Security', filename: "presentation-wallet-security.mp4", poster: "assets/media/presentation-wallet-security-poster.jpg", sourceUrl: "https://drive.google.com/file/d/1HBWq58_4AcP_p9Ift6Wtubxs-fGJkJB5/view", description: 'Explore proofs that a transfer follows a private policy without exposing sensitive rules and roles. The table assignment is provisional.' },
  "presentation-future-threats": { kind: "source", title: 'Future Threats', filename: "presentation-future-threats.mp4", poster: "assets/media/presentation-future-threats-poster.jpg", sourceUrl: "https://drive.google.com/file/d/18lt5E9PMLLmKqEH2qrwzSeC0YKv6YlyL/view", description: 'A fictional 2027 scenario asks how Ethereum and its applications could respond when the network splits.' },
  "presentation-bug-bounties": { kind: "source", title: 'Bug Bounties in the Age of AI', filename: "presentation-bug-bounties.mp4", poster: "assets/media/presentation-bug-bounties-poster.jpg", sourceUrl: "https://drive.google.com/file/d/1mnToZQwKRkGxfZeaEQ7Xew8sRUF7EvSp/view", description: 'Help reviewers find valid reports as AI makes submissions cheaper and expert triage remains costly.' },
  aftermovie: { title: 'One minute at the summit.', captions: 'assets/media/aftermovie.vtt', captionLabel: 'English', captionsDefault: true, filename: 'the-work-continues.mov', src: 'assets/media/aftermovie.mp4', poster: 'assets/media/aftermovie-poster.jpg', description: 'A rhythmic minute inside the Ethereum Forward Defense Summit. Real voices, summit impressions, and jazz. Music: “George Street Shuffle” by Kevin MacLeod (<a href="https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1300035" target="_blank" rel="noreferrer">incompetech.com</a>), licensed under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>. Music excerpt edited and tempo adjusted for this film.' },
  take1: { title: 'It’s going to get worse.', filename: 'hot-take-01.mov', preview: 'assets/media/preview-1.mp4', src: 'assets/media/hot-take-1.mp4', poster: 'assets/media/hot-take-1-poster.jpg', description: 'Michael, in conversation with Austin Griffith, on the need to focus on off-chain security.' },
  take2: { title: 'The number one use for 7702 is sweeper contracts.', filename: 'hot-take-02.mov', preview: 'assets/media/preview-2.mp4', src: 'assets/media/hot-take-2.mp4', poster: 'assets/media/hot-take-2-poster.jpg', description: 'A summit interview on wallet security and account spending policies. The quoted claim is the speaker’s opinion.' },
  take3: { title: 'Let’s sort out our OpSec.', filename: 'hot-take-03.mov', preview: 'assets/media/preview-4.mp4', src: 'assets/media/hot-take-4.mp4', poster: 'assets/media/hot-take-4-poster.jpg', description: 'An operational-security conversation from the summit, interviewed by Austin Griffith.' }
};
export const PRESENTATIONS = {
  "developer-tooling": { media: "presentation-developer-tooling", takeaway: "Know your state.", summary: "A live deployment inventory helps teams see their dependencies and answer whether an incident affects them." },
  "opsec": { media: "presentation-opsec", takeaway: "Make operational assurance visible.", summary: "Review the people, policies, and everyday operations behind a protocol, with evidence and clear accountability." },
  "formal-verification": { media: "presentation-formal-verification", takeaway: "Start with trustworthy specifications.", summary: "A proof is only useful when its specification captures the behavior people intended." },
  "ai-security": { media: "presentation-ai-security", takeaway: "Show us what AI missed.", summary: "Evaluate autonomous AI auditors on fresh code, then use a human audit informed by their findings as the reference." },
  "wallet-security": { media: "presentation-wallet-security", takeaway: "Time to intervene. A way to exit.", summary: "Explore account policies, transaction delays, and recovery alongside a private policy proof demo.", assignment: "Recording attribution remains provisional" },
  "future-threats": { media: "presentation-future-threats", takeaway: "When the internet breaks.", summary: "A fictional 2027 scenario asks how Ethereum and its applications could respond when the network splits." },
  "bug-bounties": { media: "presentation-bug-bounties", takeaway: "Cheap submissions. Expensive triage.", summary: "Help reviewers find valid reports as AI makes submissions cheaper and expert triage remains costly." }
};
const notes = { label: 'Summaries & recommendations', href: SOURCE_DOC };
export const TABLES = [
  {
    slug: 'developer-tooling', name: 'Security Developer Tooling', short: 'Know your state.', color: 'blue', symbol: '⌘', tagline: 'You cannot protect what you cannot see.', status: 'An inventory to investigate',
    intro: 'A live map of what a protocol has deployed, what it depends on, and where a new incident could reach.',
    problem: 'A few familiar contract addresses are not a complete picture of a deployed system. During an incident, teams need a reliable answer to “Are we affected?”',
    proposals: [ ['Start with what is known', 'Use known contracts, tokens, and treasuries as starting points. Follow deployers, factories, proxies, and their relationships.'], ['Map behavior and dependencies', 'Inspect deployed behavior, maintain an on-chain inventory, and connect the estate to a severity-ranked threat model.'], ['Make the map useful in an incident', 'Expose evidence, freshness, and unresolved relationships so responders can distinguish a confirmed dependency from a guess.'] ],
    nextSteps: [ 'Compare existing inventory tools against a manually reconciled deployment inventory for one chain and three volunteer protocols.', 'Record missed assets, false ownership links, stale relationships, and the time needed to answer one incident question.', 'Build only a demonstrated gap, such as exportable discovery with provenance or protocol-specific recovery context.', 'Continue if at least two teams identify a consequential unmet need and the prototype improves an incident exercise.' ],
    caveats: ['Ownership and interaction are different. Discovery must account for indirect dependencies and upgrades.', 'The source notes overlap with Forta Risk’s advertised capabilities. Those descriptions were not independently tested.', 'A graph alone does not establish complete coverage. Maintaining the inventory must cost less than the uncertainty it removes.'], sourceNote: 'Presentation C7650 · 00:30–03:40. Continuation steps are source-document recommendations, not presenter commitments.', sources: [notes]
  },
  {
    slug: 'opsec', name: 'OpSec & Human Security', short: 'Security is human.', color: 'orange', symbol: '◎', tagline: 'Make operational security visible and accountable.', status: 'Start with the review standard',
    intro: 'An evidence-based way to review how organizations actually operate, with clear accountability for the assessment.',
    problem: 'Technical controls cannot tell the whole story. Treasury operations, workspaces, policies, and training all shape an organization’s security.',
    proposals: [ ['Review the organization', 'Assess treasury operations, workspaces, policies, and training through a repeatable evidence and review workflow.'], ['Make assessments interpretable', 'The table discussed on-chain attestations, grades from multiple assessors, and potential transaction-system integration.'], ['Align incentives', 'Financial stakes for assessors were discussed alongside transparency and avoiding a single central assessor.'] ],
    nextSteps: [ 'Define an evidence checklist and a precise scope for each review.', 'Record reviewer identity, evidence date, expiry, and a revocation process.', 'Pilot the review workflow before introducing financial stakes for assessors.', 'Use attestations to describe reviewed controls, with explicit limitations.' ],
    caveats: ['An organizational review does not certify that every transaction is safe.', 'Staking creates unresolved questions about responsibility and disputed failures.', 'Exact certification names and integration details are unclear in the recording.'], sourceNote: 'Presentation C7655 · 00:59–02:45 and 03:24–05:49. The evidence-first continuation is a source-document recommendation.', sources: [notes]
  },
  {
    slug: 'formal-verification', name: 'Smart Contract Security & Formal Verification', short: 'Prove the right thing.', color: 'purple', symbol: '∀', tagline: 'A correct proof starts with the right specification.', status: 'A public-good priority',
    intro: 'A reviewed library of security properties that connects human intent to executable checks and real examples.',
    problem: 'A specification can be formally valid and still omit the requirement that matters. The challenge is deciding whether it captures the intended behavior.',
    proposals: [ ['Begin with human intent', 'Write readable requirements, decompose them into smaller properties, and validate their translation into formal statements.'], ['Test the specifications too', 'Use mutation testing and checks involving negated invariants to challenge an existing specification.'], ['Reuse carefully', 'Categorize behaviors such as transfers and deposits. Use historical exploits and their fixes as examples, while testing whether specification blocks compose safely.'] ],
    nextSteps: [ 'Create 5–10 reviewed properties for one narrowly defined contract family.', 'Pair each with plain-language intent, assumptions, a vulnerable example, a corrected example, and an executable invariant.', 'Ask two independent teams to apply the examples using their existing testing tools.', 'Check combinations explicitly and fund ongoing curation. Continue when teams reuse the material and understand its assumptions.' ],
    caveats: ['Passing a property suite does not establish that every relevant requirement has been captured.', 'Individually useful properties are not automatically sufficient when combined.', 'The source recommends integration with existing test infrastructure, including Recon, rather than another general testing engine.'], sourceNote: 'Presentation C7653 · 01:06–04:48 and 05:08–07:54. Supplemented by the 24 November follow-up meeting with Thomas Marchand. The reviewed-library pilot is a separate continuation recommendation.', sources: [{ label: 'Follow-up meeting notes · 24 November', href: FORMAL_MEETING }, notes]
  },
  {
    slug: 'ai-security', name: 'AI × Security', short: 'Show us what AI missed.', color: 'green', symbol: '✳', tagline: 'Finding a bug ≠ completing an audit', status: 'A proposed study',
    intro: 'A competition on a new private codebase, followed by a human audit that can use every AI finding. Measure discovery honestly.',
    problem: 'A plausible vulnerability report can be checked. What an autonomous audit missed is harder to establish. Prior exposure, different projects, and changing systems make comparisons difficult.',
    proposals: [ ['Use fresh, private code', 'A willing project hosts a bounded competition. Multiple participants use autonomous AI agents to submit time-bounded reports. Proprietary pipelines may participate without mandatory agent releases.'], ['AI first, then humans', 'All AI reports are submitted before the human audit starts. The host audit team sees every AI finding. Its final validated audit becomes the reference for measuring AI discovery.'], ['Validate before scoring', 'The host validates reports and deduplicates root causes. Report coverage by severity, precision, run cost, and reviewer effort for triage.'], ['Publish a study', 'Ask how well autonomous agents audit unseen code, which validated issues they miss, and whether their reports alone could have replaced the human audit on this engagement.'] ],
    nextSteps: [ 'Secure one fresh-code partner, a neutral organizer, and funded independent adjudication.', 'Agree on the environment, compute and time budgets, permitted human involvement, disclosure, autonomy checks, and submission rules.', 'Require reports to explain affected code, impact, preconditions, attacker capabilities, trust assumptions, and evidence.', 'Run one evaluation and release adjudicated results when disclosure permits. Continue only with consistent adjudication and a pipeline of suitable projects.' ],
    caveats: ['The final audit is a reference, not exhaustive ground truth. Humans and AI can both miss vulnerabilities.', 'The human audit is informed by the AI reports. It is not a blind competitor.', 'Host incentives, reputation risk, triage funding, prizes, and autonomy enforcement remain unresolved.', 'Changing codebases and participants prevent strict comparisons between rounds. This is a proposed study, not completed results.'], sourceNote: 'Presentation C7654 · 00:55–01:35 and 02:13–04:29. Supplemented by the supplied eight-slide AI × Security deck and its sequential study format. The table organizers said a proposal for concrete follow-up would be shared; that proposal is not included here.', sources: [{ label: 'AI × Security presentation', href: AI_SLIDES }, notes]
  },
  {
    slug: 'wallet-security', name: 'Wallet & Transaction Security', short: 'Time to intervene.', color: 'pink', symbol: '⌑', tagline: 'Time to intervene. A way to exit.', status: 'Account policies to explore',
    intro: 'Account policies that give users time to stop a transaction, preserve a recovery route, and explore private proof of compliance.',
    problem: 'Protective rules can also freeze funds. The table explored who can cancel, who executes delayed transactions, and how users can leave.',
    proposals: [ ['Give users time to respond', 'Explore account-level timelocks and notifications for pending transactions. The notes suggest a 24-hour delay for policy changes.'], ['Keep an exit route', 'Define guardian cancellation rights without creating deadlocks. An exit kit could send funds to allowlisted addresses.'], ['Make enforcement explicit', 'Identify on-chain guarantees, off-chain dependencies, and who submits transactions after a delay.'], ['Prove a private policy', 'The existing presentation transcript describes rules, roles, and signatures as inputs to a proof that a transfer follows a policy. OCR and visual inspection identify SP1 in the projected guest program. Its implementation and security guarantees have not been independently verified.'] ],
    nextSteps: [ 'Specify a policy with delay, notification, cancellation, execution, and exit behavior.', 'Exercise guardian deadlocks, unavailable executors, and recovery without trapping funds.', 'Obtain and reproduce the SP1 demo repository, using the code readback to check the private and public inputs.', 'Reproduce one treasury policy and evaluate privacy, proving cost, and integration overhead.' ],
    caveats: ['The notes are brainstorming, not a validated design. Delays expose pending activity and conflict with fast execution.', 'Off-chain services can introduce trust and availability dependencies. Permissionless execution remains an open question.', 'The projected code identifies SP1, but the complete implementation has not been recovered or rerun. Speaker attribution and the relationship between the recovery discussion and proof demo remain provisional.'], sourceNote: 'Wallet table notes supplied by Rick, read in Fileverse, plus full presentation C7649 and OCR with visual inspection of its projected code. The demo readback is linked below. Next steps are proposed continuation work.', sources: [{ label: 'Wallet table notes', href: WALLET_NOTES }, { label: 'Wallet demo code readback', href: 'assets/wallet-demo-readback.txt' }, notes]
  },
  {
    slug: 'infrastructure', name: 'Protocol & Infrastructure Security', short: 'A missing piece.', color: 'blue', symbol: '⌁', tagline: 'Leave room for the original evidence.', status: 'Source material needed',
    intro: 'This table belongs in the archive. Its substantive presentation has not yet been identified in the supplied material.',
    problem: 'No substantive recording can be confidently assigned to this table. The unmatched clip is not evidence of its proposals.',
    proposals: [ ['Preserve the coverage gap', 'C7652 is a 45-second clip with only “Okay, test” and “Thank you” recoverable amid background voices. No topic or recommendation can be attributed to it.'], ['Keep related work separate', 'Future Threats covers consensus, finality, connectivity, and protocol pause behavior. Those topics are relevant here, but do not establish this table’s independent outcomes.'] ],
    nextSteps: [ 'Identify the original presentation, slides, or participant notes.', 'Confirm its table assignment before publishing an outcome summary.', 'Assess continuation proposals once there is substantive evidence.' ],
    caveats: ['No independent build recommendation is supported for this table yet.', 'An unmatched table must not be assigned the unintelligible clip by elimination.'], sourceNote: 'Coverage gap explicitly documented in the supplied presentation summaries.', sources: [notes]
  },
  {
    slug: 'future-threats', name: 'Future Threats', short: 'When the internet breaks.', color: 'yellow', symbol: '☄', tagline: 'It is 2027, and it is a bit bleak', status: 'A resilience thought experiment',
    intro: 'A Moon L2. A Mars L2. Agent swarms attacking nodes. Every Ethereum client is 100 million lines of autoresearched vibe code. Then the internet splits.',
    problem: 'What happens to Ethereum consensus, and to applications such as Lido and Aave, when connectivity fragments into disconnected regions for an unknown amount of time?',
    proposals: [ ['Simulate the break', 'Explore different internet partitions, disrupted finality, and broken consensus on real Ethereum nodes. Show transaction replay attacks and compare cases and potential solutions.'], ['Explore backup connectivity', 'Investigate supernodes that help with alternate consensus using satellites and alternate peer-to-peer radio networks. These are brainstorming proposals, not validated designs.'], ['Test replay and oracle failures', 'On forks sharing a chain ID, a signed transaction may be replayed if its nonce and balance permit. Explore frozen oracle prices, thin local markets that are easier to manipulate, and divergent prices for the same collateral.'], ['Protect wallet users', 'Distinguish an unreachable RPC from a reachable RPC with impaired finality. If the wallet can connect, show prominent warnings discouraging trading and most activity.'], ['Rehearse application responses', 'Aave-like applications could pause through their multisigs when oracle prices diverge. A geographically distributed multisig may need presigned pause transactions if its signers cannot communicate.'], ['Plan for degraded operation', 'Moon and Mars L2s may need to buffer settlement while local sequencers keep ordering transactions. Withdrawal and forced-inclusion windows would need to outlast outages. Lido could fail to report until consensus repairs.'] ],
    nextSteps: [ 'Build a scenario pack covering different partition durations, replay attacks, finality, and consensus outcomes.', 'Run a wallet exercise that distinguishes connection loss from impaired finality.', 'Run a protocol pause exercise across disconnected regions, including signer availability and oracle failure.', 'Test assumptions on isolated real-node networks before investing in regional infrastructure.' ],
    caveats: ['The 2027 setting is a fictional scenario for the exercise, not a forecast.', 'Alternate consensus, supernodes, and pause mechanisms require further threat modeling. Backup relays can become targets and points of failure, so independent operators matter. The PDF’s simulator claim has not been independently verified here.', 'The full local original was machine-transcribed and contains uncertainty. Names and garbled technical details have been omitted.'], sourceNote: 'Presentation C7651, supplemented and corrected with the supplied Future Threats notes and PDF. Suggested exercises are continuation recommendations.', sources: [{ label: 'Watch the original presentation', href: FUTURE_VIDEO }, { label: 'Future Threats scenario PDF', href: 'assets/future-threats.pdf' }, { label: 'Supplementary transcript with uncertainty markers', href: 'assets/future-threats-retranscript.txt' }, notes]
  },
  {
    slug: 'bug-bounties', name: 'Bug Bounties in the Age of AI', short: 'Less noise. More signal.', color: 'orange', symbol: '⌕', tagline: 'Cheap submissions. Expensive decisions.', status: 'The first product pilot',
    intro: 'A better triage workflow that helps reviewers find valid reports without closing the door to legitimate researchers.',
    problem: 'Generating submissions has become cheaper. Determining whether a report is in scope, reproducible, original, and severe still takes expert time.',
    proposals: [ ['Make the rules clear', 'Publish explicit scope, severity, and payout guidance. Offer templates or skills that align reports with the program’s requirements.'], ['Improve intake and triage', 'Use a two-stage submission workflow with dedicated triage capacity. The table also discussed an adjustable fee for escalation.'], ['Preserve researcher access', 'Keep any fee experiment separate from the core workflow. Fees might reduce noise, but can also discourage valid reports and newcomers.'] ],
    nextSteps: [ 'Build structured intake, scope checks, isolated proof reproduction, evidence capture, duplicate detection, and a reviewer queue inside an existing workflow.', 'Recruit two protocol teams. Replay roughly 50–100 historical reports with independently confirmed outcomes and hidden labels.', 'Compare reviewer handling time, valid high-severity escalations, and reviewer corrections. Then run alongside live triage without controlling decisions.', 'Proposed continuation gate: at least 30% lower median reviewer time, no known valid high-severity report incorrectly filtered in the evaluation set, and both teams requesting continued use.' ],
    caveats: ['Final severity and rejection decisions stay with reviewers during a pilot.', 'The proposed sample cannot establish a real-world miss rate.', 'Another report template alone is unlikely to be enough. Manual corrections and existing platform capabilities can erase the benefit.', 'The pilot and thresholds are analysis in the source document, not presenter commitments or demonstrated demand.'], sourceNote: 'Presentation C7656 · 01:34–02:26 and 02:45–07:12. Triage assistance is the source document’s recommended first product experiment.', sources: [notes]
  }
];

const PRESENTATION_DETAILS = {
  "developer-tooling": {
    "recording": "C7650",
    "chapters": [
      {
        "start": 30,
        "title": "Know your state",
        "body": "The presentation asks for a live map of a protocol's on-chain estate, its dependencies, and the threats attached to them. The problem is operational: teams can know a few familiar addresses without knowing everything they have deployed."
      },
      {
        "start": 73,
        "title": "Discover dependencies before an incident",
        "body": "The speaker describes teams tracing connected protocols reactively after an exploit. An up-to-date inventory would let responders investigate exposure before an incident and answer whether a new exploit affects their protocol."
      },
      {
        "start": 104,
        "title": "Start with addresses, then discover the rest",
        "body": "Seed discovery with known contracts, tokens, treasuries, and Safes. Read the live chain and follow deployers, factories, and proxies to find contracts missing from the original list. AI orchestration is proposed as an aid to that discovery."
      },
      {
        "start": 174,
        "title": "Turn the inventory into a threat model",
        "body": "Inspect what the discovered contracts do, connect their dependencies, and produce a threat model ranked by severity. Include both what the protocol relies on and what relies on it. The intended outputs are a maintained inventory and an actionable account of exposure."
      }
    ],
    "outcomes": [
      "The table presented a discovery workflow with two outputs: an on-chain inventory and a severity-ranked threat model.",
      "The recording describes a proposal. It does not demonstrate a complete discovery tool or establish its accuracy.",
      "The practical handoff is an incident question: can a team use the map to identify which assets and dependencies are affected? The comparative pilot below is suggested continuation work."
    ]
  },
  "opsec": {
    "recording": "C7655",
    "chapters": [
      {
        "start": 0,
        "title": "The missing incentive to do operational security",
        "body": "The presenters argue that organizations underinvest in the people and processes behind their contracts. They frame the problem as accountability and incentives, rather than a lack of known operational-security practices."
      },
      {
        "start": 60,
        "title": "Define what an assessment covers",
        "body": "A proposed certification standard covers organizational domains such as treasury operations, workspaces, policies, and training. The table discusses publishing on-chain attestations that a review has taken place. The recording does not make every domain or certification name clear."
      },
      {
        "start": 100,
        "title": "Connect evidence to transaction decisions",
        "body": "The group explores whether transaction-validation systems could use organizational attestations. This remains an integration idea with differing views in the room. A reviewed organization and a safe individual transaction are distinct claims."
      },
      {
        "start": 193,
        "title": "Independent assessors and financial responsibility",
        "body": "The speakers ask who pays for assessments and how to avoid one company controlling the checklist. They describe multiple security companies issuing ratings and potentially staking money against assessments. The criteria for disputed failures and financial consequences remain unresolved."
      },
      {
        "start": 310,
        "title": "Transparency, accountability, and incentives",
        "body": "The closing argument is that familiar off-chain controls need visible evidence and responsibility. The proposed rating and attestation system is a way to make those practices legible to other participants."
      }
    ],
    "outcomes": [
      "The table produced an organizational-assurance proposal involving review standards, attestations, independent ratings, and possible assessor stakes.",
      "The presenters explicitly describe the design as unfinished. The recording contains no implemented standard, agreed staking mechanism, or demonstrated transaction integration.",
      "A review workflow with scope, dated evidence, expiry, and revocation is the recommended starting point below. It is a continuation recommendation, not an announced program."
    ]
  },
  "formal-verification": {
    "recording": "C7653",
    "chapters": [
      {
        "start": 60,
        "title": "Can we trust the specification?",
        "body": "The group identifies the central problem as the specification itself. A proof can establish a formal statement while leaving an important human requirement unstated. The table splits the work into creating better specifications and evaluating existing ones."
      },
      {
        "start": 134,
        "title": "Decompose human intent",
        "body": "Start with a human-readable description of the system, then break high-level goals into smaller requirements and invariants. The speaker uses deposit safety as an example. The process should remain understandable enough for people to challenge its assumptions."
      },
      {
        "start": 254,
        "title": "Review the translation into formal statements",
        "body": "Translate the smaller properties into the project's formal notation. AI can assist, but the presentation retains human validation of that translation and calls for iteration and outside review. A stronger prover does not settle whether the original requirement was correct."
      },
      {
        "start": 309,
        "title": "Challenge existing specifications",
        "body": "The second group discusses readability, completeness, mutation testing, and negating invariants to test a specification. These techniques ask whether the specification rejects deliberately broken behavior and whether its requirements leave important cases uncovered."
      },
      {
        "start": 409,
        "title": "Reuse examples and test composition",
        "body": "Transfers and deposits recur across protocols. Historical exploits, patched implementations, and existing invariant tests could supply reusable specification examples. The group ends with an open question: properties that work separately may not remain sufficient when combined."
      }
    ],
    "outcomes": [
      "The table produced a specification-development cycle and a set of methods for reviewing existing properties.",
      "A reusable collection of properties is a proposed public-good direction. The recording does not present a finished library or prove that its components compose safely.",
      "The continuation plan below turns that direction into a small reviewed set with vulnerable and corrected examples, executable checks, and explicit assumptions."
    ]
  },
  "ai-security": {
    "recording": "C7654",
    "chapters": [
      {
        "start": 45,
        "title": "Finding one bug and finding every bug are different tasks",
        "body": "The speaker distinguishes a verifiable individual finding from the harder claim that an audit has found everything relevant. The evaluation question is what an autonomous AI auditor misses, rather than whether it can produce a plausible report."
      },
      {
        "start": 134,
        "title": "Run a competition on fresh private code",
        "body": "The group proposes inviting agent builders to assess a new private codebase. Previously exposed code creates a risk that an agent has already encountered a vulnerability or its solution. Freshness and controlled access are conditions of the proposed study."
      },
      {
        "start": 174,
        "title": "Use the human audit as an informed reference",
        "body": "Participants submit agent reports, then the host carries out its human audit and triages the AI findings. Comparing validated issues can reveal omissions. The accompanying study format makes the human audit AI-informed, so it is not a blind head-to-head competition."
      },
      {
        "start": 195,
        "title": "Resolve incentives and repeatability",
        "body": "Agent builders have incentives to participate, including evidence about their products. Hosts face different incentives and reputational concerns. Suitable new code arrives opportunistically, and a codebase loses its freshness after use. New rounds therefore cannot be assumed directly comparable."
      }
    ],
    "outcomes": [
      "The presentation proposes a study format. It reports no completed competition, winning agent, discovery rate, or evidence that AI can replace a human audit.",
      "The intended result is an adjudicated comparison of autonomous findings against the final human audit, including what was missed.",
      "The detailed continuation plan includes rules, budgets, disclosure, report validation, and independent adjudication. Those are prerequisites and recommendations, not completed arrangements."
    ]
  },
  "wallet-security": {
    "recording": "C7649",
    "chapters": [
      {
        "start": 0,
        "title": "An exit route around policy deadlocks",
        "body": "The recording opens mid-discussion of an exit kit. The speaker connects timeouts and guardian cancellation to a risk of deadlock, and describes the exit route as a way around that problem. The clip does not contain the full preceding policy explanation."
      },
      {
        "start": 59,
        "title": "A private account-policy demonstration",
        "body": "A second speaker introduces a proof-based account-policy demonstration. The automatic transcript refers to a guest program and policy inputs. The talk moves from account recovery to proving that a transfer follows a policy without exposing every policy detail."
      },
      {
        "start": 78,
        "title": "Rules, roles, signatures, and a proof",
        "body": "The demonstration describes policy rules, role-specific signatures, and proof of correct execution. These are the elements that need to be checked against the actual implementation. OCR and visual inspection identify SP1, a signature input, and a Merkle role proof in the projected code. The recording does not establish the full security guarantees or integration cost."
      }
    ],
    "outcomes": [
      "The available clip supports two concrete topics: avoiding policy deadlocks through an exit route and demonstrating private policy compliance.",
      "The fuller discussion of delays, notifications, and guardian recovery comes from the separately supplied wallet notes. It should not be attributed entirely to this short recording.",
      "Table assignment remains provisional. A recoverable full source file establishes recording completeness, but does not establish the identity of every speaker or the correctness of the demo."
    ]
  },
  "future-threats": {
    "recording": "C7651",
    "chapters": [
      {
        "start": 17,
        "title": "A fictional future with a partitioned internet",
        "body": "The table chooses a network-wide disruption after considering other future threats. Its fictional setting includes Moon and Mars L2s and AI-heavy clients. The useful question is how Ethereum and its applications behave when disconnected regions cannot communicate for an unknown period."
      },
      {
        "start": 72,
        "title": "Finality and long-lived disagreement",
        "body": "The speaker introduces the role of stake participation in finality and asks how the length of an outage changes recovery. This is a scenario to investigate with real nodes, rather than a claim that every internet partition produces the same consensus outcome."
      },
      {
        "start": 133,
        "title": "Replay and broken price assumptions",
        "body": "The presentation considers signed transactions replayed across persistent forks and oracles that can no longer support one shared view of price. The supplied scenario notes add the consequences for thin local markets, collateral prices, and liquidation risk."
      },
      {
        "start": 190,
        "title": "Backup connectivity and regional operation",
        "body": "The table discusses special nodes with alternate communication technology and considers regional L2s under extreme isolation. These are brainstorming options. Their trust assumptions, operator independence, and behavior during reconnection need testing."
      },
      {
        "start": 294,
        "title": "Warn users and rehearse protocol pauses",
        "body": "Wallets should distinguish a failed RPC connection from a reachable chain with impaired finality. Applications may want to pause, but geographically separated multisig signers may be unable to coordinate. The discussion asks how a pause can be prepared before the network splits."
      }
    ],
    "outcomes": [
      "The table produced a resilience scenario and a set of failure modes spanning consensus, wallets, oracles, and application operations.",
      "Alternate links, regional systems, and prepared pause transactions are ideas for investigation. The recording does not validate them as safe solutions.",
      "The next useful artifact is an exercise that records partition duration, finality, replay conditions, signer availability, and application behavior. The proposed scenario pack below makes those questions testable."
    ]
  },
  "bug-bounties": {
    "recording": "C7656",
    "chapters": [
      {
        "start": 8,
        "title": "Cheap reports still require expensive decisions",
        "body": "The speaker describes an increase in submissions and the difficulty of keeping legitimate reports visible in the same queue as invalid ones. The bottleneck is deciding scope, impact, severity, and payment, even when producing a report is cheap."
      },
      {
        "start": 165,
        "title": "Make scope and payout reasoning legible",
        "body": "Protocols should maintain scope against deployed contracts and explain how they assess impact, severity, and rewards. The presentation also calls for records of decisions, so researchers can understand the program's reasoning."
      },
      {
        "start": 205,
        "title": "A two-stage path for noisy submissions",
        "body": "The table discusses preliminary triage followed by an escalation route. One idea is an adjustable fee when a report appears low quality but the researcher wants to insist on review. This is a proposed incentive mechanism, with access and fairness questions still open."
      },
      {
        "start": 300,
        "title": "Make triage part of engineering work",
        "body": "The speaker calls for allocating explicit engineering time to triage, rather than relying on whoever has spare time. Continuous ownership is intended to keep reports moving and reduce reactive handling."
      },
      {
        "start": 360,
        "title": "Assign responsibilities to each participant",
        "body": "Protocols publish their rules and reasoning. Platforms manage intake and can offer templates or agent skills. Researchers align their evidence with the program's scope. The closing recommendations combine clearer rules, manageable intake, and dedicated review capacity."
      }
    ],
    "outcomes": [
      "The table presented workflow changes for protocols, bounty platforms, and researchers. It did not demonstrate a working triage product or a measured reduction in workload.",
      "A fee-based escalation mechanism was discussed, but no fee level, appeal rule, or evidence of effectiveness was established.",
      "The assisted-triage pilot and success thresholds below are synthesis recommendations. They keep reviewer decisions in human hands and need evaluation before claims of benefit."
    ]
  },
  "infrastructure": {
    "recording": "C7652",
    "chapters": [],
    "outcomes": [
      "All eight expected presentation files are present locally and match the original inventory sizes. File coverage is complete; substantive table coverage is not.",
      "C7652 lasts about 45 seconds. Its recoverable content is microphone testing and thanks amid room noise. No independent Infrastructure proposal can be recovered from it.",
      "The correct handoff remains the original presentation, slides, or participant notes with confirmed attribution. Future Threats provides related material, but is a separate table."
    ]
  }
};
const TABLE_CONTEXT = {
  "wallet-security": {
    "intro": "The working notes and the recorded demo cover related but different parts of wallet security. The notes explore policy and recovery design. OCR and visual inspection of C7649 add concrete detail about the private-policy proof demo.",
    "sections": [
      {
        "label": "WORKING NOTES",
        "title": "The discussion began with the signing and policy problem",
        "paragraphs": [
          "The notes range across clear signing, post-quantum concerns, key storage, recovery, account delegation, transaction introspection, and native transaction assertions. They also mention FRAMES, Turnkey, Base, and SafeNet as reference points. These are discussion prompts, not evaluated product comparisons.",
          "The recurring question is where a protective policy should live: inside an account, in an off-chain service, or in a more general enforcement layer. The group asks what must be enforced on-chain and which intermediaries the design would introduce. It does not settle a final architecture."
        ]
      },
      {
        "label": "POLICY DESIGN",
        "title": "Give users a window to stop a transaction",
        "paragraphs": [
          "The table explores account-level timelocks and a delay on policy changes. The notes suggest a 24-hour delay for changing policies, but do not define a universal delay for every transfer. A pending action needs a notification channel so the user knows there is time to intervene.",
          "The discussion asks where the pending transaction waits, whether a separate buffer or mempool is involved, and how the design affects financial applications. A delay reveals pending activity and conflicts with a trader's need for fast execution. Those tradeoffs remain open."
        ]
      },
      {
        "label": "RECOVERY AND EXECUTION",
        "title": "A guardian must not be able to trap the account",
        "paragraphs": [
          "Guardian cancellation is useful only if the cancellation rules do not create an indefinite deadlock. The notes describe an exit kit that can move funds to allowlisted addresses. The recording opens with this connection between timeouts, guardian cancellation, and an escape route.",
          "Permissionless execution is another unresolved requirement. A delay expiring does not itself submit a transaction. The notes mention an off-chain indexer or another actor to trigger execution, then ask what trust and availability that actor adds. Recovery must still work when a guardian, notification service, or executor is unavailable."
        ]
      },
      {
        "label": "DEMO OCR AND VISUAL READBACK",
        "title": "What the SP1 policy demo actually shows",
        "paragraphs": [
          "The projected Rust code identifies an SP1 guest program. PolicyInput includes a roles root, a role, a transfer, a signature, and a Merkle proof. The displayed comments describe role membership using a leaf containing a signer and role, with sibling hashes up to the roles root.",
          "The guest reads the input, calls evaluate, rejects a failed policy evaluation, and commits ABI-encoded public values. A displayed comment says the signature and Merkle proof stay with the prover. The terminal labels the demo as private-policy transfer authorization and reports successful proof generation and verification.",
          "That establishes what was shown on screen. It does not independently establish the full privacy guarantees, replay protection, timelock behavior, on-chain enforcement, proving speed, or production readiness. The complete implementation has not been recovered or rerun. The proof demo should not be read as an implementation of every recovery idea in the notes."
        ]
      },
      {
        "label": "WHAT REMAINS TO DEFINE",
        "title": "Turn the policy ideas into an explicit account lifecycle",
        "paragraphs": [
          "A concrete follow-up would define proposal, notification, delay, cancellation, execution, policy update, and exit as separate actions. It would specify who can perform each action, what is enforced on-chain, and what happens if a required actor disappears. This is a continuation recommendation, not an agreed design."
        ]
      }
    ]
  },
  "ai-security": {
    "intro": "The eight-slide deck develops the roundtable idea into a proposed competition-based study of autonomous vulnerability discovery. The organizers also told Rick that a proposal for concrete follow-up work would be shared. That message records an intention; a finalized proposal or completed study is not supplied here.",
    "sections": [
      {
        "label": "PEOPLE LISTED IN THE SLIDES",
        "title": "A discussion across audit teams and protocol builders",
        "paragraphs": [
          "The deck lists Mohamad Mansouri, Harsh Methwani, Irene, Federico, Dominic, Rishad Yamnoor, Bhargava, Clement, and Josh K. The organizations listed alongside them include DeDaub, QuillAudits, Diligence, Safe, ChainSecurity, Octane Security, the Ethereum Foundation, Doppler, and Sigma Prime. The deck does not assign individual ownership of the proposed study."
        ]
      },
      {
        "label": "THE RESEARCH QUESTION",
        "title": "Measure omissions, not report volume",
        "paragraphs": [
          "The group separates three problems: unknown vulnerabilities an agent missed, convincing reports that are incorrect, and comparisons distorted by prior exposure or different codebases. A large number of reports does not establish a good audit.",
          "The slides use chess and an Elo-style comparison as motivation for measurement. The actual proposal is a bounded study on an unseen project, rather than a permanent leaderboard or a guarantee that every vulnerability was found."
        ]
      },
      {
        "label": "THE PROPOSED FORMAT",
        "title": "AI reports first, an informed human audit second",
        "items": [
          "Choose a new private codebase and invite multiple autonomous-agent participants.",
          "Set a bounded AI submission window. Participants submit reports; publishing their proprietary agent implementation is optional.",
          "Start the host's human audit after all AI reports have been submitted. Give the human team full access to the AI findings.",
          "Have the host validate the reports, resolve duplicate root causes, and produce the final validated audit.",
          "Compare each agent's validated findings with that final reference and publish the study when disclosure permits."
        ],
        "paragraphs": [
          "The order matters. The human audit is informed by the AI output, so the two are not blind competitors. The comparison asks which final findings the autonomous submissions already contained and what additional issues the human audit found."
        ]
      },
      {
        "label": "WHAT WOULD BE MEASURED",
        "title": "Coverage has a defined denominator",
        "paragraphs": [
          "The deck defines AI coverage as validated AI findings divided by all validated findings in the final audit. It asks for coverage by severity, the capability of the best autonomous systems on unseen code, and whether the submitted reports alone could have replaced the human audit for that engagement.",
          "The final audit is an empirical reference. Both humans and agents can miss vulnerabilities, so the ratio does not measure coverage of every vulnerability that exists. Precision, run cost, reviewer effort, and adjudication consistency are useful additional measures in the continuation plan."
        ]
      },
      {
        "label": "OPEN CONDITIONS AND FOLLOW-UP",
        "title": "The study still needs hosts, rules, and funded review",
        "paragraphs": [
          "Autonomy checks, submission rules, prizes, and funded adjudication remain to be finalized. Hosts face extra triage work and reputation risk. Suitable fresh private projects and willing hosts may be scarce.",
          "Once a codebase has been exposed, it cannot be assumed fresh for another round. Different projects, participants, and changing AI systems also prevent strict comparisons between rounds. The next concrete step is to turn the promised proposal into one agreed evaluation with a willing host. No study result or replacement claim is established yet."
        ]
      }
    ]
  },
  "future-threats": {
    "intro": "The local folder adds a separate Whisper retranscription dated 26 November 2026, with uncertain phrases explicitly marked. The scenario PDF supplies the clearest written outline of the exercise. Its fictional setting is 2027; the year is part of the scenario, not a forecast.",
    "sections": [
      {
        "label": "THE TABLE AND THE EXERCISE",
        "title": "Start with a world that no longer has one reliable network",
        "paragraphs": [
          "The PDF lists Adam of Exfun.app, Bogdan K and Yuri T of Lido, Anmol, Tomer G of Tomer Security, Josselin F of Aave, and George K of Consensys Diligence. Adam presents the group's discussion.",
          "The scenario combines Moon and Mars L2s, clients with 100 million lines of AI-produced code, and agent swarms attacking nodes. A cable cut, firewall, attack, or client failure then splits the network for an unknown period. The off-planet examples emphasize the difference between local ordering and settlement across long communication delays."
        ]
      },
      {
        "label": "CONSENSUS AND ASSET RISKS",
        "title": "A reachable chain can still be unsafe to treat as final",
        "paragraphs": [
          "The discussion asks which isolated regions can retain finality, how stake participation and penalties change over time, and whether the split remains recoverable. The important variables are the stake distribution, connectivity, and duration of the partition. The archive does not treat every split as the same consensus failure.",
          "The PDF illustrates replay with one signed transfer broadcast on two forks sharing a chain ID. If the nonce, balance, and other validity conditions allow execution on both, the user can pay on both branches. A signature accepted locally is not evidence that the wider network agrees."
        ]
      },
      {
        "label": "ORACLES AND LENDING",
        "title": "The same collateral can have different prices on different islands",
        "items": [
          "A region without enough oracle participation can keep a stale price while outside markets move. Loans can look healthy until liquidations are too late.",
          "Thin local markets can make price manipulation cheaper. An application can read a distorted local price as if it represented a broader market.",
          "The same lending position can exist on both forks with different collateral valuations. The PDF asks how an attacker could borrow where that collateral appears most valuable."
        ],
        "paragraphs": [
          "These failures connect the network exercise to application losses. Restoring an RPC connection does not by itself resolve stale prices, disagreement about finality, or inconsistent positions."
        ]
      },
      {
        "label": "FOUR RESPONSE IDEAS",
        "title": "The table considered infrastructure, regional operation, wallets, and applications",
        "items": [
          "Backup relays: well-connected nodes could use satellite links or HF radio mesh to move consensus votes and headers over alternate paths. The table also identifies the danger of concentrating connectivity in targets that attackers can disable.",
          "Regional L2s: a local sequencer could keep ordering while settlement waits for L1 finality. Withdrawal and forced-inclusion windows would need to account for the outage.",
          "Wallets: show a clear finality warning and discourage trades, bridges, and large transfers when a split is detected. Distinguish an unreachable RPC from a reachable chain with impaired finality.",
          "Application circuit breakers: explore pausing lending and liquidations when prices go stale or finality is lost. The PDF contrasts this with a Lido reporting delay until finality returns."
        ]
      },
      {
        "label": "REHEARSAL AND EVIDENCE",
        "title": "Test the response before relying on it",
        "paragraphs": [
          "The presentation asks how a geographically distributed multisig could coordinate a pause when its own signers cannot communicate. Prepared pause transactions and independent regional responses are questions for an exercise, with their own authorization and replay risks.",
          "The PDF reports that a thin relay kept one chain in its simulator's split cases. No simulator code, configuration, or reproducible results were supplied, so the archive preserves that as a source claim. It does not establish that backup relays prevent forks in general.",
          "A useful exercise would record partition topology, duration, finality, oracle freshness, transaction replay conditions, signer availability, and application behavior before and after reconnection. That makes the table's questions testable without presenting the brainstorming as a validated resilience design."
        ]
      }
    ]
  },
  "formal-verification": {
    "intro": "The roundtable recording is supplemented by a 24 November follow-up meeting with Thomas Marchand. The meeting revisits the table, adds practical tooling workstreams, and records named follow-up actions. Statements about funding, readiness, and timeframes below are reports from that meeting, not independently verified project status.",
    "sections": [
      {
        "label": "HOW THE TABLE WORKED",
        "title": "Two groups approached the specification problem from different directions",
        "paragraphs": [
          "The meeting recap describes one group asking how to trust specifications, especially when code is AI-generated. The other asks how to create specifications semi-autonomously from existing or new code. The SAFE team is credited with methodology recommendations for in-house formal verification.",
          "The shared position is that AI will remain part of development. The proposed response is to make intended behavior explicit and use AI to help establish trust. The recording's practical cycle starts with readable intent, decomposes it into properties, validates the formal translation, and challenges the result through testing and review."
        ]
      },
      {
        "label": "SHARED CONCLUSION",
        "title": "A standard library of audited, composable specifications",
        "paragraphs": [
          "The meeting uses OpenZeppelin's implementation libraries as an analogy for a library of specifications. The goal is to reuse reviewed descriptions of behavior such as transfers and deposits, with clear assumptions and ways to check implementations against them.",
          "Participants connect this to interoperability, AI-assisted optimization, and writing code against an agreed specification. The ambition is a workflow in which generated implementations must satisfy the intended properties. A proof remains relative to those properties and assumptions; the meeting does not establish that a complete, safely composable library already exists."
        ]
      },
      {
        "label": "TOOLING WORKSTREAMS REPORTED IN THE MEETING",
        "title": "Modeling, faster proofs, and proof-quality analysis",
        "items": [
          "Verity addresses the modeling step. The meeting describes it as already funded and in development.",
          "Turboline addresses proof-generation speed, with Thomas's team working on it. Faster proofs would shorten the feedback cycle when developers change code or properties.",
          "A second Turboline workstream concerns automated proof-quality analysis. The meeting describes manual checks for vacuous or LLM-cheated proofs and sees potential to automate that review."
        ],
        "paragraphs": [
          "A proof-quality check asks whether a proof meaningfully establishes the intended claim. For example, a property can pass because its preconditions never occur or because the statement omits the behavior people wanted. Tooling must help developers inspect the claim and assumptions as well as the proof result."
        ]
      },
      {
        "label": "LONGER-TERM DIRECTIONS",
        "title": "Transaction assertions and verified off-chain compilation",
        "paragraphs": [
          "The meeting discusses a transaction-assertion proposal called \"Higota\" in the notes. It draws a comparison with Lighthouse on Solana and an ambition for trustless clear signing on Ledger. Thomas's team is described as having advocated this direction for two years and wanting to review the proposal early. At the time of the meeting, the notes say it was not yet on devnet. The proposal's exact name and current status are not independently confirmed here.",
          "A formally verified compiler for off-chain Rust or C code is another longer-term direction. The meeting reports better results on basic code than on heavily optimized builds. The aim is to preserve stronger guarantees when moving from source to executable behavior. This is a research direction, not a delivered compiler."
        ]
      },
      {
        "label": "EXPERIMENTAL TOOLING",
        "title": "Opt-in research jobs using otherwise unused AI capacity",
        "paragraphs": [
          "The notes describe an experimental \"token recycling\" tool that connects expiring Claude or Codex subscriptions to VMs running automated research tasks, including formal verification and optimization. Thomas's team reportedly built it, was not using it, and was open to sharing or collaboration.",
          "This is recorded as a separate experiment, not an agreed summit deliverable. The notes' claim about terms-of-service compliance has not been independently checked."
        ]
      },
      {
        "label": "FOLLOW-UP ACTIONS RECORDED ON 24 NOVEMBER",
        "title": "An article, scoped workstreams, and a possible grant",
        "items": [
          "Rick sends Thomas the event photo and media link for the article. The archive does not mark that action complete.",
          "Thomas writes a recap and practical guidance for in-house formal verification. The meeting records an end-of-year target as feasible.",
          "Thomas reviews the transaction-assertion proposal and sends bullet points with practical workstreams and rough timeframes. The notes mention 24 or 25 November as the requested timing for those bullets; delivery is not confirmed here.",
          "A priority idea is a developer tool that guides Web3 engineers through formal verification using their existing AI subscriptions. MetaMask and Aave are examples of intended engineering users, not confirmed partners.",
          "Rick matches the proposed workstreams against the call and explores potential Ethereum Foundation grant support. A possible grant is not an award or a funding commitment.",
          "Rick publishes a broader event summary covering the presentations and clips."
        ],
        "paragraphs": [
          "These actions describe the follow-up discussed in the meeting. They are separate from the archive's suggested specification-library pilot below and do not imply that the article, proposal, or tools have already shipped."
        ]
      }
    ]
  }
};
for (const table of TABLES) {
  table.presentationDetail = PRESENTATION_DETAILS[table.slug];
  table.context = TABLE_CONTEXT[table.slug];
}

export const TABLE_OVERVIEWS = [
  { slug: 'bug-bounties', lead: 'Eugene Mamin, Lido', summary: 'AI made reports cheap to write. Triage is still expensive.', points: ['Clearer rules on scope, severity, and payouts.', 'Two-stage submissions and dedicated triage capacity.', 'Templates and agent skills that shape reports to the program.', 'Keep fee experiments separate from the core workflow.'], next: 'Pilot assisted intake and reproduction with two protocol teams.' },
  { slug: 'formal-verification', lead: 'Ben and Thomas, Verity', summary: 'The proof is only useful if the specification says the right thing.', points: ['Start from plain-language intent and small properties.', 'Challenge specifications with mutation testing and negated invariants.', 'Build reusable properties for transfers and deposits.', 'Check whether properties compose safely.'], next: 'Scope practical workstreams with Thomas, publish in-house verification guidance, and develop reviewed specification examples.' },
  { slug: 'developer-tooling', lead: '@AugmentedMode, Blockaid', summary: 'Know the whole deployment, not just a few contract addresses.', points: ['Start from known contracts, tokens, and treasuries.', 'Follow deployers, factories, and proxies to find the rest.', 'Map dependencies and rank threats.', 'Answer “Are we affected?” quickly during an incident.'], next: 'Compare existing tools on three protocols. Build only what is missing.' },
  { slug: 'opsec', lead: 'Pablo Sabbatella, Opsek', summary: 'The people and processes behind a protocol need security too.', points: ['Review treasury operations, workspaces, policies, and training.', 'Make evidence, scope, and reviewer accountability visible.', 'Explore attestations from multiple assessors.', 'Test the review workflow before introducing financial stakes.'], next: 'Define an evidence checklist, review scope, expiry, and revocation process.' },
  { slug: 'ai-security', lead: '', summary: 'Finding a bug is one thing. Knowing what was missed is another.', points: ['Run a bounded competition on fresh, private code.', 'Submit AI reports before the human audit starts.', 'Let human auditors use every AI finding.', 'Validate and deduplicate reports before scoring.'], next: 'Coordinate one fresh-code evaluation with a willing project and independent judges.' },
  { slug: 'wallet-security', lead: 'polymutex and 0xMattmatt, Walletbeat', summary: 'Give users time to intervene and a way to exit.', points: ['Explore transaction delays, notifications, and cancellation.', 'Avoid guardian deadlocks and preserve recovery routes.', 'Clarify who executes transactions after a delay.', 'Inspect the SP1 policy demo and reproduce its signature and role checks.'], next: 'Specify and exercise one treasury policy, including cancellation, execution, and recovery.' },
  { slug: 'future-threats', lead: 'Adam Domurad', summary: 'What happens to Ethereum when the internet splits?', points: ['Explore impaired finality, forks, and transaction replay.', 'Test oracle failures and divergent local prices.', 'Warn wallet users when finality is impaired.', 'Rehearse protocol pauses across disconnected regions.'], next: 'Build a partition scenario pack and run wallet and protocol response exercises.' },
  { slug: 'infrastructure', lead: 'Marius van der Wijden, Ethereum Foundation', summary: 'This table’s source material is still missing.', points: ['No substantive recording has been confidently assigned.', 'Related Future Threats discussions are kept separate.', 'Outcomes need the original recording, slides, or participant notes.'], next: 'Identify and confirm the source material before publishing takeaways.' }
];

export const ROOM_SOURCE = 'https://efds-recap.vercel.app/#room';
