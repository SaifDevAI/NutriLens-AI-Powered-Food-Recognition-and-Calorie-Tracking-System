# NutriLens demo checks

Start the local services using [the setup guide](../backend/README.md). Use a disposable account and a separate test database for changes to users, prediction logs or model reports. Keep the original database and model files intact.

## Checks to repeat

1. Open the home page, library, model guide and account forms at phone and desktop widths. Search for Pizza and then a nonexistent food. Check that a missing route returns 404.
2. Visit the dashboard as a guest. Expect login. Register a user, try duplicate registration and check that a seven-character password is rejected. Try a wrong password and then a correct one.
3. Change the daily goal and reload. Select each weekly bar. Check that today’s total matches the diary. Opening the admin page as a regular user should return to the dashboard.
4. Try a non-image and then a sample photo. Check the scanning animation lasts at least two seconds on success. Upload a readable photo, review three predictions and override the dish. Log 100 g of Pizza and expect 266 kcal with the current sample table.
5. Edit Pizza to 200 g. Expect 532 kcal after reload. Remove the meal. Verify a second account cannot see, change or remove it.
6. Use a test admin to search for the test user, suspend and restore them, inspect the prediction log, reload the model and run evaluation. Confirm suspended sessions lose access. Choose a different dish on the metrics page.
7. Simulate a failed diary load. Check that totals are hidden. Restore access and use Retry diary. Interrupt a save and check that the entered portion remains. Check the diary before resubmitting if the server may have received the original request.
8. Simulate scanner and metrics request failures. Expect manual selection in the scanner and a retry button on the metrics page. Retry after restoring access.
9. Log out and try to revisit a protected page. Also test an idle session at its 15-minute expiry. Only the expired session should show the expiry notice.
10. Restart the API and verify saved accounts and reports remain available. Remove only temporary test data.

## Local run on 17 December 2026

The production frontend build passed. The API run passed 107 assertions, including response status and private-field checks. Browser checks used Edge at 390 and 1366 pixels. The test database retained three accounts and the evaluation report across an API restart and was removed afterward.

The saved predictions yielded 79.61% classification accuracy on 25,250 test examples. This does not validate calorie estimates. File and model errors were simulated without damaging the working files. The 15-minute token lifetime was checked from its expiry timestamp. The earlier automatic redirect test used a shortened simulated session. Physical phones, other browser engines, load testing and a full 15-minute idle wait were outside this run.
