# coding: utf-8
# Kainos prognozė vienam originalaus formato įrašui be apmokymo.
# Reikia failo rf_model.pkl (sukuria atsitiktinis_miskas.py, In[76]) ir įdiegtų numpy, pandas,
# scikit-learn, joblib.
import pickle

with open("rf_model.pkl", "rb") as f:
    bundle = pickle.load(f)


def predict_price(rec):
    x = bundle["preprocess"](rec)
    return float(bundle["to_price"](bundle["model"].predict(x))[0])


if __name__ == "__main__":
    example = {"location": "Estepona, Costa del Sol", "title": "3 Bedroom Apartment",
               "bedrooms": 3, "bathrooms": 2, "indoor_sqm": 120, "outdoor_sqm": None,
               "features": "Close to Town|Communal Pool|Sea Views|Lift|Fully Fitted Kitchen"}
    print("Prognozuojama kaina:", round(predict_price(example)), "EUR")
