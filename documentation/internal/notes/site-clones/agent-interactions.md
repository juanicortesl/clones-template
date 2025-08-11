# How a computer use agent interacts with site clones

AI agents cannot process live video (yet). As such, they alternate between interacting with the site (clicking, typing, etc.) and taking screenshots to see the results of their actions.

Here's an example flow where the task is to delete all of the user's drafts in Gmail:
1. Agent opens a browser and loads Gmail
2. Screenshot: Agent sees the starting state of the page (the user's Gmail inbox)
3. Agent clicks on "Drafts"
4. Screenshot: Agent sees that it is now on the Drafts page
5. Agent clicks on "select all" checkbox
6. Screenshot: Agent sees that all of the drafts are selected
7. Agent clicks on "Discard drafts"
8. Screenshot: Agent sees that all of the drafts have been deleted
9. Agent recognizes that the task is done and stops

## How it affects site clone design

- We should not spend too much time on cloning fancy transitions/animations. The screenshots will only catch the end state.
