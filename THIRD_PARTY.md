# Third-party packages

Made by `npm run licenses -- --write`. Do not edit by hand.

## Installed with the kit

Installed only with the components that need them. The rest needs only React 19.

| Package | Version | License | Needed by |
| --- | --- | --- | --- |
| @base-ui/react | ^1.10.0 | MIT | data-grid, tabs, toolbar, menu, dialog, drawer, toast, command-palette, progress, switch, popover, date-picker, select, combobox, slider, number-field, input-otp, toggle, accordion, context-menu, menubar, navigation-menu, avatar |
| @tanstack/react-table | ^9.3.8 | MIT | data-grid |
| react-day-picker | ^10.0.3 | MIT | calendar |
| react-is | ^19.0.0 | MIT | time-chart, bar-chart |
| recharts | ^3.11.3 | MIT | time-chart, bar-chart |

With their own dependencies that is 52 packages, all under these licenses: BSD-3-Clause, ISC, MIT, MIT AND ISC AND BSD-3-Clause.

## Used to develop and test the kit

These stay in this repo, apart from the packages listed above.

| Package | Version | License |
| --- | --- | --- |
| @axe-core/playwright | ^4.14.1 | MPL-2.0 |
| @base-ui/react | ^1.10.0 | MIT |
| @fontsource-variable/inter | ^6.0.1 | OFL-1.1 |
| @playwright/test | ^1.66.1 | Apache-2.0 |
| @tailwindcss/vite | ^4.3.5 | MIT |
| @tanstack/react-table | ^9.3.8 | MIT |
| @testing-library/dom | ^10.4.2 | MIT |
| @testing-library/jest-dom | ^8.0.0 | MIT |
| @testing-library/react | ^16.3.3 | MIT |
| @testing-library/user-event | ^14.6.15 | MIT |
| @types/node | ^24.19.5 | MIT |
| @types/react | ^19 | MIT |
| @types/react-dom | ^19 | MIT |
| @vitejs/plugin-react | ^6 | MIT |
| jsdom | ^31.3.0 | MIT |
| react | ^19 | MIT |
| react-day-picker | ^10.0.3 | MIT |
| react-dom | ^19 | MIT |
| react-is | ^19.3.1 | MIT |
| recharts | ^3.11.3 | MIT |
| shadcn | ^4 | MIT |
| tailwindcss | ^4.3.5 | MIT |
| typescript | ^5.9 | Apache-2.0 |
| vite | ^8 | MIT |
| vite-plugin-singlefile | ^2 | MIT |
| vitest | ^5.1.2 | MIT |

@axe-core/playwright is MPL-2.0. That license covers changes to its own files; using it as a test tool puts no condition on this MIT code.
