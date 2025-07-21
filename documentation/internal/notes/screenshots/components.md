# Screenshotting UI Components

If a UI component is static (does not have significant state changes),
simply take a screenshot and name it `${componentName}.png`.

Certain UI components has many different states it could be in.
We want to capture one screenshot of the entire UI component for each state.
In this case, place the screenshots in the `${componentName}/` directory and
name each screenshot according to the state (`expanded.png`, `collapsed.png`, etc.).

## Screenshot(s) placement

If the UI component is reused in multiple pages (such as the header and the footer),
then just place its screenshot(s) directly in `/screenshots/`.

If the UI component is only confined to one page, then place its screenshot(s) inside
the appropriate `/screenshots/pages/${pageName}/` directory.

## Example

Capturing screenshots of Amazon's product search bar at the top of the page:

Empty
![Empty](/screenshots/search-bar/empty.png)

Filled
![Filled](/screenshots/search-bar/filled.png)

Keyboard focused on suggestion
![Keyboard focused on suggestion](/screenshots/search-bar/keyboard-focus-suggestion.png)

Keyboard focused on "buy again"
![Keyboard focused on "buy again"](/screenshots/search-bar/keyboard-focus-buy-again.png)
