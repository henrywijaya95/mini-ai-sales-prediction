import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score
import joblib
import os

def train_model():
    # Mengarah ke folder data
    try:
        df = pd.read_csv('../data/sales_data.csv')
    except FileNotFoundError:
        print("Error: File sales_data.csv tidak ditemukan di folder /data")
        return

    # Preprocessing
    df['target'] = df['status'].map({'Laris': 1, 'Tidak': 0})
    X = df[['jumlah_penjualan', 'harga', 'diskon']]
    y = df['target']

    # Split data
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    # Training
    model = RandomForestClassifier(n_estimators=100, random_state=42)
    model.fit(X_train, y_train)

    # Evaluasi sederhana
    acc = accuracy_score(y_test, model.predict(X_test))
    print(f"=== Training Selesai ===")
    print(f"Akurasi Model: {acc * 100:.2f}%")

    # Simpan model ke folder backend agar bisa dipakai API
    os.makedirs('../backend/models', exist_ok=True)
    joblib.dump(model, '../backend/models/sales_model.pkl')
    print("✅ Model disimpan di /backend/models/sales_model.pkl")

if __name__ == "__main__":
    train_model()