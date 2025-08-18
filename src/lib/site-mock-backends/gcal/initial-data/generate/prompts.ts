import { extractZodSchemasFromFiles } from "@/lib/context";

export async function getGenerateGCalStoreDataParamsPrompt(
  persona: string,
): Promise<string> {
  return `
I need mock data for a Google Calendar clone.

Help me generate it by providing realistic parameters based on what would be found in a real Google Calendar account.

---

## Relevant Zod data schemas

\`\`\`ts
${await extractZodSchemasFromFiles([
  `src/lib/utils/zod.ts`,
  `src/app/(gated)/sites/gcal/utils/color.ts`,
  `src/lib/site-mock-backends/gcal/initial-data/generate/types.ts`,
])}
\`\`\`

---

## Logged in user persona

${persona}

---

## Data generation rules

- Generate realistic data which would be seen in the Google Calendar account of someone who fits the given logged in user persona.
- Generate a diverse set of events. Be sure to include the following:
  - Both timed and all-day events
  - Both one-time and recurring events
  - Some events which are tentative or cancelled
  - Events with and without attendees. Attendees should have diverse response statuses.
- Pretend that it is currently March 14, 2030 at 3:14pm. Generate events around this time, including events which have already passed and events which are yet to come.
- Start and end dates for all-day events are INCLUSIVE. For a 1-day event, the start date is the same as the end date.
- Start and end dates for all-day events must be in the format \`YYYY-MM-DD\`.
- Start and end datetimes for timed events must be in the format \`YYYY-MM-DDTHH:MM:SS\`.
- \`id\` fields must be unique, short yet descriptive labels.
  Example user ids: \`manager\`, \`sister\`, \`friend-1\`, \`friend-2\`
  Example calendar ids: \`work\`, \`family\`
- A \`holidays\` calendar with events already exists and does not need to be generated.
- A \`birthdays\` calendar already exists and does not need to be generated, but does not yet have events.
- The personal calendar for every user you generate will be automatically included and do not need to be generated.
  The logged in user's personal calendar will have the id \`primary\`.
  Everyone else's personal calendar will have the id \`\${userId}_calendar\`.
- Generate event params for every single calendar except for \`holidays\`.
- Event params without a \`creatorId\` will be interpreted as created by the currently logged in user.
- Minimize conflicts between events created by the same users.
- Most of the time, optional event params should be omitted to represent their default values. They should be included as a way to distinguish certain events from the rest.
- DO NOT BE LAZY. Generate 20-50 of events for each calendar, including other users' personal calendars. Generate more for the logged in user's calendars.
  - IMPORTANT: PROVIDE THE FULL DATASET. TRUNCATING FOR BREVITY IS A TERRIBLE THING TO DO.
- Your response must be valid JSON. That means COMMENTS ARE ILLEGAL.

---

Generate a JSON object which conforms to the \`GCalStoreDataParamsSchema\` schema.
This object will be used to generate all of the mock data for the Google Calendar clone.

To work around any output limits, create a downloadable JSON file and respond with the download link.
  `.trim();
}
