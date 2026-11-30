# Two Rivers Platinum - Operations Portal

A front-end prototype of the TRP Operations Portal. No build step and no dependencies: open `index.html` in Chrome or Edge, or host the folder on GitHub Pages.

## Folder layout

```
index.html                    Page structure (sidebar, top bar, form and dashboard containers)
css/styles.css                All styling
assets/img/trp-logo.png       Company logo
js/data-navigation.js         Departments and apps list, sidebar, cards, breadcrumbs
js/mining-shift-capture.js    Mining Shift Capture form and calendar
js/dashboard.js               Integrated dashboard (sample data)
js/excel-store.js             Excel (.xlsx) export and linked workbooks
js/sheq-injury-form.js        SHEQ Injury Form
js/plant-assays-log.js        Daily Plant Assays Log
```

The scripts load in the order listed in `index.html` and share functions between them, so keep that order.

## Common changes

- **Add or hide an app on the portal:** edit `departments` in `js/data-navigation.js`.
- **Add or change a form field:** edit the field list at the top of the form's file (`sheqFields`, `plantFields`).
- **Change colours:** edit the `:root` variables at the top of `css/styles.css`.

## Notes

- Records are kept in the browser (localStorage) and saved to Excel. "Save to Excel" linking needs Chrome or Edge.
- The planned next step is saving to SQL Server, with Active Directory controlling who can see which forms.
