# NutriLens

Identify a dish from a photo, adjust the serving weight and track daily calories. NutriLens runs locally using Next.js, FastAPI, MongoDB and PyTorch.

[Run locally](#run-locally) · [Screenshots](#screenshots) · [Model results](#model-results) · [Project report (PDF)](docs/NutriLens-Report.pdf) · [Project report (Word)](docs/NutriLens-Report.docx)

![NutriLens homepage showing a 175 g serving of grilled salmon](docs/homepage.png)

## Group members

**Web Engineering & AI (AI 236L)** · Air University, Islamabad

| Name | Roll number |
| --- | --- |
| Umer Ahmed | 241460 |
| Muhammad Saif ur Rehman | 249545 |
| Areeba Naz | 241470 |

## How it works

- Search 101 foods or scan a single dish. Review the top three matches and confirm your portion in grams.
- Log meals, edit your calorie goal and compare daily totals across the past week.
- Explore per-class results, the confusion matrix and ROC curves. Administrators can manage accounts, review scan history and rerun evaluation.

The model identifies the dish. The app estimates calories using the entered weight and an unverified reference table. Photos are processed locally and discarded.

## Screenshots

The dashboard below shows a test account with three meals. The total is **868 kcal** against a daily goal of 2,000 kcal.

![Daily calorie goal, weekly progress, meal list and food scanner](docs/screenshots/dashboard.png)

| Search the food library | Review the scanner's top three matches |
| :---: | :---: |
| <img src="docs/screenshots/food-library.png" alt="Mobile search results for chicken" width="280"> | <img src="docs/screenshots/scanner.png" alt="Grilled salmon prediction and editable portion" width="320"> |

<details>
<summary>View login, diary, admin and API screenshots</summary>

#### Account login

![Email and password form](docs/screenshots/login.png)

#### Meal diary

![Editing a 175 g salmon serving in the diary](docs/screenshots/diary.png)

#### Admin prediction log

![Administrator view of a test account's sample scan](docs/screenshots/prediction-log.png)

#### FastAPI database health check

![Swagger UI returning HTTP 200 with MongoDB connected](docs/screenshots/swagger-health.png)

</details>

## Model results

EfficientNet-B0 correctly classified **20,101 of 25,250** held-out Food-101 images. These results come from saved model scores. They measure food recognition only. Calorie estimates have not been independently verified.

| Top-1 accuracy | Macro precision | Macro recall | Macro F1 |
| ---: | ---: | ---: | ---: |
| 79.61% | 79.73% | 79.61% | 79.54% |

![Food-101 test results and model version](docs/screenshots/test-results.png)

![Classification scores and the one-vs-rest ROC curve for steak](docs/screenshots/scores-and-roc.png)

The model correctly identified 129 of 250 steak images. Its most common error for this class was predicting filet mignon, which happened 38 times.

![Confusion matrix with the steak row selected and its most frequent errors](docs/screenshots/confusion-matrix.png)

See [pages 9–10 of the report](docs/NutriLens-Report.pdf#page=9) for the evaluation method and error analysis. The [Word study guide](docs/NutriLens-Guide.docx) includes a file-by-file walkthrough and a JWT demonstration in FastAPI Swagger UI.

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
| `docs/` | Project report, study guide, [testing checklist](docs/TESTING.md) and [screenshots](docs/screenshots/) |

The API entry point is `backend/main.py`. MongoDB connections are configured in `backend/database.py`. Copy the environment template only on first setup. Keep credentials and local artifacts out of Git.
