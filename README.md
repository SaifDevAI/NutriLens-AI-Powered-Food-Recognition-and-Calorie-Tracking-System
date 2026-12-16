# NutriLens

Identify a dish from a photo, adjust the serving weight and track daily calories. NutriLens runs locally using Next.js, FastAPI, MongoDB and PyTorch.

![NutriLens homepage with the food scanner preview](docs/homepage.png)

## How it works

- Search 101 foods or scan a single dish. Review the top three matches and confirm your portion in grams.
- Log meals, edit your calorie goal and compare daily totals across the past week.
- Explore per-class results, the confusion matrix and ROC curves. Administrators can manage accounts, review scan history and rerun evaluation.

EfficientNet-B0 achieved **79.61% top-1 accuracy** on 25,250 saved Food-101 test predictions. The model identifies the dish. The app estimates calories using the entered weight and an unverified reference table. Photos are processed locally and discarded.

## Run locally

Follow the [Windows setup guide](backend/README.md) to install dependencies, connect MongoDB and create the first admin. Start the API on port 8000 and the [web app](http://127.0.0.1:3041) on port 3041. This configuration is intended for local use.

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
