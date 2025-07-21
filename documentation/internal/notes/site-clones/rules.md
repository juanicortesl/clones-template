# Site Cloning Rules

## Initial Steps

1. Explore the original app thoroughly. Consider which core features would need to be implemented to enable the most agent tasks per unit of effort.

2. Design the state schema around the core set of features to implement. Adhere to the state schema rules below.

3. Copypasta an existing clone to begin implementation. The current golden reference is `gmail`, but feel free to use others.

---

## State Schema

- The entire app state must be a single client-side Zustand store. This excludes ephemeral component state, which can remain as simple `useState`s.
  Any state which may need to be graded MUST be in the Zustand store.

- If there is a public API schema available, duplicate it as much as possible.
  We will soon begin shipping API layers for agents to interact with along with their respective web app environments.
  We want to make the API inputs/outputs match the real thing as much as possible.
  Note that we are not developing API layers yet, but the web app clone data schema should mirror the real API schema as a future-proofing thing.
  - The [Context7](https://github.com/upstash/context7) MCP server is very useful for vibin' the API docs into state schema code.
    Both Claude Code and Cursor should already be configured to use Context7 via the `mcp.json` files.

- If there is NOT a public API schema available, favor simplicity over closeness to the real app's schema.
  Blindly copying the real app's schema will result in a ton of bloat, as we are only cloning subsets of the app.
  This is a guideline and not a hard rule; it must be balanced with potential future expansions of the clone's scope.
  It may be worth to introduce a bit of complexity which makes adding important new features later on significantly easier.

### Operations

Operations are functions which mutate the Zustand store.

- Operations must follow a very specific pattern set by the reference example.
  This is mandatory for compatibility with the mechanism which syncs the state with the server.

- Operations should be designed so that state deltas are as small as possible.
  Small, simple deltas are much more readable and debuggable. This is important as
  much time is spent debugging state diffs in the process of creating tasks and graders.

---

## UI

- Unimplemented features must be completely absent from the UI. Non-working UI elements may cause the agent to mistakenly learn that they do not work.

- Try to make the UI look close to the original, but avoid using real logos and other things which may be considered intellectual property.
  Our initial clones (`gmail`) used real logos; we may have to swap them out to avoid legal issues.

- Closely replicating workflow interactions (click/navigation sequences, etc.) is a MUST.

- Closely replicating styling details (spacing, colors, etc.) just needs to meet a vague "convincing enough" bar.
  A rough test is to take a screenshot of the clone and ask Claude 4 Opus "Which web app is this?"
  If it identifies the clone as the original, it should be good enough.

- The styling should be responsive. The responsiveness of the desktop view should behave just like the real app.
  Enlarging and shrinking the browser window must not break things as long as it is within normal desktop window size ranges.
  - The agents train on a screen as small as 1024x768. Make sure the app is not broken at this size.
  - There is no need to implement an actual mobile/tablet view, even if the real app does. That is out of scope.

- Each site clone should maintain its own set of basic UI elements like buttons, modals, etc.
  While this is lots of code duplication, we can't risk breaking 4587902 site clones at once with a bad update to a shared component.

- Feel free to use any UI libraries or copypasta components from another site clone.
  - If you want to use a UI library, we recommend [Shadcn](https://ui.shadcn.com/) mainly due to its "copy and own the code" approach, offering maximum customizability.
  - Avoid libraries which are difficult to customize/modify. [MUI](https://mui.com/) is a prime example.

- When in doubt, use flexbox. Almost any layout can be created elegantly using it.
  [This](https://www.joshwcomeau.com/css/interactive-guide-to-flexbox/) is a great flexbox guide.

---

## Code Quality

Even if a site clone seems to be working properly, we reserve the right to reject it if it does not meet our subjective code quality standards.

These clones will be iterated on over time as we resell them to different customers. Each customer may have different/additional requirements.
It may not be uncommon to come back to clones which have not been touched in months.
Relatively clean code is necessary to avoid a large ramp-up time every time this happens.

### General Guidelines

- Always optimize for simplicity and ease of understanding for those who do not have context.
  - Avoid excessive layers of indirection. The code deduplication gained is not worth the mental effort of parsing.
  - If you come back to a piece of code a week later and have trouble parsing what it does, it probably needs to be simplified.

- Look at the `gmail` clone as a reference for what is acceptable code quality. It ain't the best, but it's good enough.

- Validate regularly (`npm run validate`) to ensure you're not pushing type/lint errors.
  - We'll add CI to enforce this in the future.