# PayOps AI Operations Assistant — Eclipse Setup (IDS517 HW8)

## Contents

- `src/LocalServer.java` — tiny Java server; run this in Eclipse to host the site at `http://localhost:8765/`.
- `web/index.html` — all application pages and the Botpress embed scripts (at the very bottom).
- `web/styles.css` — appearance and responsive layout.
- `web/app.js` — demo transactions, navigation, local review notes, charts, CSV exports, and assistant launch buttons.
- `.project` / `.classpath` — Eclipse project configuration.

## Import in Eclipse

1. Unzip the downloaded ZIP somewhere easy to find (such as Desktop).
2. Open Eclipse IDE **for Java Developers** or **Enterprise Java and Web Developers**. Use Java 11 or later (Java 17 is recommended).
3. Select **File > Import... > General > Existing Projects into Workspace > Next**.
4. Under **Select root directory**, click **Browse** and select the extracted `PayOps_AI_Eclipse_Project` folder. Eclipse should detect the project automatically.
5. Select the project and click **Finish**. (You may instead use **Select archive file** and point to the ZIP directly.)
6. In **Package Explorer** expand `PayOps_AI_Eclipse_Project > src`, then right-click `LocalServer.java` > **Run As > Java Application**.
7. Watch the Console for `Open this URL: http://localhost:8765/`.
8. Open your regular browser (Chrome, Edge, Safari, Firefox) and visit **http://localhost:8765/**.
9. To stop the app, click the red square **Terminate** button in Eclipse's Console.

## What to modify

- Appearance: `web/styles.css`
- Application text and navigation: `web/index.html`
- Sample transactions / amounts: first `transactions` array in `web/app.js`
- Your Botpress widget: two `script` lines near the bottom of `web/index.html`.

## Your Botpress code is already included

The two public Webchat scripts were transcribed from the Botpress Deploy Settings screenshot you provided:

```html
<script src="https://cdn.botpress.cloud/webchat/v5.0/inject.js"></script>
<script src="https://files.bpcontent.cloud/2026/11/14/17/20261114175221-Q0VHSEEP.js" defer></script>
```

**If the bot does not load**: in Botpress go to **Webchat > Deploy Settings**, click **Publish Changes**, copy the latest **Embed Code**, then replace the two script URLs in `web/index.html` with the newly copied code. Keep `app.js` between the scripts so it can watch for Webchat initialization.

The assistant needs internet access and Botpress quota. If the app loads without the chat, check web access, the browser's developer console, and the published bot. Botpress may also have domain restrictions; if configured, add your local testing origin.

## What is simulated vs real

**Simulated:** dashboard transactions, volumes, risk scores, settlement summaries, fraud-review markings, CSV exports, local audit notes. Everything happens in the user's browser; there is no persistent business backend.

**Real integration:** the embedded **existing Botpress AI** chat widget is loaded from Botpress Cloud and uses your agent's configured flows and knowledge base. **The chatbot does not automatically see the data on this webpage.** If needed, transfer rules to Botpress Knowledge Base or describe the transaction in chat manually.

Do **not** enter genuine financial or customer data. The app is a classroom demonstration only. The 'Mark reviewed' button changes a local display state; it does not approve or reject a payment.

## Demonstration idea

1. Open Overview and explain this is a mock PayOps operations workspace.
2. Navigate to Transactions; filter by Held and show a risk score of 75.
3. Navigate to Fraud Review; mark one item reviewed to demonstrate a local UI action.
4. Navigate to Settlements; download the sample CSV.
5. Click **Ask PayOps AI**; ask about a risk score of 75, a card fee, or escalation policy.
6. Show the Activity Log and explain the difference between local application actions and the Botpress agent.

## Testing checklist

- [ ] Overview, Transactions, Fraud Review, Settlements, Audit Log, AI Assistant pages open
- [ ] Transaction search/status filter work
- [ ] Mark reviewed updates the demo state and activity log
- [ ] CSV file downloads
- [ ] Botpress chat bubble appears and Ask PayOps AI opens it
- [ ] A Botpress response appears to a question from its configured knowledge
- [ ] No real financial transaction can be approved, rejected or refunded through this app
