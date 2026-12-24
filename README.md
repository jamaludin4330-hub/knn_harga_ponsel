# Klasifikasi Rentang Harga Ponsel dengan KNN (TA-10)

Proyek Pembelajaran Mesin (Modul 10, K-Nearest Neighbors). Model KNN memprediksi `price_range` (0 murah, 1 menengah, 2 mahal, 3 sangat mahal) dari 20 spesifikasi ponsel, lalu disajikan lewat web Flask interaktif.

**Dataset:** [Mobile Price Classification](https://www.kaggle.com/datasets/iabhishekofficial/mobile-price-classification), memakai `train.csv` (2.000 baris, kelas seimbang 500 per kelas, tanpa missing value). `test.csv` tidak dipakai karena tidak punya label.

## Isi proyek
| Path | Fungsi |
|---|---|
| `data/train.csv` | Dataset |
| `train_model.py` | Split 80:20 (stratify), StandardScaler, loop K=1..40, model final, simpan model dan `stats.json` |
| `app.py` | Aplikasi Flask: halaman `/`, `/prediksi`, API `POST /api/predict` |
| `templates/`, `static/` | Tampilan (HTML, CSS, JS, Chart.js, gambar SVG) |
| `notebooks/TA10_KNN_Colab_Lengkap.ipynb` | Notebook Colab dengan penjelasan lengkap tiap langkah |
| `notebooks/TA10_KNN_VSCode.ipynb` | Notebook VS Code: Run All langsung membuat model |
| `requirements.txt`, `Procfile` | Dependensi dan perintah deploy |

## Cara menjalankan (VS Code)
```
python -m venv venv
venv\Scripts\activate          # Windows  (Mac/Linux: source venv/bin/activate)
pip install -r requirements.txt
python train_model.py          # membuat model/ dan static/data/stats.json
python app.py                  # buka http://127.0.0.1:5000
```
Alternatif: buka `notebooks/TA10_KNN_VSCode.ipynb`, pilih kernel `venv`, lalu Run All (hasilnya sama dengan `train_model.py`).

## Alur ML
1. Load data, pisahkan X dan y.
2. Split 80:20 dengan `stratify=y`.
3. `StandardScaler` di-fit hanya pada data latih (tanpa data leakage).
4. Elbow: error rate K=1..40 pada data uji; K dipilih dari rata-rata bergerak 3 titik terendah (error rendah dan stabil).
5. Model final, confusion matrix, classification report, analisis bias antar kelas.
6. Simulasi data baru lewat halaman Prediksi atau sel terakhir notebook.

## API
`POST /api/predict` dengan JSON berisi 20 fitur, contoh `{"ram": 3000, "battery_power": 1500, ...}`.
Respons: `{"kelas": 2, "label": "Mahal", "proba": [0, 0.1, 0.7, 0.2], "k": 9}`.

## Deploy
1. Jalankan `python train_model.py`, lalu **commit folder `model/` dan `static/data/`** agar ikut ter-deploy.
2. Push ke GitHub.
3. Di Render (atau layanan serupa): New Web Service, hubungkan repo, Build `pip install -r requirements.txt`, Start `gunicorn app:app`.

## Catatan
- Nilai `px_height = 0` dan `sc_w = 0` pada sebagian data tidak masuk akal secara fisik; dibiarkan apa adanya.
- Memilih K dari data uji bersifat optimistis (sesuai instruksi modul). Untuk riset, gunakan cross-validation.
- Versi scikit-learn saat deploy harus sama dengan saat melatih model, atau latih ulang di server.
