from fastapi import APIRouter
from schemas.prediction_schema import PredictionInput

import joblib
import numpy as np

router = APIRouter()

# Load models
bed_model = joblib.load("models/bed_model.pkl")
icu_model = joblib.load("models/icu_model.pkl")
oxygen_model = joblib.load("models/oxygen_model.pkl")
doctor_model = joblib.load("models/doctor_model.pkl")
medicine_model = joblib.load("models/medicine_model.pkl")
emergency_model = joblib.load("models/emergency_model.pkl")


# Name -> Number conversion
disease_map = {
    "COVID": 0,
    "Dengue": 1,
    "Flu": 2
}

season_map = {
    "Summer": 0,
    "Winter": 1,
    "Rainy": 2
}


@router.post("/predict")
def predict(data: PredictionInput):

    features = np.array([[
        data.patient_count,
        disease_map[data.disease_type],
        season_map[data.season],
        data.occupancy_rate,
        data.available_beds
    ]])

    beds = bed_model.predict(features)[0]
    icu = icu_model.predict(features)[0]
    oxygen = oxygen_model.predict(features)[0]
    doctors = doctor_model.predict(features)[0]
    medicine = medicine_model.predict(features)[0]
    emergency = emergency_model.predict(features)[0]

    return {
        "Beds Required": int(beds),
        "ICU Required": int(icu),
        "Oxygen Required": int(oxygen),
        "Doctors Required": int(doctors),
        "Medicine Units": int(medicine),
        "Emergency Level": str(emergency)
    }