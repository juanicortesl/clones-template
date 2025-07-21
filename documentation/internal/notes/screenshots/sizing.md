# Properly Sizing Screenshots

Claude does not work well with overly large images.

Their computer use reference implementation enforces [three possible max resolutions] for images.
For our purposes, we'll arbitrarily choose the WXGA resolution (1280x800, 16:10 aspect ratio).

Because most web pages do not fit in this resolution, we have to split full page screenshots into multiple "slices" of 1280x800.

For details on Claude's image sizing rules, see Anthropic's [image sizing docs].

## Steps

1. Make sure your browser viewport width is 1280px.
   You can use the Chrome DevTools to force this:
   ![force browser dimensions](images/browser-dimensions.png)

2. Take a full page screenshot. [Awesome Screenshot][Awesome Screenshot] is my preferred extension for this.

3. Split the full page screenshot into slices of max 800px height each.
   I've created an [image splitting tool](splitter.md) for this.

## Reference links

[three possible max resolutions]: https://github.com/anthropics/anthropic-quickstarts/blob/ed2f35848023a67120b7678d5673ed7b056cba89/computer-use-demo/computer_use_demo/tools/computer.py#L56
[image sizing docs]: https://docs.anthropic.com/en/docs/build-with-claude/vision#evaluate-image-size
[Awesome Screenshot]: https://chromewebstore.google.com/detail/awesome-screen-recorder-s/nlipoenfbbikpbjkfpfillcgkoblgpmj
