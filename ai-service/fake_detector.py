class FakeDetector:
    def __init__(self):
        self.fake_indicators = [
            'test', 'testing', 'just checking', 'joke', 'lol',
            'haha', 'kidding', 'fake', 'trial', 'demo', 'practice'
        ]
        
    def detect(self, text, user_history=None):
        confidence = 0.0
        
        # Check for fake indicator words
        for word in self.fake_indicators:
            if word in text:
                confidence += 0.4
                
        # Check for panic words (real emergency)
        if 'help' in text and len(text) < 50:
            confidence -= 0.3
            
        if any(w in text for w in ['bleeding', 'fire', 'attack', 'crash']):
            confidence -= 0.4
            
        # Check user history if available
        if user_history:
            fake_count = sum(1 for h in user_history if h.get('is_fake'))
            if fake_count > 3:
                confidence += 0.2
                
        is_fake = confidence > 0.6
        
        return is_fake, min(confidence, 1.0)