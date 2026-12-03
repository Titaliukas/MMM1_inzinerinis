# Southern Spain real estate price prediction

KTU P176B104 engineering project. A random forest predicts the price from property details;
CLIP scores of uploaded photos add a ridge regression correction.

| Folder   | Contents                                              |
| -------- | ----------------------------------------------------- |
| `model/` | Training notebook, trained models, prediction scripts |
| `api/`   | FastAPI service around `model/rf_nuotr_model.pkl`     |
| `web/`   | Next.js user interface                                |

Dataset: [Real Estate Southern Spain 2024](https://doi.org/10.5281/zenodo.10962212) (not included).

## Requirements

- Python 3.13 (the saved model only loads on this minor version). Open a new terminal after installing it.
- Node.js 20.9 or newer

## Run the model service

```powershell
cd api
python -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
.venv\Scripts\python.exe -m uvicorn main:app --port 8000
```

The first prediction with photos downloads the CLIP model (about 600 MB).

## Run the web app

In a second terminal:

```powershell
cd web
npm install
npm run dev
```

Open http://localhost:3000. Set `API_URL` if the service runs somewhere other than
`http://127.0.0.1:8000`.

## Retrain the models

Needs the dataset (`properties.csv` and the `images` folder) and `pip install matplotlib tqdm`.
A CUDA build of PyTorch makes the photo step much faster. From the `model` folder:

```powershell
..\api\.venv\Scripts\python.exe embed_photos.py C:\data\images C:\data\retrain
```

```powershell
..\api\.venv\Scripts\python.exe retrain.py C:\data\properties.csv C:\data\images C:\data\retrain
```

Then copy `rf_nuotr_model.pkl` from the work folder into `model/`. Results and timings of the
current model are in `model/results/`.

Only load `.pkl` files you trust: unpickling can execute code.
