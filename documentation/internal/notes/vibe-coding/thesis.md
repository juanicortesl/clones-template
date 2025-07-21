# Vibe Coding Thesis

Relying on LLMs to generate code can be a huge speed multiplier, but absolutely fucks code quality and maintainability if used without utmost care.

My current best guess on how to do it properly:
- NEVER let it make unsupervised architectural decisions.
- Always be a nazi regarding code quality. Don't push anything you wouldn't want to call your own code.
  This means you'll need to edit LLM output heavily until there are enough of your human-approved patterns for it to copy.
- Have gold-standard examples that you can explicitly point the LLM to for it to copy and generalize.

---

## Example Playbook

Using a generic React app as an example:

1. Speedrun the code manually but be super lazy once you get to the "leaves" of the code graph.
   - Write all high-level components manually
   - For the lowest-level components, define the props manually, then just leave a `TODO` as the function body
   - This approach ensures that the architecture and composition of components are fully human-controlled.

2. Once you have enough high-level architecture baked into the code, start generating the `TODO`s one by one.
   - If you have a similar component for reference, explicitly tell the LLM to follow its patterns closely.

---

## Tips

### General

- Judiciously start new conversations.
  LLM performance has been shown to suffer in multi-turn conversations where it has to "change its mind" because its initial incorrect assumptions are polluting its context.
  See [this study](https://arxiv.org/abs/2505.06120).

- [This](https://www.anthropic.com/engineering/claude-code-best-practices) is a very good guide by the main engineer behind Claude Code. Some important takeaways:
  - For more complex stuff, tell the LLM to gather context and plan first before generating code. A plan is much easier to review and edit than code.

- Experiment with async SWE workflows (Cursor Background Agents, Claude Code on GitHub, etc.) in addition to hands-on vibe coding.
  - [Some mild glazing](https://matrices-group.slack.com/archives/C065S8G5FMG/p1749287349306759).

### Claude Code

- Use Claude 4 Opus. Use an API key from our `Matrices-Anthropic` organization, which is loaded with free credits.

- To trigger extended thinking (reasoning tokens), Claude Code uses simple string matching to look for key phrases in the prompt (LOL).
  These specific phrases are mapped directly to increasing levels of thinking budget in the system: "think" < "think hard" < "think harder" < "ultrathink".
  Each level allocates progressively more thinking budget for Claude to use.

- When opting to have Claude Code agentically search the codebase for context (when you don't have a 100% clear idea of the files it needs to read),
  explicitly instruct it to use subagents. This allows it to thoroughly explore the codebase without polluting the context with irrelevant shit.
  Otherwise, dead-end branches of its search will remain in its context and potentially degrade performance.

### Cursor

- Use Claude 4 Opus in MAX mode as the default code spitter outer. Use an API key from our `Matrices-Anthropic` organization, which is loaded with free credits.
  - Claude 4 Opus is specifically recommended by Cursor as the best agentic coding LLM.
  - In non-MAX mode, Cursor is significantly gimped because it aggressively summarizes context to save Cursor money.
    Non-MAX mode also limits the amount of tool calls the agent can execute in a single request.

- For architecting/planning and debugging tough issues, try using o3 Pro.
  - Many have been glazing it as the smartest LLM by far, but it's extremely slow and expensive.
