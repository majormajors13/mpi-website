import type { LunaHistoryRecord } from "./evidence";

export const lunaHistory: LunaHistoryRecord[] = [
  {
    id: "foundation",
    label: "v0.1–v0.5.5",
    eraTitle: "Foundation",
    status: "Historical",
    problem:
      "Establish a modular, local-first assistant foundation capable of safely growing beyond basic conversation.",
    change:
      "The scope grew from a basic modular agent into a governed local tool platform.",
    result:
      "The v0.5.5 source marks the architecture and authoring freeze. It does not establish installed-app acceptance.",
    learned:
      "Extensibility needs explicit authority and safety boundaries before capability growth.",
    deliveredScope: [
      "Core local agent/API and persistence foundations",
      "Authentication and application-stability infrastructure",
      "Governed tool execution with sandboxing, approvals, capability controls, and auditability",
    ],
    deviation:
      "The foundation expanded from conversation into persistence, protected routes, settings, prompts, uploads, and governed tool execution.",
    developmentIssues: [
      "Tool authority and side-effect risk",
      "Persistence and session stability",
      "Need for explicit architecture boundaries before broader expansion",
    ],
    resolutions: [
      "Centralized tool registry and risk taxonomy",
      "Workspace sandbox, approval loop, and audit logging",
      "v0.5.5 architecture and authoring freeze",
    ],
    metrics: { productionLoc: 6009, testLoc: 865, pytestCollected: null },
    metricsNote:
      "Physical LOC at v0.5.5 (c032972), measured with the same rules as v2.1. A pytest collection total at this revision could not be verified.",
  },
  {
    id: "stable-core",
    label: "v0.6–v1.0",
    eraTitle: "Interaction & Stable Core",
    status: "Historical",
    problem:
      "Transform LUNA from an architecture-focused foundation into a stable interactive text-and-voice system.",
    change:
      "Voice integration increased the need for fallback behavior and runtime stabilization.",
    result:
      "The tagged v1.0 core had text and optional speech paths. This is not evidence of device-level voice acceptance.",
    learned:
      "Optional rich interaction should degrade gracefully without destabilizing the core.",
    deliveredScope: [
      "Interactive personas, streaming controls, and inspection workflows",
      "Speech capture, transcription, synthesis, playback, and voice profiles",
      "Core runtime hardening and fallback behavior",
    ],
    deviation:
      "Interaction work added optional voice engines and a sidecar. LUCID is covered in the next era.",
    developmentIssues: [
      "Optional voice-engine dependencies",
      "Voice sidecar and session reliability",
      "Performance and release stability",
      "The retained v1.0 source check records a failed test job",
    ],
    resolutions: [
      "Optional voice isolation and fallback behavior",
      "Hardened sessions, streaming, CI, and runtime paths",
      "Stable v1.0 core endpoint",
    ],
    metrics: { productionLoc: 18818, testLoc: 3923, pytestCollected: null },
    metricsNote:
      "Physical LOC at v1.0.0 (f4a9297), measured with the same rules as v2.1. A pytest collection total at this revision could not be verified.",
  },
  {
    id: "knowledge-era",
    label: "v1.1–v1.5",
    eraTitle: "Research, Knowledge & Planning",
    status: "Historical",
    problem:
      "Extend LUNA from interaction into structured research and higher-order reasoning workflows.",
    change:
      "Research routing expanded into LUCID, durable knowledge organization, and explicit goal planning.",
    result:
      "LUNA gained durable research and knowledge tools and a proposal-only Planner backend. This checkpoint did not deliver a Planner workspace or operator UI.",
    learned:
      "Research becomes reusable only when evidence, knowledge, and planned action have explicit boundaries.",
    deliveredScope: [
      "Structured research and research journaling",
      "Knowledge Vault",
      "Planner backend for goals, plans, tasks, and a Decision Journal",
      "LUCID cognitive workflows and proposal-only links between systems",
    ],
    deviation:
      "The Planner backend could produce proposals. This checkpoint did not deliver a Planner workspace or operator UI.",
    developmentIssues: [
      "Evidence and provenance structure",
      "Coordination across Research, Vault, and planning",
      "Continued subsystem hardening; the retained v1.5 test job was not green",
    ],
    resolutions: [
      "Structured research artifacts and journals",
      "Dedicated Vault organization and inspection",
      "Proposal-first Planner Goal Engine",
    ],
    metrics: { productionLoc: 55298, testLoc: 26351, pytestCollected: null },
    metricsNote:
      "Physical LOC at v1.5 completion (115863c), measured with the same rules as v2.1. A pytest collection total at this revision could not be verified.",
  },
  {
    id: "identity-security",
    label: "v1.6–v1.7",
    eraTitle: "Identity & Security",
    status: "Tagged source milestone",
    problem:
      "Add multi-user identity, workspace scope, onboarding, and secure account access.",
    change:
      "Basic identity work broadened into formal security and administrative hardening.",
    result:
      "The tagged source added scoped multi-user access control. A user-facing rollout was not verified.",
    learned:
      "Identity is not complete until tenancy, session lifecycle, auditability, and administrative authority are distinct.",
    deliveredScope: [
      "Users, workspaces, memberships, and scoped sessions",
      "Password and configurable OAuth authentication",
      "Session revocation, signed OAuth state, and authentication audit records",
      "Durable platform administration separated from workspace ownership",
    ],
    deviation:
      "Identity expanded into explicit tenancy, session-lifecycle, audit, and platform-administration boundaries.",
    developmentIssues: [
      "OAuth trust boundaries",
      "Session revocation and cache safety",
      "Separating ownership from platform administration; retained test and bootstrap jobs did not pass",
    ],
    resolutions: [
      "Signed state and explicit scope gates",
      "Revocable sessions and append-only authentication audits",
      "Separate platform-admin authority and routes",
    ],
    metrics: { productionLoc: 61580, testLoc: 30043, pytestCollected: null },
    metricsNote:
      "Physical LOC at v1.7.0 (482b463), measured with the same rules as v2.1. A pytest collection total at this revision could not be verified.",
  },
  {
    id: "governed-business",
    label: "v1.8–v1.9.5",
    eraTitle: "Governed Business & Hardening",
    status: "Tagged source milestone",
    problem:
      "Extend LUNA into evidence-aware business analysis and governed revenue-oriented planning without unsafe autonomous execution.",
    change:
      "The scope remained deliberately backend-first and emphasized governance over autonomous execution.",
    result:
      "The tagged source could draft governed business and revenue plans, not execute live revenue workflows. A user-facing rollout was not verified.",
    learned:
      "Business automation should begin with reviewable evidence-backed proposals rather than hidden side effects.",
    deliveredScope: [
      "Evidence-linked Business Assistant analysis",
      "Typed revenue, site, workflow, and automation drafts",
      "Proposal-only orchestration across Planner and Vault",
      "Provenance, citation, deduplication, export, and readiness hardening",
    ],
    deviation:
      "This milestone covered reviewable backend drafts, not a customer-facing interface or live execution.",
    developmentIssues: [
      "Provenance and citation integrity",
      "Tenant and authentication scope regressions",
      "Duplicate outputs and accidental side effects",
      "Stable export and ingestion boundaries; retained test and bootstrap jobs did not pass",
    ],
    resolutions: [
      "Typed evidence-linked artifacts",
      "Proposal-only gates and scope regression tests",
      "Deterministic provenance, deduplication, and stable JSON seams",
    ],
    metrics: { productionLoc: 67758, testLoc: 32986, pytestCollected: null },
    metricsNote:
      "Physical LOC at v1.9.5 (41c11a8), measured with the same rules as v2.1. A pytest collection total at this revision could not be verified.",
  },
  {
    id: "v2-closure",
    label: "v2.0",
    eraTitle: "Windows Release Candidate",
    status: "Tagged release candidate",
    problem:
      "Reconcile accumulated v1.x capabilities into a coherent, installable, operator-facing product and close release-critical architecture gaps.",
    change:
      "v2 became an integration and productization release rather than a new collection of backend subsystems.",
    result:
      "The v2.0.0 tag exists. Source records show an integrated UI and Windows packaging. Clean-machine acceptance, signing, and the owner’s release decision were not verified for this checkpoint.",
    learned:
      "Release closure is primarily the work of reconciling authority, lifecycle, interfaces, and packaging—not relabeling inherited features as new.",
    deliveredScope: [
      "Canonical v2 application shell and route inventory",
      "End-to-end UI integration of inherited Research, Knowledge, Planning, Business, LUCID, ingestion, and graph systems",
      "Authoritative schema, runtime, storage, concurrency, and crash-consistency behavior",
      "Cookie-only sessions, passkeys, first-owner bootstrap, and account/admin hardening",
      "Windows launcher, WebView2 host, private runtime, installer, backup/restore, and an acceptance test pipeline",
    ],
    deviation:
      "The release focused on integrating and hardening inherited systems instead of presenting them as new v2 subsystems.",
    developmentIssues: [
      "Architectural drift and duplicate authority",
      "Previously backend-only capabilities",
      "Installed-runtime and desktop lifecycle failures",
      "Concurrency and schema consistency",
      "Authentication and onboarding suitable for packaged use",
      "Retained CI: Windows runtime and smoke jobs passed, but the Test step failed",
    ],
    resolutions: [
      "Canonical route and API ownership",
      "Alembic-only schema authority and atomic locking",
      "Operator-facing workflow reconciliation",
      "Supervised launcher, native host, installer, and release validation",
      "Browser-session and bootstrap redesign",
    ],
    metrics: { productionLoc: 110234, testLoc: 51927, pytestCollected: null },
    metricsNote:
      "Physical LOC at v2.0.0 (4166dce), measured with the same rules as v2.1. A pytest collection total at this revision could not be verified.",
    checkpointVersion: "2.0.0",
  },
  {
    id: "v2-1-windows",
    label: "v2.1",
    eraTitle: "Private Windows Release",
    status: "Complete for private Windows use",
    problem:
      "Turn the v2.0 prerelease into an installable Windows build that can be identified, tested, and recovered without relying on the development checkout.",
    change:
      "Made the installed application the acceptance target. Reconciled launcher and runtime provenance, hardened backup and restore, and verified the key workflows inside the native Windows host.",
    result:
      "Accepted for private Windows use after isolated clean-install testing and a green source check run. This is not a public download.",
    learned:
      "Passing source checks is not enough. The installed app must identify its build, preserve working behavior, and reject unsafe restore targets.",
    deliveredScope: [
      "Clean Windows install, first-owner sign-in, and local chat persistence after restart",
      "Knowledge, Graph, and Review Inbox flows in the installed app",
      "Exact-source citations in the native host, with sign-in required",
      "Backup and restore safeguards plus launcher lifecycle checks",
    ],
    deviation:
      "The finish line was deliberately private Windows use. Phone access, multi-device sync, voice quality, and public distribution remain separate tracks.",
    developmentIssues: [
      "Installed builds could diverge from the source being tested",
      "Packaging could retain a stale or missing optional voice worker",
      "Restore and citation behavior needed proof in the installed host",
    ],
    resolutions: [
      "Validated the runtime and launcher together in an isolated clean install",
      "Added packaging checks for the optional voice worker while preserving the existing voice engine",
      "Verified exact citation targets and confirmed restore refused corrupt backups or nonempty targets",
    ],
    metrics: { productionLoc: 125639, testLoc: 71881, pytestCollected: 2930 },
    metricsNote:
      "Measured at the accepted private Windows source revision (2ddca232). LOC counts physical lines in tracked Python, web, native, installer and shell source, including blanks and comments. Test source lives under tests/; fixtures, dependency and build-output directories are excluded. Earlier chapters use their original audits. Pytest is the Windows collection total, not a pass count.",
  },
  {
    id: "v2-2-intake",
    label: "v2.2",
    eraTitle: "Intelligent Intake",
    status: "Complete for private Windows use",
    problem:
      "Make imported conversations and notes useful inside LUNA without treating imported material as automatically trusted.",
    change:
      "Added review and filing workflows for imported chat archives and Obsidian vault content.",
    result:
      "The private Windows candidate passed clean-install and upgrade checks and was installed for daily use. This was not a public release.",
    deliveredScope: [
      "Chat archive import with reviewable filing suggestions",
      "Obsidian vault intake and saved notes in the workspace",
      "Scoped review, approval, and reversal for filing decisions",
    ],
    deviation: "Intake and review shipped before broader preference learning.",
    developmentIssues: [
      "Imported material needed scope controls and a reversible filing workflow",
      "Source checks did not prove the packaged migration was safe",
    ],
    resolutions: [
      "Kept filing decisions reviewable and reversible",
      "Verified the exact private Windows candidate in clean-install and upgrade tests",
    ],
    metrics: { productionLoc: 129500, testLoc: 76140, pytestCollected: null },
    metricsNote:
      "Physical LOC at the private v2.2 source checkpoint, counted with the same rules as v2.1. The pytest collection total is not reported here.",
  },
  {
    id: "v2-2-5-library",
    label: "v2.2.5",
    eraTitle: "Library Reliability",
    status: "Complete for private Windows use",
    problem:
      "A normal reload could bring back the older sidebar instead of preserving the Library.",
    change:
      "Corrected WebView asset revalidation so the current Library survives a normal reload.",
    result:
      "Verified a clean install and upgrade of the private Windows candidate. The daily app kept the Library and existing saved notes after a normal reload.",
    learned:
      "A forced refresh can hide a cache bug that still affects everyday use.",
    deliveredScope: [
      "Obsidian-style Library sidebar in the daily Windows app",
      "Normal-reload recovery without requiring a hard refresh",
      "Preserved existing saved notes during the tested upgrade",
    ],
    deviation:
      "Startup tuning, voice polish, and iPhone verification were kept separate. No public installer is offered.",
    developmentIssues: [
      "Cached shell assets could restore the wrong sidebar",
      "An upgrade needed to preserve the existing Library, not just render a fresh one",
    ],
    resolutions: [
      "Revalidated the affected WebView assets on normal reload",
      "Verified clean installation, upgrade, and retained Library state",
    ],
    metrics: { productionLoc: 130850, testLoc: 76953, pytestCollected: null },
    metricsNote:
      "Physical LOC at the exact v2.2.5 private Windows source checkpoint, counted with the same rules as v2.1. The pytest collection total is not reported here.",
  },
  {
    id: "v2-3-context",
    label: "v2.3",
    eraTitle: "User & Context Intelligence",
    status: "Complete for private Windows use",
    problem:
      "Make local context useful for answers without trusting every retained note or guessing unknown personal details.",
    change:
      "Expanded context routing and review-only retrieval; separated general knowledge, personal clarification and evidence-based research.",
    result:
      "Private Windows clean-install and upgrade acceptance passed for the exact 586-file engineering candidate; source remains private.",
    learned:
      "More relevant context is valuable only when uncertainty and provenance stay visible.",
    deliveredScope: [
      "Scoped note search and context-aware routing",
      "General knowledge and research fallback with evidence boundaries",
      "Native speech recovery with a longer startup grace period",
    ],
    deviation:
      "Public distribution, physical phone voice acceptance and broader crawling are separate from the verified Windows milestone.",
    developmentIssues: [
      "Answers needed to distinguish personal context from general knowledge",
      "Cold voice initialization could exceed the original readiness window",
    ],
    resolutions: [
      "Verified review-only retrieval and scoped context handling",
      "Extended startup grace and verified installed native recovery",
    ],
    metrics: {
      productionLoc: 132529,
      testLoc: 78171,
      pytestCollected: null,
    },
    metricsNote:
      "Physical LOC at private Windows source c80f81b, using the established source categories and fixture exclusions. 71 focused interface checks passed; no full pytest collection total was verified.",
  },
  {
    id: "v2-4-coding",
    label: "v2.4",
    eraTitle: "Coding Agent & Measurable Intelligence",
    status: "Complete for private Windows use",
    problem:
      "Advance from context retrieval toward supervised coding, planning, and measurable improvements.",
    change:
      "Added benchmark history, recommendation review, governed coding workflows and clearer LUCID summaries.",
    result:
      "Private Windows qualification recorded 3,541 Python passes, four skips and 471 interface checks; the daily installation followed with backup protection.",
    learned:
      "A passing feature suite does not establish independent coding-agent parity.",
    deliveredScope: [
      "Scoped coding and repository audit foundations",
      "Benchmark history and comparison for supported tasks",
      "Reviewable recommendations, permission cards and LUCID summaries",
    ],
    deviation:
      "General autonomous code execution and Codex-level equivalence were not established.",
    developmentIssues: [
      "Uncertain recommendations and unsafe automatic actions",
      "Test fixtures and runtime behavior needed independent validation",
    ],
    resolutions: [
      "Owner review and scoped authority enforced",
      "Retained benchmark history and isolated package acceptance",
    ],
    metrics: {
      productionLoc: 142723,
      testLoc: 82901,
      pytestCollected: null,
    },
    metricsNote:
      "Physical LOC at private Windows source 77faa56, using the established source categories and fixture exclusions. 3,541 regression passes, four skips and zero failures; test-only corrections retained. These are run results, not a collection count.",
  },
  {
    id: "v2-5-knowledge",
    label: "v2.5",
    eraTitle: "Knowledge Organization & Ranking",
    status: "Complete for private Windows use",
    problem:
      "Turn an accumulating collection of notes into an organized, navigable knowledge base.",
    change:
      "Integrated permanent Library hierarchy, learned folder suggestions, semantic retrieval, duplicate review and evidence-linked graph connections.",
    result:
      "Private Windows qualification recorded 3,621 Python passes, five skips and 472 interface checks; installation retained notes, chats and settings.",
    learned:
      "A meaning match is a candidate for review, not evidence that it answers the question.",
    deliveredScope: [
      "Permanent Obsidian-style Library with retained notes and archived chats",
      "CPU-based meaning search alongside exact matching",
      "Reviewable duplicate detection, folder recommendations and graph relationships",
    ],
    deviation:
      "Semantic matches and suggested links are not automatically trusted or filed.",
    developmentIssues: [
      "Large archives slowed retrieval and made all-note views noisy",
      "Related-looking passages could be mistaken for answers",
    ],
    resolutions: [
      "Indexed retrieval and an explicit meaning-search option",
      "Reviewed organization decisions, provenance and original preservation",
    ],
    metrics: {
      productionLoc: 146635,
      testLoc: 85460,
      pytestCollected: null,
    },
    metricsNote:
      "Physical LOC at private Windows source e4c6a0f, using the established source categories and fixture exclusions. 3,621 regression passes, five skips, zero failures; 472 interface checks. These are run results, not a collection count.",
  },
  {
    id: "v2-6-workflows",
    label: "v2.6",
    eraTitle: "Playbooks & Background Work",
    status: "Complete for private Windows use",
    problem:
      "Carry approved work across interruptions while keeping the interface simple and decisions visible.",
    change:
      "Added versioned playbooks, scoped reminders, resumable drafts, a bounded approved background check and supervised-learning evaluation in the Decision Journal.",
    result:
      "Private Windows qualification recorded 3,733 Python passes, five skips and 515 interface checks. Six packaged browser workflows and clean installation, upgrade and recovery passed; daily installation retained existing data.",
    learned:
      "Continuity requires recoverable actions, pinned plan revisions and explicit permissions, not hidden autonomy.",
    deliveredScope: [
      "Editable, owner-reviewed playbook versions and resumable drafts",
      "Explicit reminder confirmation and bounded approved background checks",
      "Decision Journal activity, supervised lessons and evaluation history",
    ],
    deviation:
      "Background execution remains bounded; independent assistant-level task success and physical iPhone acceptance are not established.",
    developmentIssues: [
      "Interrupted writes could duplicate tasks or revive stale work",
      "Voice startup and mobile feedback needed clearer recovery",
    ],
    resolutions: [
      "Idempotent recovery and expiry, cancellation and revocation fences",
      "Restored response reactor, clearer attachment feedback and longer dictation readiness budget",
    ],
    metrics: {
      productionLoc: 149690,
      testLoc: 87775,
      pytestCollected: null,
    },
    metricsNote:
      "Physical LOC at private Windows source 4532896, using the established source categories and fixture exclusions. 3,733 regression passes, five skips, zero failures; 515 interface checks. These are run results, not a collection count.",
  },
  {
    id: "v2-7-integrations",
    label: "v2.7",
    eraTitle: "Secure Computer & Repository Integrations",
    status: "In private development",
    problem:
      "Enable useful external resource access without granting an assistant unrestricted computer or account authority.",
    change:
      "Private development extends project-bound file and repository inspection with exact GitHub reads, bounded status watches, connection controls, approvals, revocation and restore safety.",
    result:
      "A private Windows candidate passed clean installation and upgrade checks with 1,183 backend tests, 420 subtests and 556 interface checks. A later source checkpoint passed 14 focused repository-watch tests and 564 interface checks; it is not yet packaged. Version 2.6 remains the daily build. Broader live integrations, combined package qualification and physical iPhone acceptance are still open. No public release; v2.8 media work remains design-only.",
    learned:
      "A connector is only as trustworthy as its verified scope, readback and ability to deny an unsafe action. Passing tests is not proof of general autonomy.",
    deliveredScope: [
      "Exact file metadata and Git HEAD diagnostics; one authorized GitHub file independently matched byte for byte",
      "Project-bound connection controls, stale approval blocking, revocation and restore safety",
      "Bounded public repository status watch verified on fictional metadata through desktop and mobile-sized Chromium; no live polling claimed",
    ],
    deviation:
      "Version 2.6 remains the daily build. Broader live integrations, safe write and recovery paths, final combined package qualification and physical iPhone acceptance remain open. No public release; v2.8 media work remains design-only.",
    developmentIssues: [
      "Changed resources and stale permission grants could violate scope",
      "A read-only Lead Desk transport needed to reject write requests even with a valid fictional write grant",
    ],
    resolutions: [
      "Rechecked owner, project, file identity and approval generation",
      "Disabled stale approvals, invalidated grants on restore, and verified read-only transport denial before the network with a fictional TLS provider",
    ],
    metrics: {
      productionLoc: null,
      testLoc: null,
      pytestCollected: null,
    },
    metricsNote:
      "No stable LOC or full collection count yet. In addition to the packaged and source checks above, 40 neighboring and 22 focused Lead Desk regressions passed (20 overlap); fictional provider readback stayed unchanged. These are scoped tests, not commercial certification or general task success.",
  },
];
