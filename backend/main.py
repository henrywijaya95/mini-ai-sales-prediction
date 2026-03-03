from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import pandas as pd
import joblib
import os

app = FastAPI(title="Sales AI API")

# Setup CORS agar React bisa akses
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

class PredictData(BaseModel):
    jumlah_penjualan: int
    harga: int
    diskon: int

# --- Endpoint Auth ---
@app.post("/token")
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    if form_data.username == "admin" and form_data.password == "admin123":
        return {"access_token": "token-rahasia-123", "token_type": "bearer"}
    raise HTTPException(status_code=401, detail="User atau Password salah")

# --- Endpoint Ambil Data ---
@app.get("/sales")
async def get_sales(token: str = Depends(oauth2_scheme)):
    if os.path.exists("../data/sales_data.csv"):
        df = pd.read_csv("../data/sales_data.csv")
        return df.head(50).to_dict(orient="records")
    return []

# --- Endpoint Prediksi ---
@app.post("/predict")
async def predict(data: PredictData, token: str = Depends(oauth2_scheme)):
    model_path = "models/sales_model.pkl"
    if not os.path.exists(model_path):
        raise HTTPException(status_code=500, detail="Model belum dilatih")
    
    model = joblib.load(model_path)
    res = model.predict([[data.jumlah_penjualan, data.harga, data.diskon]])
    return {"status": "Laris" if res[0] == 1 else "Tidak Laris"}