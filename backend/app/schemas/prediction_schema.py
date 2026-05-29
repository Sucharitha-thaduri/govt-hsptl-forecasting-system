from pydantic import BaseModel

class PredictionInput(BaseModel):

    patient_count: int
    disease_type: str
    season: str
    occupancy_rate: float
    available_beds: int