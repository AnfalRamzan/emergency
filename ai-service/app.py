from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

# Emergency keywords
emergency_keywords = {
    'accident': ['accident', 'crash', 'collision', 'car crash', 'vehicle', 'hit', 'bump'],
    'medical': ['heart', 'chest pain', 'bleeding', 'unconscious', 'breath', 'medical', 'injury', 'stroke', 'attack', 'saans', 'pain'],
    'fire': ['fire', 'aag', 'burning', 'smoke', 'flames', 'blaze', 'gas leakage'],
    'crime': ['theft', 'robbery', 'attack', 'fight', 'shooting', 'gun', 'break in', 'assault']
}

severity_keywords = {
    'critical': ['critical', 'severe', 'heavy bleeding', 'unconscious', 'not breathing', 'dying', 'blood everywhere', 'serious'],
    'moderate': ['bleeding', 'pain', 'difficulty', 'injury', 'hurt'],
    'minor': ['small', 'little', 'slight', 'minor']
}

fake_indicators = ['test', 'testing', 'just checking', 'joke', 'lol', 'haha', 'kidding', 'fake', 'trial', 'demo']

@app.route('/analyze', methods=['POST'])
def analyze():
    data = request.json
    text = data.get('text', '').lower()
    
    # Detect emergency type
    scores = {'accident': 0, 'medical': 0, 'fire': 0, 'crime': 0}
    
    for etype, keywords in emergency_keywords.items():
        for keyword in keywords:
            if keyword in text:
                scores[etype] += 1
    
    emergency_type = max(scores, key=scores.get)
    if scores[emergency_type] == 0:
        emergency_type = 'medical'
    
    # Detect severity
    severity_score = 0
    for sev, keywords in severity_keywords.items():
        for keyword in keywords:
            if keyword in text:
                if sev == 'critical':
                    severity_score += 3
                elif sev == 'moderate':
                    severity_score += 1
    
    if severity_score >= 2:
        severity = 'critical'
    elif severity_score >= 1:
        severity = 'moderate'
    else:
        severity = 'minor'
    
    # Detect fake alert
    fake_score = 0
    for word in fake_indicators:
        if word in text:
            fake_score += 0.3
    
    if 'help' in text:
        fake_score -= 0.2
    
    if any(w in text for w in ['accident', 'fire', 'bleeding', 'attack']):
        fake_score -= 0.3
    
    is_fake = fake_score > 0.5
    confidence = max(0, min(1, fake_score))
    
    # Extract keywords found
    found_keywords = []
    for etype, keywords in emergency_keywords.items():
        for keyword in keywords:
            if keyword in text:
                found_keywords.append(keyword)
    
    return jsonify({
        'emergency_type': emergency_type,
        'severity': severity,
        'is_fake': is_fake,
        'confidence': confidence,
        'keywords': found_keywords[:5],
        'message': 'Analysis complete'
    })

@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'service': 'AI Emergency Classifier'})

if __name__ == '__main__':
    print("🚀 AI Emergency Classifier Service")
    print("📍 Running on http://localhost:5001")
    print("📝 POST /analyze - Analyze emergency text")
    app.run(host='0.0.0.0', port=5001, debug=True)