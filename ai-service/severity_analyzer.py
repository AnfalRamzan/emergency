class SeverityAnalyzer:
    def __init__(self):
        self.critical_keywords = [
            'critical', 'severe', 'heavy bleeding', 'unconscious',
            'not breathing', 'death', 'dying', 'massive',
            'blood everywhere', 'serious', 'emergency', 'urgent'
        ]
        
        self.moderate_keywords = [
            'bleeding', 'pain', 'difficulty', 'moderate',
            'conscious', 'walking', 'minor injury'
        ]
        
    def analyze(self, text):
        score = 0
        
        # Check critical keywords
        for word in self.critical_keywords:
            if word in text:
                score += 3
                
        # Check moderate keywords
        for word in self.moderate_keywords:
            if word in text:
                score += 1
                
        # Check for urgency indicators
        if 'help' in text or 'emergency' in text:
            score += 1
            
        if score >= 3:
            return 'critical'
        elif score >= 1:
            return 'moderate'
        else:
            return 'minor'