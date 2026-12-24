"""Melatih KNN untuk klasifikasi rentang harga ponsel.
Jalankan: python train_model.py  -> membuat model/*.joblib dan static/data/stats.json
"""
import json
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier
from sklearn.preprocessing import StandardScaler

B = Path(__file__).resolve().parent
LABELS = ["Murah", "Menengah", "Mahal", "Sangat Mahal"]


def main(test_size=0.2, seed=42):
    df = pd.read_csv(B / "data" / "train.csv")
    feats = [c for c in df.columns if c != "price_range"]
    X, y = df[feats], df["price_range"]

    # 1) split dulu, baru scaling (hindari data leakage)
    Xtr, Xte, ytr, yte = train_test_split(
        X, y, test_size=test_size, random_state=seed, stratify=y)
    sc = StandardScaler().fit(Xtr)
    Xtr_s, Xte_s = sc.transform(Xtr), sc.transform(Xte)

    # 2) elbow: error rate untuk K = 1..40
    errs = [float(np.mean(KNeighborsClassifier(n_neighbors=k).fit(Xtr_s, ytr)
                          .predict(Xte_s) != yte)) for k in range(1, 41)]
    smooth = np.convolve(errs, np.ones(3) / 3, mode="same")
    smooth[0] = smooth[-1] = np.inf          # abaikan tepi kurva
    best_k = int(np.argmin(smooth)) + 1      # error rendah DAN stabil

    # 3) model final + evaluasi
    knn = KNeighborsClassifier(n_neighbors=best_k).fit(Xtr_s, ytr)
    pred = knn.predict(Xte_s)
    rep = classification_report(yte, pred, target_names=LABELS, output_dict=True)

    (B / "model").mkdir(exist_ok=True)
    (B / "static" / "data").mkdir(parents=True, exist_ok=True)
    joblib.dump(knn, B / "model" / "knn_model.joblib")
    joblib.dump(sc, B / "model" / "scaler.joblib")

    ranges = {f: {"min": float(df[f].min()), "max": float(df[f].max()),
                  "median": float(df[f].median()),
                  "step": 1 if (df[f] % 1 == 0).all() else 0.1} for f in feats}
    means = df.groupby("price_range")[feats].mean()
    class_means = {str(c): {f: round(float(means.loc[c, f]), 0 if ranges[f]["step"] == 1 else 1)
                            for f in feats} for c in range(4)}
    corr = df.corr()["price_range"].drop("price_range")
    top = corr.abs().sort_values(ascending=False).head(8).index

    def row(name, r):
        return {"kelas": name, "precision": float(r["precision"]), "recall": float(r["recall"]),
                "f1": float(r["f1-score"]), "support": int(r["support"])}

    stats = {
        "labels": LABELS, "features": feats, "n": len(df),
        "n_train": len(Xtr), "n_test": len(Xte),
        "class_counts": [int((y == c).sum()) for c in range(4)],
        "ram_mean": [float(df[df.price_range == c].ram.mean()) for c in range(4)],
        "corr": {k: float(corr[k]) for k in top},
        "errors": errs, "best_k": best_k,
        "accuracy": float(accuracy_score(yte, pred)),
        "cm": confusion_matrix(yte, pred).tolist(),
        "report": [row(l, rep[l]) for l in LABELS] + [row("Macro avg", rep["macro avg"])],
        "ranges": ranges, "class_means": class_means,
    }
    (B / "static" / "data" / "stats.json").write_text(json.dumps(stats), encoding="utf-8")
    print(f"K terbaik = {best_k} | akurasi test = {stats['accuracy']:.4f}")
    return stats


if __name__ == "__main__":
    main()
