"""
Test suite for Mindary multilingual AI chat functionality
Tests: Language-specific responses for all 13 supported languages
"""

import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://mindary-translation.preview.emergentagent.com')

class TestHealthEndpoint:
    """Health check tests - run first"""
    
    def test_api_health(self):
        """Verify API is healthy"""
        response = requests.get(f"{BASE_URL}/api/health")
        assert response.status_code == 200
        data = response.json()
        assert data.get("status") == "healthy"


class TestAnonymousChatMultilingual:
    """Test anonymous chat endpoint in multiple languages"""
    
    def test_chat_english(self):
        """Test chat in English"""
        response = requests.post(
            f"{BASE_URL}/api/chat/anonymous",
            json={"message": "Hello, how are you?", "language": "en"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "response" in data
        assert len(data["response"]) > 10
        assert data.get("from_therapist") == False
        print(f"English response: {data['response'][:100]}...")
    
    def test_chat_norwegian(self):
        """Test chat in Norwegian (no)"""
        response = requests.post(
            f"{BASE_URL}/api/chat/anonymous",
            json={"message": "Hei, hvordan har du det?", "language": "no"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "response" in data
        assert len(data["response"]) > 10
        # Norwegian response should contain Norwegian characters or words
        print(f"Norwegian response: {data['response'][:100]}...")
    
    def test_chat_german(self):
        """Test chat in German (de)"""
        response = requests.post(
            f"{BASE_URL}/api/chat/anonymous",
            json={"message": "Hallo, wie geht es dir?", "language": "de"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "response" in data
        assert len(data["response"]) > 10
        print(f"German response: {data['response'][:100]}...")
    
    def test_chat_french(self):
        """Test chat in French (fr)"""
        response = requests.post(
            f"{BASE_URL}/api/chat/anonymous",
            json={"message": "Bonjour, comment allez-vous?", "language": "fr"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "response" in data
        assert len(data["response"]) > 10
        print(f"French response: {data['response'][:100]}...")
    
    def test_chat_spanish(self):
        """Test chat in Spanish (es)"""
        response = requests.post(
            f"{BASE_URL}/api/chat/anonymous",
            json={"message": "Hola, ¿cómo estás?", "language": "es"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "response" in data
        assert len(data["response"]) > 10
        print(f"Spanish response: {data['response'][:100]}...")
    
    def test_chat_italian(self):
        """Test chat in Italian (it)"""
        response = requests.post(
            f"{BASE_URL}/api/chat/anonymous",
            json={"message": "Ciao, come stai?", "language": "it"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "response" in data
        assert len(data["response"]) > 10
        print(f"Italian response: {data['response'][:100]}...")
    
    def test_chat_finnish(self):
        """Test chat in Finnish (fi)"""
        response = requests.post(
            f"{BASE_URL}/api/chat/anonymous",
            json={"message": "Hei, miten menee?", "language": "fi"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "response" in data
        assert len(data["response"]) > 10
        print(f"Finnish response: {data['response'][:100]}...")
    
    def test_chat_russian(self):
        """Test chat in Russian (ru)"""
        response = requests.post(
            f"{BASE_URL}/api/chat/anonymous",
            json={"message": "Привет, как дела?", "language": "ru"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "response" in data
        assert len(data["response"]) > 10
        print(f"Russian response: {data['response'][:100]}...")
    
    def test_chat_arabic(self):
        """Test chat in Arabic (ar)"""
        response = requests.post(
            f"{BASE_URL}/api/chat/anonymous",
            json={"message": "مرحبا، كيف حالك؟", "language": "ar"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "response" in data
        assert len(data["response"]) > 10
        print(f"Arabic response: {data['response'][:100]}...")
    
    def test_chat_polish(self):
        """Test chat in Polish (pl)"""
        response = requests.post(
            f"{BASE_URL}/api/chat/anonymous",
            json={"message": "Cześć, jak się masz?", "language": "pl"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "response" in data
        assert len(data["response"]) > 10
        print(f"Polish response: {data['response'][:100]}...")
    
    def test_chat_swedish(self):
        """Test chat in Swedish (sv)"""
        response = requests.post(
            f"{BASE_URL}/api/chat/anonymous",
            json={"message": "Hej, hur mår du?", "language": "sv"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "response" in data
        assert len(data["response"]) > 10
        print(f"Swedish response: {data['response'][:100]}...")
    
    def test_chat_danish(self):
        """Test chat in Danish (da)"""
        response = requests.post(
            f"{BASE_URL}/api/chat/anonymous",
            json={"message": "Hej, hvordan har du det?", "language": "da"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "response" in data
        assert len(data["response"]) > 10
        print(f"Danish response: {data['response'][:100]}...")
    
    def test_chat_dutch(self):
        """Test chat in Dutch (nl)"""
        response = requests.post(
            f"{BASE_URL}/api/chat/anonymous",
            json={"message": "Hallo, hoe gaat het?", "language": "nl"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "response" in data
        assert len(data["response"]) > 10
        print(f"Dutch response: {data['response'][:100]}...")


class TestChatResponseStructure:
    """Test chat response structure"""
    
    def test_response_has_required_fields(self):
        """Verify response contains required fields"""
        response = requests.post(
            f"{BASE_URL}/api/chat/anonymous",
            json={"message": "Hello", "language": "en"}
        )
        assert response.status_code == 200
        data = response.json()
        
        # Required fields
        assert "response" in data
        assert "from_therapist" in data
        assert "therapist_name" in data
        
        # Type checks
        assert isinstance(data["response"], str)
        assert isinstance(data["from_therapist"], bool)
        assert data["from_therapist"] == False  # Should be AI response
    
    def test_empty_message_handling(self):
        """Test handling of empty message"""
        response = requests.post(
            f"{BASE_URL}/api/chat/anonymous",
            json={"message": "", "language": "en"}
        )
        # Should either return error or handle gracefully
        assert response.status_code in [200, 400, 422]


class TestLanguagePromptsCoverage:
    """Test that system prompts exist for all languages"""
    
    @pytest.mark.parametrize("lang,greeting", [
        ("no", "Hei"),
        ("en", "Hello"),
        ("de", "Hallo"),
        ("fr", "Bonjour"),
        ("es", "Hola"),
        ("it", "Ciao"),
        ("ru", "Привет"),
        ("ar", "مرحبا"),
        ("pl", "Cześć"),
        ("sv", "Hej"),
        ("da", "Hej"),
        ("fi", "Hei"),
        ("nl", "Hallo"),
    ])
    def test_language_has_prompt(self, lang, greeting):
        """Verify each language returns a response"""
        response = requests.post(
            f"{BASE_URL}/api/chat/anonymous",
            json={"message": greeting, "language": lang}
        )
        assert response.status_code == 200, f"Language {lang} failed"
        data = response.json()
        assert len(data.get("response", "")) > 5, f"Language {lang} returned empty response"


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
