---
workflow: "J-CONSENT"
milestone: "M1"
actor: "Content contributor, Applicant parent or guardian"
critical: "yes"
status: "proposed"
source: "PRD v1.0 section 11.2; features/m1-site-and-content.md F-016, F-015; features/m3.md F-072"
tags: [workflow, milestone/m1]
---
# J-CONSENT Student image consent is recorded and honoured

Milestone: M1. Actor: Content contributor, Applicant parent or guardian. Critical: yes. Status: proposed. Source: PRD v1.0 section 11.2; features/m1-site-and-content.md F-016, F-015; features/m3.md F-072.

## Steps

1. **J-CONSENT.1** Staff upload an image of a student and record its consent state. Screens: [[screens/Media library (SCR-052)|Media library]].
2. **J-CONSENT.2** Galleries and testimonials publish only cleared items. Screens: [[screens/Content editor (SCR-049)|Content editor]], [[screens/Gallery album (SCR-018)|Gallery album]], [[screens/Testimonials (SCR-014)|Testimonials]].
3. **J-CONSENT.3** From Milestone 3, the parent reads the consent form version and records a choice. Screens: [[screens/Consent forms (SCR-090)|Consent forms]].
4. **J-CONSENT.4** Content staff see the consent state on each image. Screens: [[screens/Media library (SCR-052)|Media library]], [[screens/Image checks (SCR-108)|Image checks]].
5. **J-CONSENT.5** Consent is withdrawn and the image leaves the public site. Screens: [[screens/Consent forms (SCR-090)|Consent forms]], [[screens/Media library (SCR-052)|Media library]], [[screens/Gallery album (SCR-018)|Gallery album]].

```mermaid
graph LR
  J_CONSENT_1["J-CONSENT.1"]
  J_CONSENT_2["J-CONSENT.2"]
  J_CONSENT_3["J-CONSENT.3"]
  J_CONSENT_4["J-CONSENT.4"]
  J_CONSENT_5["J-CONSENT.5"]
  J_CONSENT_1 --> J_CONSENT_2
  J_CONSENT_2 --> J_CONSENT_3
  J_CONSENT_3 --> J_CONSENT_4
  J_CONSENT_4 --> J_CONSENT_5
  SCR_052(["Media library"])
  SCR_049(["Content editor"])
  SCR_018(["Gallery album"])
  SCR_014(["Testimonials"])
  SCR_090(["Consent forms"])
  SCR_108(["Image checks"])
  J_CONSENT_1 -.-> SCR_052
  J_CONSENT_2 -.-> SCR_049
  J_CONSENT_2 -.-> SCR_018
  J_CONSENT_2 -.-> SCR_014
  J_CONSENT_3 -.-> SCR_090
  J_CONSENT_4 -.-> SCR_052
  J_CONSENT_4 -.-> SCR_108
  J_CONSENT_5 -.-> SCR_090
  J_CONSENT_5 -.-> SCR_052
  J_CONSENT_5 -.-> SCR_018
```

## Specified in

- only the screen inventory
