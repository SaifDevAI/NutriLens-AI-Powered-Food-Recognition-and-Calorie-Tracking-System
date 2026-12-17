# NutriLens

Identify a dish from a photo, adjust the serving weight and track daily calories. NutriLens runs locally using Next.js, FastAPI, MongoDB and PyTorch.

![NutriLens homepage with the food scanner preview](docs/homepage.png)

[Download the NutriLens Word guide](docs/NutriLens-Guide.docx) for a file-by-file walkthrough, model evaluation examples and a JWT demonstration in FastAPI Swagger UI (pages 10–12).

## How it works

- Search 101 foods or scan a single dish. Review the top three matches and confirm your portion in grams.
- Log meals, edit your calorie goal and compare daily totals across the past week.
- Explore per-class results, the confusion matrix and ROC curves. Administrators can manage accounts, review scan history and rerun evaluation.

EfficientNet-B0 achieved **79.61% top-1 accuracy** on 25,250 saved Food-101 test predictions. The model identifies the dish. The app estimates calories using the entered weight and an unverified reference table. Photos are processed locally and discarded.

## Run locally

Run these commands in Windows PowerShell from the project root, where you see `backend` and `frontend`. If you have already set up NutriLens, skip to [Start the app](#start-the-app).

### First-time setup

Install Python 3.12, Node.js 24 and MongoDB Community Server with the MongoDB Windows service. Starting a stopped service may require an administrator PowerShell window.

```powershell
python -m venv backend/.venv
./backend/.venv/Scripts/python.exe -m pip install -r backend/requirements.txt --extra-index-url https://download.pytorch.org/whl/cpu
if (!(Test-Path backend/.env)) { Copy-Item backend/.env.example backend/.env }
./backend/start-mongo.ps1
./backend/.venv/Scripts/python.exe backend/setup_admin.py
npm.cmd --prefix frontend ci
npm.cmd --prefix frontend run build
```

The admin setup script generates the JWT secret and saves the first admin login in `%LOCALAPPDATA%\NutriLens\admin-login.txt`. Store those credentials securely and delete the text file. See the [backend guide](backend/README.md) for details.

### Start the app

Open two PowerShell terminals in the project root. Keep both running.

**Terminal 1 — MongoDB and FastAPI**

```powershell
./backend/start-mongo.ps1
./backend/.venv/Scripts/python.exe -m uvicorn main:app --app-dir backend --host 127.0.0.1 --port 8000
```

Wait for [the database health check](http://127.0.0.1:8000/health/database) to show `connected`.

**Terminal 2 — Next.js**

```powershell
npm.cmd --prefix frontend start -- --hostname 127.0.0.1 --port 3041
```

Open [NutriLens](http://127.0.0.1:3041). Press Ctrl+C in each terminal to stop the web app and API. MongoDB stays running as a Windows service.

After editing frontend files, run `npm.cmd --prefix frontend run build` before restarting Next.js. For live updates during development, use `npm.cmd --prefix frontend run dev -- --hostname 127.0.0.1 --port 3041` instead of the start command.

### Optional model files

Manual tracking works without the original training project. Two optional features need files supplied separately.

| Feature | Local file |
| --- | --- |
| Photo recognition | `backend/models/best_model.pt` |
| Evaluation from saved scores | `local/project.zip` or the extracted inputs in `backend/data/raw/food101-v2/` |

## Project structure

| Directory | Contents |
| --- | --- |
| `frontend/app/` | Next.js routes, page-specific components and styles |
| `frontend/components/` | Shared UI and session management |
| `frontend/hooks/` | Meal loading and updates |
| `frontend/data/`, `frontend/public/` | Food library and images |
| `backend/api/` | Authentication, diary, admin and evaluation routes |
| `backend/ml/` | Data preparation, inference and evaluation |
| `backend/data/`, `backend/models/` | Food metadata and local checkpoint instructions |
| `docs/` | [Testing checklist](docs/TESTING.md) and screenshot |

The API entry point is `backend/main.py`. MongoDB connections are configured in `backend/database.py`. Copy the environment template only on first setup. Keep credentials and local artifacts out of Git.
