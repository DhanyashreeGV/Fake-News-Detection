from flask import Flask, request, jsonify
import joblib
import re, string
from flask_cors import CORS
from sklearn.feature_extraction import text
import os

app = Flask(__name__)
CORS(app)

# Load model + vectorizer safely
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
log_model = joblib.load(os.path.join(BASE_DIR, "log_model.pkl"))
vectorizer = joblib.load(os.path.join(BASE_DIR, "vectorizer.pkl"))

stop_words = text.ENGLISH_STOP_WORDS

def clean_text(text):
    text = text.lower()
    text = re.sub(f"[{string.punctuation}]", "", text)
    words = text.split()
    words = [w for w in words if w not in stop_words]
    return " ".join(words)

@app.route("/")
def home():
    return "Fake news detection API is running"

@app.route("/predict", methods=["POST"])
def predict():
    data = request.get_json()
    news_text = data.get("news", "")
    if not news_text.strip():
        return jsonify({"error": "Empty text"}), 400

    cleaned = clean_text(news_text)
    vect = vectorizer.transform([cleaned])
    
    # Get prediction and probability
    prediction = log_model.predict(vect)[0]
    proba = log_model.predict_proba(vect)[0]   # gives [prob_fake, prob_real]

    # Map confidence to predicted label
    if prediction == "REAL":
        confidence = proba[1] * 100   # probability for REAL
    else:
        confidence = proba[0] * 100   # probability for FAKE

    return jsonify({
        "prediction": prediction,
        "confidence": round(confidence, 2)  # round to 2 decimals
    })


if __name__ == "__main__":
    app.run(debug=True)
