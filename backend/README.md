# NutriLens local scanner

Use Python 3.12, Node.js 24 and a running local MongoDB Community Server on Windows. For a new installation, first run `Copy-Item backend/.env.example backend/.env` from the project root. Preserve any existing .env. From the project root, run the following in PowerShell. Skip the first two commands if the project environment is already installed.

```powershell
python -m venv backend/.venv
backend/.venv/Scripts/python.exe -m pip install -r backend/requirements.txt --extra-index-url https://download.pytorch.org/whl/cpu
backend/.venv/Scripts/python.exe backend/setup_admin.py  # First setup only, after MongoDB and .env are ready
backend/.venv/Scripts/python.exe -m uvicorn main:app --app-dir backend --host 127.0.0.1 --port 8000
```

In a second terminal, run these commands if the frontend is stopped.

```powershell
cd frontend
npm ci
npm run build
npm start -- --hostname 127.0.0.1 --port 3041
```

Register at http://127.0.0.1:3041/register or log in at http://127.0.0.1:3041/login. Open http://127.0.0.1:3041/dashboard#scanner and try the sample. The FastAPI docs at http://127.0.0.1:8000/docs also allow authenticated testing of POST /predict with a multipart field named file.

This is a local application with account authentication. Keep both servers on loopback. The app does not retain photos. It stores confirmed meals, goals and scan results in MongoDB. Predictions are limited to Food-101 and can misidentify unsupported dishes. Verify the class and weight. The calorie table has not been independently verified.

## Source files

The app reads the calorie table, ordered classes and calibration settings from `backend/data/`. A fresh clone supports manual tracking without a checkpoint. To enable photo recognition, copy `food_calorie_dl/results_v2/runs/effnet_ls_seed43/best_model.pt` from the original project archive to `backend/models/best_model.pt`. Restart the API or select **Reload model** in the admin panel.

Expected SHA-256 for the supplied checkpoint is `C3A88A5BAF6D7EB8FE697EAEAA65FEC746F836DCC921B384AE54067DDF63D58F`.

## Local MongoDB on this computer

Use the signed MongoDB Community Server MSI with the Windows service enabled. Once installed, the service normally starts automatically. To check the service and initialize collections, run this from the project root (administrator rights may be needed if the service is stopped).

```powershell
./backend/start-mongo.ps1
```

On a different computer, install MongoDB Community Server, start it locally and copy backend/.env.example to backend/.env. Run backend/.venv/Scripts/python.exe backend/database.py to initialize the empty collections.

Use mongodb://127.0.0.1:27017/ in Compass. Expand nutrilens to inspect users, meals, predictions and model_metrics. Check http://127.0.0.1:8000/health/database while FastAPI is running. The connection check returns HTTP 503 if MongoDB is offline.

This development database has no account authentication. Only use it for local test data. The API checks account access, but other programs on this computer can still access the local database. Do not deploy this configuration publicly.

## Authentication

For a fresh Windows setup, start MongoDB, create backend/.env from .env.example and run setup_admin.py once from the virtual environment. It generates JWT_SECRET and a separate administrator. Open %LOCALAPPDATA%\NutriLens\admin-login.txt locally, move the credentials to a password manager and remove the text file. Never commit credentials. The setup script refuses to replace an existing admin.

Register with a name, email and 8–128 character password. Login uses POST /token with the email as username. Sessions expire after 15 minutes. A new login replaces the previous session for that account. Logout and suspension revoke access. React receives the session through an HttpOnly SameSite Strict cookie. The API also accepts a bearer token. Keep both services on 127.0.0.1. Public deployments need HTTPS, Secure cookies, login rate limiting and an authenticated database.

Administrators can suspend or restore regular users, inspect the latest 100 prediction results and reload the local model. No original photos are saved. Old browser demo data is not imported.

## Food-101 evaluation with saved scores

With MongoDB running and the saved scores available, use the following from the project root to populate model_metrics. The admin can also choose Run evaluation at /metrics. This replaces the current result for effnet_ls_seed43 and records a new UTC evaluation timestamp. It does not train or rerun the network.

```powershell
Set-Location backend
.venv/Scripts/python.exe -m ml.evaluate
Set-Location ..
```

Keep backend/data/classes.json in its original order. Its numeric order is derived from paired test IDs and targets, with cheesecake at index 16 and cheese_plate at 17. The scanner looks up calorie rows by name. Keep backend/data/raw/food101-v2 with the app or supply the original archive at local/project.zip in the repository.

1. gather.py imports train_ids.txt, val_ids.txt and test_ids.txt from food_calorie_dl/results_v2/splits and test_logits.npz from runs/effnet_ls_seed43 under results_v2. It validates normalized paths with Pydantic. Admin POST /pipeline/gather.
2. clean.py drops missing and duplicate training and validation IDs, rejects overlapping splits and stops on malformed test data to preserve ordering. Admin POST /pipeline/clean. This is an ID audit only. No photo download, corruption scan, pixel duplicate check or image size IQR filtering has been performed.
3. features.py keeps the original fixed resize, crop, tensor conversion and normalization. Score calibration uses the validation temperature in selection.json. Admin GET /pipeline/features returns configuration.
4. model.py loads the trained checkpoint once per worker through FastAPI lifespan. Authenticated POST /predict runs inference on a supplied upload. Admin POST /admin/reload reloads the checkpoint.
5. evaluate.py uses NumPy to compare the highest score per row to each target. Admin POST /pipeline/evaluate runs the saved-score pipeline. Authenticated GET /metrics?food=16 reads MongoDB and includes the requested one-vs-rest ROC curve. Indices run from 0 through 100.

Use the original 68,175 training, 7,575 validation and 25,250 test records. This is 67.5/7.5/25, not an 80/20 split. Confirm the course accepts this protocol. Never move training rows into the test set. Each test class has 250 examples. These are classification results only. No calorie ground truth was evaluated.
