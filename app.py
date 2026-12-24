import json
from pathlib import Path

import joblib
import pandas as pd
from flask import Flask, jsonify, render_template, request

B = Path(__file__).resolve().parent
app = Flask(__name__)


def _load():
    try:
        return (joblib.load(B / "model" / "knn_model.joblib"),
                joblib.load(B / "model" / "scaler.joblib"),
                json.loads((B / "static" / "data" / "stats.json").read_text(encoding="utf-8")))
    except FileNotFoundError:
        return None, None, None


MODEL, SCALER, STATS = _load()


@app.get("/")
def index():
    return render_template("index.html")


@app.get("/prediksi")
def prediksi():
    return render_template("prediksi.html")


@app.post("/api/predict")
def predict():
    if MODEL is None:
        return jsonify(error="Model belum dibuat. Jalankan: python train_model.py"), 503
    d = request.get_json(force=True, silent=True) or {}
    try:
        row = [float(d[f]) for f in STATS["features"]]
    except (KeyError, TypeError, ValueError):
        return jsonify(error="Input tidak lengkap atau bukan angka"), 400
    x = SCALER.transform(pd.DataFrame([row], columns=STATS["features"]))
    proba = MODEL.predict_proba(x)[0]
    k = int(MODEL.predict(x)[0])
    return jsonify(kelas=k, label=STATS["labels"][k], proba=[float(p) for p in proba],
                   k=MODEL.n_neighbors)


if __name__ == "__main__":
    app.run(debug=True)
