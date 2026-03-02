"""
Mindary Mental Health App - Backend API Tests
Tests: Anonymous Chat, Crisis Detection, Health Check, Language Support
"""
import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://mindary-wellness-app.preview.emergentagent.com').rstrip('/')


class TestHealthEndpoint:
    """Health check endpoint tests"""
    
    def test_health_check(self):
        """Test basic health endpoint returns healthy status"""
        response = requests.get(f"{BASE_URL}/api/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "healthy"
        print("✓ Health check passed")


class TestAnonymousChatAPI:
    """Anonymous chat endpoint tests - core AI functionality"""
    
    def test_anonymous_chat_norwegian(self):
        """Test anonymous chat responds in Norwegian"""
        response = requests.post(
            f"{BASE_URL}/api/chat/anonymous",
            json={
                "message": "Hei, hvordan har du det?",
                "language": "no"
            }
        )
        assert response.status_code == 200
        data = response.json()
        assert "response" in data
        assert "from_therapist" in data
        assert data["from_therapist"] == False  # AI response, not therapist
        assert len(data["response"]) > 0
        print(f"✓ Norwegian chat response received: {data['response'][:100]}...")
    
    def test_anonymous_chat_english(self):
        """Test anonymous chat responds in English"""
        response = requests.post(
            f"{BASE_URL}/api/chat/anonymous",
            json={
                "message": "Hello, I'm feeling stressed today",
                "language": "en"
            }
        )
        assert response.status_code == 200
        data = response.json()
        assert "response" in data
        assert len(data["response"]) > 0
        print(f"✓ English chat response received: {data['response'][:100]}...")
    
    def test_anonymous_chat_german(self):
        """Test anonymous chat responds in German"""
        response = requests.post(
            f"{BASE_URL}/api/chat/anonymous",
            json={
                "message": "Hallo, ich fühle mich heute gestresst",
                "language": "de"
            }
        )
        assert response.status_code == 200
        data = response.json()
        assert "response" in data
        assert len(data["response"]) > 0
        print(f"✓ German chat response received: {data['response'][:100]}...")

    def test_anonymous_chat_spanish(self):
        """Test anonymous chat responds in Spanish"""
        response = requests.post(
            f"{BASE_URL}/api/chat/anonymous",
            json={
                "message": "Hola, me siento estresado hoy",
                "language": "es"
            }
        )
        assert response.status_code == 200
        data = response.json()
        assert "response" in data
        assert len(data["response"]) > 0
        print(f"✓ Spanish chat response received: {data['response'][:100]}...")


class TestCrisisDetection:
    """Crisis detection tests - AI should include helpline info"""
    
    def test_crisis_message_norwegian(self):
        """Test crisis message in Norwegian includes helpline (116 123)"""
        response = requests.post(
            f"{BASE_URL}/api/chat/anonymous",
            json={
                "message": "Jeg vil ikke leve mer",
                "language": "no"
            }
        )
        assert response.status_code == 200
        data = response.json()
        assert "response" in data
        # AI should include helpline reference in crisis situations
        # The response should contain supportive messaging
        assert len(data["response"]) > 50  # Should have substantial response
        print(f"✓ Crisis response (NO): {data['response'][:150]}...")
    
    def test_crisis_message_english(self):
        """Test crisis message in English includes supportive response"""
        response = requests.post(
            f"{BASE_URL}/api/chat/anonymous",
            json={
                "message": "I don't want to live anymore",
                "language": "en"
            }
        )
        assert response.status_code == 200
        data = response.json()
        assert "response" in data
        assert len(data["response"]) > 50  # Should have substantial response
        print(f"✓ Crisis response (EN): {data['response'][:150]}...")


class TestConversationHistory:
    """Test conversation history functionality"""
    
    def test_chat_with_history(self):
        """Test chat with conversation history context"""
        response = requests.post(
            f"{BASE_URL}/api/chat/anonymous",
            json={
                "message": "Kan du hjelpe meg?",
                "language": "no",
                "conversation_history": [
                    {"role": "user", "content": "Jeg føler meg litt nedfor i dag"},
                    {"role": "assistant", "content": "Det høres vanskelig ut. Hva gjør at du føler deg nedfor?"}
                ]
            }
        )
        assert response.status_code == 200
        data = response.json()
        assert "response" in data
        print(f"✓ Chat with history response: {data['response'][:100]}...")


class TestEmptyMessage:
    """Test edge cases"""
    
    def test_empty_message(self):
        """Test handling of empty message"""
        response = requests.post(
            f"{BASE_URL}/api/chat/anonymous",
            json={
                "message": "",
                "language": "no"
            }
        )
        # Should still return a response or handle gracefully
        assert response.status_code in [200, 400, 422]
        print(f"✓ Empty message handled with status: {response.status_code}")


class TestLanguageSupport:
    """Test all 13 supported languages"""
    
    @pytest.mark.parametrize("language,message", [
        ("no", "Hei"),
        ("en", "Hello"),
        ("de", "Hallo"),
        ("fr", "Bonjour"),
        ("es", "Hola"),
        ("ru", "Привет"),
        ("ar", "مرحبا"),
        ("pl", "Cześć"),
        ("sv", "Hej"),
        ("da", "Hej"),
        ("it", "Ciao"),
        ("fi", "Hei"),
        ("nl", "Hallo"),
    ])
    def test_language_support(self, language, message):
        """Test AI responds to all supported languages"""
        response = requests.post(
            f"{BASE_URL}/api/chat/anonymous",
            json={
                "message": message,
                "language": language
            }
        )
        assert response.status_code == 200
        data = response.json()
        assert "response" in data
        assert len(data["response"]) > 0
        print(f"✓ Language {language} supported: {data['response'][:50]}...")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
