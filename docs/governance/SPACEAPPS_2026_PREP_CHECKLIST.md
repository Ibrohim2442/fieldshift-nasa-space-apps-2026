# NASA Space Apps 2026 · Field Shift team preparation

This is an event-planning worksheet, not a prebuilt competition submission. Fill it with the team and the selected event's Local Lead. The current FieldShift app/deck remains a research sandbox until the organizer confirms whether any existing solution code may be reused.

## Known official dates

- **28 October 2026:** complete challenge statements and resources are listed for release on the official Santiago local-event page. Check the selected event and challenge page for the actual package when it is released.
- **14–15 November 2026:** NASA Space Apps hackathon.
- The official global page lists project submission opening at **9:00 AM local time on 14 November** and closing at **11:59 PM local time on 15 November**. Confirm the selected event's schedule and time zone.
- The 2026 global page says participants must register for the challenge and choose an event to be eligible for Global Judging. Teams have a maximum of six members. Confirm exact participation and nomination rules against the current official pages.

Official references: [NASA Space Apps 2026 registration and submission schedule](https://www.spaceappschallenge.org/2026/) · [Field Shift challenge page](https://www.spaceappschallenge.org/2026/challenges/field-shift-adapting-farms-with-nasa-data/) · [Santiago 2026 pre-event guidance](https://www.spaceappschallenge.org/2026/local-events/santiago-dominican-republic/) · [Rohnert Park 2026 event guidance](https://www.spaceappschallenge.org/2026/local-events/rohnert-park/) · [2026 Participant Terms](https://www.spaceappschallenge.org/legal/).

## Fill in after selecting/registering for an event

- Selected Local Event or Universal Event:
- Local Lead contact / participant-channel link:
- NASA account registration confirmed:
- Challenge selected in the official platform:
- Team name / official Team URL / team ID:
- Team members (maximum six) and roles:
- Local judging date, duration, format, and language:
- Required repository, project-page, demo, video, or slide-deck formats:
- Official 2026 judging criteria / rubric link:
- Local Lead guidance on using pre-event research, mockups, or code:
- Can any existing FieldShift sandbox assets be reused? Written answer/date:

## 28 October · review the full challenge package

- Save the full official prompt and resources with retrieval date and source URLs.
- Extract each explicit need, user, outcome, required NASA/partner data source, and deliverable into a team-owned requirements table.
- Compare those requirements with the current research sandbox. Mark each item `supported`, `missing`, `not allowed to reuse`, or `needs mentor/SME review`.
- Choose a minimum demo path that can be implemented and explained during the event window. Do not assume the existing app is eligible as the event solution.
- Confirm evaluation criteria and submission format from the official event and challenge materials; the current judge brief's five-criterion crosswalk is rehearsal guidance, not a substitute for the 2026 rubric.

## Before the hackathon · preparation only

- Register, select the event, and form/join the official team.
- Assign provisional roles: challenge interpretation, NASA data/source audit, implementation, UX/storytelling, and submission lead. One person can cover multiple roles.
- Practice the tools on independent examples; review NASA dataset docs, units, resolution, dates, access requirements, and failure behavior.
- Rehearse a generic 60–90 second problem explanation and a blank demo run-through. Do not present prior work as developed during the event.
- Ask the Local Lead whether independently developed libraries, generic templates, or existing source code may be carried in. Record the answer before using them.
- Prepare clean version-control access, a blank project workspace, issue board, build tools, and a simple evidence log. Do not pre-populate these with an implementation intended for the challenge unless the event explicitly permits it.
- Keep the current FieldShift code as a research sandbox unless the selected Local Lead gives written guidance that carrying pre-event solution code into the event is allowed. Official Santiago and Rohnert Park 2026 event pages explicitly say the solution must be developed during the hackathon; the team has not selected an event, so those local instructions do not establish the rule for the team's location.
- Check the [2026 NASA Space Apps Participant Terms](https://www.spaceappschallenge.org/legal/) before submission. They require original challenge content to be freely available or OSI-licensed (NASA says original challenge content without a specified OSI license may be distributed under Apache 2.0); non-NASA code/data must be freely/publicly available or OSI-licensed, license documentation must be identified, and every source must be cited.
- The current app tree has no root `LICENSE` file. Do not silently choose a license for the team; record the copyright owner's decision and add the required license/third-party attribution documents only after the team confirms permitted reuse.
- The 1 October installed-package metadata audit found `react-leaflet@4.2.1` and transitive `@react-leaflet/core@2.1.0` declaring `Hippocratic-2.1`. A source recheck on 7 October confirmed those declarations in the exact upstream manifests and found no matching entry in the OSI approved-license catalog; this remains an unresolved compatibility question, not a legal determination. See the [7 October recheck](./NASA_SUBMISSION_LICENSE_RECHECK_2026-10-07.md) and the [1 October audit](./NASA_SUBMISSION_LICENSE_AUDIT_2026-10-01.md). A 141-package metadata inventory and [third-party notice draft](./THIRD_PARTY_NOTICES.md) are saved, but package-manager indexed reporting and license-text/provenance review remain open because the local pnpm store is incomplete.

## During 14–15 November · build and record the actual work

- At the official start, capture the time, team roster, challenge version, allowed tools/assets, and baseline repository commit.
- Turn the full statement into acceptance checks before coding; keep a visible owner for each check.
- Record NASA requests used: URL or collection, query/time, returned product/version, units, spatial/temporal scale, coverage, and errors. Never replace missing live data with unlabeled synthetic values.
- Keep a dated decision log for data interpretation, assumptions, limits, and changes prompted by mentor/team feedback.
- Reserve time for a clean build, user-flow check, short pitch, and the official submission fields before the local-time deadline.
- Before final submission, verify public links/access, credits, data citations, team details, challenge selection, required formats, and that the demo matches the uploaded source.
- Confirm the selected Local Event's pre-event code/research rules in writing, then complete the license and source-citation inventory for every code, dataset, image, font, and other solution material.

## Team feedback log

| Date/time | Who | Feedback or question | Evidence / design decision | Owner | Status |
|---|---|---|---|---|---|
|  |  |  |  |  |  |

## Current sandbox boundary

FieldShift contains pre-event application code, NASA source research, and pitch deck v14. Preserve it as a learning/reference sandbox. Until the selected event's Local Lead confirms whether any of it is reusable, do not describe it as the solution built during the 2026 hackathon or treat the current deck as final competition material. The current app has no root `LICENSE` file, the team has not chosen a license, and the mapping adapter license needs resolution. If reuse is not permitted, create the competition implementation in a clean workspace after the official start and use prior research only to the extent the event allows.
