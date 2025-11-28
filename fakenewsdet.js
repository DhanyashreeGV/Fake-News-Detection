// ===========================
// Fake News Detector Frontend JS
// ===========================

// DOM Elements
const newsInput = document.getElementById('newsInput');     // textarea/input
const detectBtn = document.getElementById('detectBtn');     // Detect button
const clearBtn = document.getElementById('clearBtn');       // Clear button
const resultBox = document.getElementById('resultBox');     // Result display
const spinner = document.getElementById('spinner');

// Helper to show spinner
function showSpinner(show) {
    if (!spinner) return;
    spinner.style.display = show ? 'block' : 'none';
}

// Helper to show result text with styling
function showResult(type, text) {
    resultBox.className = ''; // reset classes
    resultBox.classList.add('show');

    if (type === 'real') {
        resultBox.classList.add('real');
        resultBox.innerHTML = text || 'Real News';
    } else if (type === 'fake') {
        resultBox.classList.add('fake');
        resultBox.innerHTML = text || 'Fake News';
    } else {
        resultBox.innerHTML = text || '';
    }
}

// Detect Button Click
detectBtn.addEventListener('click', async (e) => {
    e.preventDefault();

    const newsText = newsInput.value.trim();
    if (!newsText) {
        alert("Please enter some news text!");
        return;
    }

    // Show loading
    showSpinner(true);
    showResult('neutral', 'Detecting...');

    try {
      const response = await fetch("http://127.0.0.1:5000/predict", {
    method: "POST",
    headers: {
        "Content-Type": "application/json"
    },
    body: JSON.stringify({ news: newsText })
});


        showSpinner(false);

        if (!response.ok) {
            console.error("Backend returned non-OK:", response.status, response.statusText);
            showResult('neutral', 'Error from backend.');
            return;
        }

        const data = await response.json();
        console.log("Backend response:", data);

        // Handle label
        let labelText = "";
        let resultType = "neutral";

      if (data.prediction && data.prediction.toLowerCase().includes("real")) {
        resultType = "real";
        labelText = `Real News  (Confidence: ${data.confidence}%)`;
      } else if (data.prediction && data.prediction.toLowerCase().includes("fake")) {
        resultType = "fake";
        labelText = `Fake News  (Confidence: ${data.confidence}%)`;
      } else {
        resultType = "neutral";
        labelText = "Unexpected response";
      }

      showResult(resultType, labelText);

    } catch (err) {
        showSpinner(false);
        console.error("Error connecting to backend:", err);
        showResult('neutral', 'Error connecting to backend.');
    }
});

// Clear Button Click
clearBtn.addEventListener('click', (e) => {
    e.preventDefault();
    newsInput.value = '';
    resultBox.className = '';
    resultBox.innerHTML = '';
    showSpinner(false);
});
