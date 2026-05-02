import re

class EmergencyClassifier:
    def __init__(self):
        self.keywords = {
            'accident': [
                'accident', 'crash', 'collision', 'hit', 'car crash',
                'vehicle', 'road accident', 'rammed', 'bump'
            ],
            'medical': [
                'heart', 'attack', 'chest pain', 'bleeding', 'unconscious',
                'saans nahi', 'breath', 'fainted', 'medical emergency',
                'injury', 'wound', 'stroke', 'attack', 'seizure'
            ],
            'fire': [
                'fire', 'aag', 'burning', 'smoke', 'flames', 'blaze',
                'gas leakage', 'fire brigade', 'jali', 'fuel fire'
            ],
            'crime': [
                'theft', 'robbery', 'attack', 'fight', 'violence',
                'shooting', 'gun', 'knife', 'break in', 'mugging',
                'harassment', 'assault', 'thief'
            ]
        }
        
    def classify(self, text):
        scores = {k: 0 for k in self.keywords}
        
        for emergency_type, words in self.keywords.items():
            for word in words:
                if word in text:
                    scores[emergency_type] += 1
                    
        # Also check Urdu/Hindi words
        if 'car' in text and ('crash' in text or 'accident' in text):
            scores['accident'] += 3
            
        if 'aag' in text or 'fire' in text:
            scores['fire'] += 3
            
        if 'blood' in text or 'bleeding' in text:
            scores['medical'] += 2
            
        # Return highest score
        best = max(scores, key=scores.get)
        
        # Default to medical if no clear match
        if scores[best] == 0:
            return 'medical'
            
        return best
    
    def extract_keywords(self, text):
        found = []
        for emergency_type, words in self.keywords.items():
            for word in words:
                if word in text:
                    found.append(word)
        return found[:5]  # Top 5 keywords