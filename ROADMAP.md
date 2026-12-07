# Portal roadmap

Goal: one central place where employees find their Power BI reports and their department's forms, with access controlled by Microsoft Entra ID (Azure AD).

Tasks run from simplest to hardest. ✅ = done.

## Next up (as of 30 Nov 2026)

Done so far: mobile-friendly layout, Microsoft sign-in, signed-in profile in the sidebar, the Power BI report viewer, the SHEQ Daily Injury Report, and fixes to the Azure deploy workflow.

1. **Delete leftover preview sites.** *(you, Azure portal)* Open the Static Web App, go to Environments, and delete the previews from PRs #1 and #2. They were created before the cleanup fix, and the Free plan allows only 3.
2. **Link more Power BI reports** (task 5). *(you send, Claude links)* For each report, send its link and say which department and dashboard it belongs to.
3. **Decide on Power BI licensing** (task 6): Pro licences per viewer, or a Premium/Fabric capacity.
4. **Turn off presentation mode** (task 7) once enough reports are linked, and replace the "coming soon" landing page.
5. **Company-only sign-in** (task 3). Needs the Standard plan and an Entra ID app registration. Claude writes the config and step-by-step portal instructions.
6. **Housekeeping:** update `actions/checkout@v3` and `actions/github-script@v6` in the workflow. GitHub warns they use the outdated Node.js 20.

## Phase 1: Sign-in and identity

1. ✅ **Require sign-in.** Every page needs a Microsoft sign-in (`staticwebapp.config.json`). GitHub and X sign-in are switched off.
2. ✅ **Show the signed-in person in the sidebar.** Name, initials and email come from `/.auth/me`. The sidebar button signs out (`js/auth-profile.js`).
3. **Allow only Two Rivers accounts.** *(Azure setup, Standard plan)* The built-in sign-in accepts any Microsoft account. To allow only your company's accounts:
   - Move the Static Web App to the **Standard** plan.
   - Register an app in Entra ID.
   - Add a custom `auth` section with your tenant ID to `staticwebapp.config.json`.

## Phase 2: Power BI reports

4. ✅ **Open Power BI reports inside the portal.** A dashboard with an `embedUrl` in `js/data-navigation.js` opens in the report viewer (`js/report-viewer.js`).
5. **Link your real reports.** *(in progress: SHEQ Daily Injury Report linked and live)* *(you)* Publish each report to a Power BI workspace. Then get its link from File → Embed report → Website or portal, and paste it as that dashboard's `embedUrl`. Power BI checks each person's own access, so share each report, or its workspace, with the right people or groups.
6. **Decide on Power BI licensing.** *(decision)* With this "secure embed" approach, every viewer needs either a Power BI Pro licence or a workspace on Premium/Fabric capacity. Power BI reports live in Power BI workspaces in your tenant, not in an Azure subscription. Only a Fabric capacity (F SKU) is billed through the Azure subscription.
7. **Turn off presentation mode.** Once real reports are linked, set `PRESENTATION_MODE = false` and replace the "coming soon" landing page.

## Phase 3: Who sees which forms and reports

8. **Create Entra ID security groups per department.** *(Azure setup)* For example `Portal-Mining` and `Portal-SHEQ`.
9. **Map groups to portal roles.** *(Standard plan)* A small Azure Function (`rolesSource`) turns each person's Entra groups into roles such as `mining` and `sheq`.
10. **Show each person only their apps.** Give each app or department `allowedRoles` and filter the sidebar and cards by `currentUser.roles`. The sidebar profile will then show the person's role.
11. **Enforce access on the server too.** Protect the API routes (Phase 4) with the same roles, because hiding a card does not secure the data behind it.

## Phase 4: Forms saved to Azure SQL

12. **Create the Azure SQL database and tables** for each form. *(Azure setup)*
13. **Add an API.** Either an Azure Functions `api/` folder in this repo, or Static Web Apps database connections (Data API builder). The API saves and reads form records using the signed-in user's identity.
14. **Switch the forms from Excel/localStorage to the API.** Keep the "Save to Excel" export as a download.
15. **Record who captured each entry.** Use the signed-in user instead of a typed name, and add an audit trail.

## Phase 5: Advanced (optional)

16. **"App owns data" Power BI embedding.** A service principal and an Azure Function generate embed tokens on Fabric capacity. Viewers then need no Power BI licence, and row-level security can follow the portal roles.
17. **Dashboard from real data.** Drive the integrated landing dashboard from SQL or Power BI instead of sample data.
