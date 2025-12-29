#!/usr/bin/env python3
"""
Comprehensive Backend API Testing for Terapidagboken
Tests all authentication, diary, and AI endpoints
"""

import requests
import json
import uuid
from datetime import datetime
import sys
import os

# Base URL from frontend environment
BASE_URL = "https://wellness-notes-1.preview.emergentagent.com/api"

class TerapidagbokenAPITester:
    def __init__(self):
        self.base_url = BASE_URL
        self.session = requests.Session()
        self.auth_token = None
        self.test_user_email = f"testuser_{uuid.uuid4().hex[:8]}@example.com"
        self.test_user_password = "SecurePassword123!"
        self.test_user_name = "Test User"
        self.created_entry_id = None
        self.results = {
            "passed": 0,
            "failed": 0,
            "errors": []
        }
    
    def log_result(self, test_name, success, message="", response=None):
        """Log test results"""
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status}: {test_name}")
        if message:
            print(f"   {message}")
        if response and not success:
            print(f"   Status: {response.status_code}")
            try:
                print(f"   Response: {response.json()}")
            except:
                print(f"   Response: {response.text}")
        
        if success:
            self.results["passed"] += 1
        else:
            self.results["failed"] += 1
            self.results["errors"].append(f"{test_name}: {message}")
        print()
    
    def test_health_check(self):
        """Test basic API health"""
        try:
            response = self.session.get(f"{self.base_url}/health")
            success = response.status_code == 200
            self.log_result("Health Check", success, 
                          "API is responding" if success else "API not responding", response)
            return success
        except Exception as e:
            self.log_result("Health Check", False, f"Connection error: {str(e)}")
            return False
    
    def test_user_registration(self):
        """Test POST /api/auth/register"""
        try:
            payload = {
                "email": self.test_user_email,
                "password": self.test_user_password,
                "name": self.test_user_name,
                "preferred_language": "en"
            }
            
            response = self.session.post(f"{self.base_url}/auth/register", json=payload)
            
            if response.status_code == 200:
                data = response.json()
                if "access_token" in data and "user" in data:
                    self.auth_token = data["access_token"]
                    user = data["user"]
                    success = (user["email"] == self.test_user_email and 
                             user["name"] == self.test_user_name and
                             user["preferred_language"] == "en")
                    self.log_result("User Registration", success, 
                                  f"User created with ID: {user.get('user_id')}" if success else "Invalid user data")
                    return success
                else:
                    self.log_result("User Registration", False, "Missing access_token or user in response", response)
                    return False
            else:
                self.log_result("User Registration", False, "Registration failed", response)
                return False
                
        except Exception as e:
            self.log_result("User Registration", False, f"Exception: {str(e)}")
            return False
    
    def test_user_login(self):
        """Test POST /api/auth/login"""
        try:
            payload = {
                "email": self.test_user_email,
                "password": self.test_user_password
            }
            
            response = self.session.post(f"{self.base_url}/auth/login", json=payload)
            
            if response.status_code == 200:
                data = response.json()
                if "access_token" in data and "user" in data:
                    # Update token from login
                    self.auth_token = data["access_token"]
                    user = data["user"]
                    success = user["email"] == self.test_user_email
                    self.log_result("User Login", success, 
                                  f"Login successful for user: {user.get('user_id')}" if success else "User data mismatch")
                    return success
                else:
                    self.log_result("User Login", False, "Missing access_token or user in response", response)
                    return False
            else:
                self.log_result("User Login", False, "Login failed", response)
                return False
                
        except Exception as e:
            self.log_result("User Login", False, f"Exception: {str(e)}")
            return False
    
    def test_get_current_user(self):
        """Test GET /api/auth/me"""
        try:
            headers = {"Authorization": f"Bearer {self.auth_token}"}
            response = self.session.get(f"{self.base_url}/auth/me", headers=headers)
            
            if response.status_code == 200:
                user = response.json()
                success = user["email"] == self.test_user_email
                self.log_result("Get Current User", success, 
                              f"Retrieved user profile: {user.get('name')}" if success else "User data mismatch")
                return success
            else:
                self.log_result("Get Current User", False, "Failed to get user profile", response)
                return False
                
        except Exception as e:
            self.log_result("Get Current User", False, f"Exception: {str(e)}")
            return False
    
    def test_update_profile(self):
        """Test PUT /api/auth/profile"""
        try:
            headers = {"Authorization": f"Bearer {self.auth_token}"}
            payload = {
                "name": "Updated Test User",
                "preferred_language": "no"
            }
            
            response = self.session.put(f"{self.base_url}/auth/profile", json=payload, headers=headers)
            
            if response.status_code == 200:
                user = response.json()
                success = (user["name"] == "Updated Test User" and 
                          user["preferred_language"] == "no")
                self.log_result("Update Profile", success, 
                              f"Profile updated: {user.get('name')}" if success else "Profile update failed")
                return success
            else:
                self.log_result("Update Profile", False, "Failed to update profile", response)
                return False
                
        except Exception as e:
            self.log_result("Update Profile", False, f"Exception: {str(e)}")
            return False
    
    def test_create_diary_entry(self):
        """Test POST /api/diary"""
        try:
            headers = {"Authorization": f"Bearer {self.auth_token}"}
            payload = {
                "situation": "I had a challenging day at work with multiple deadlines",
                "feelings": ["stressed", "overwhelmed", "anxious"],
                "thoughts": "I feel like I can't handle all these responsibilities",
                "body_sensations": "Tight shoulders, rapid heartbeat, tension in jaw",
                "language": "en"
            }
            
            response = self.session.post(f"{self.base_url}/diary", json=payload, headers=headers)
            
            if response.status_code == 200:
                entry = response.json()
                if "entry_id" in entry and entry["situation"] == payload["situation"]:
                    self.created_entry_id = entry["entry_id"]
                    success = (entry["feelings"] == payload["feelings"] and
                             entry["thoughts"] == payload["thoughts"])
                    self.log_result("Create Diary Entry", success, 
                                  f"Entry created with ID: {entry['entry_id']}" if success else "Entry data mismatch")
                    return success
                else:
                    self.log_result("Create Diary Entry", False, "Invalid entry data", response)
                    return False
            else:
                self.log_result("Create Diary Entry", False, "Failed to create entry", response)
                return False
                
        except Exception as e:
            self.log_result("Create Diary Entry", False, f"Exception: {str(e)}")
            return False
    
    def test_get_diary_entries(self):
        """Test GET /api/diary"""
        try:
            headers = {"Authorization": f"Bearer {self.auth_token}"}
            response = self.session.get(f"{self.base_url}/diary", headers=headers)
            
            if response.status_code == 200:
                entries = response.json()
                success = isinstance(entries, list) and len(entries) > 0
                if success and self.created_entry_id:
                    # Check if our created entry is in the list
                    found_entry = any(entry["entry_id"] == self.created_entry_id for entry in entries)
                    success = found_entry
                
                self.log_result("Get Diary Entries", success, 
                              f"Retrieved {len(entries)} entries" if success else "No entries found or entry missing")
                return success
            else:
                self.log_result("Get Diary Entries", False, "Failed to get entries", response)
                return False
                
        except Exception as e:
            self.log_result("Get Diary Entries", False, f"Exception: {str(e)}")
            return False
    
    def test_get_specific_diary_entry(self):
        """Test GET /api/diary/{entry_id}"""
        if not self.created_entry_id:
            self.log_result("Get Specific Diary Entry", False, "No entry ID available for testing")
            return False
        
        try:
            headers = {"Authorization": f"Bearer {self.auth_token}"}
            response = self.session.get(f"{self.base_url}/diary/{self.created_entry_id}", headers=headers)
            
            if response.status_code == 200:
                entry = response.json()
                success = entry["entry_id"] == self.created_entry_id
                self.log_result("Get Specific Diary Entry", success, 
                              f"Retrieved entry: {entry['entry_id']}" if success else "Entry ID mismatch")
                return success
            else:
                self.log_result("Get Specific Diary Entry", False, "Failed to get specific entry", response)
                return False
                
        except Exception as e:
            self.log_result("Get Specific Diary Entry", False, f"Exception: {str(e)}")
            return False
    
    def test_ai_reflection(self):
        """Test POST /api/ai/reflection"""
        try:
            headers = {"Authorization": f"Bearer {self.auth_token}"}
            payload = {
                "situation": "I had a difficult conversation with my manager",
                "feelings": ["frustrated", "disappointed"],
                "thoughts": "Maybe I'm not good enough for this job",
                "body_sensations": "Tight chest, clenched fists",
                "language": "en"
            }
            
            response = self.session.post(f"{self.base_url}/ai/reflection", json=payload, headers=headers)
            
            if response.status_code == 200:
                data = response.json()
                success = "reflection" in data and len(data["reflection"]) > 0
                self.log_result("AI Reflection Generation", success, 
                              f"Generated reflection ({len(data.get('reflection', ''))} chars)" if success else "No reflection generated")
                return success
            else:
                self.log_result("AI Reflection Generation", False, "Failed to generate reflection", response)
                return False
                
        except Exception as e:
            self.log_result("AI Reflection Generation", False, f"Exception: {str(e)}")
            return False
    
    def test_ai_exercise(self):
        """Test POST /api/ai/exercise"""
        try:
            headers = {"Authorization": f"Bearer {self.auth_token}"}
            payload = {
                "situation": "I'm feeling overwhelmed with work tasks",
                "feelings": ["stressed", "anxious"],
                "thoughts": "I have too much to do and not enough time",
                "language": "en"
            }
            
            response = self.session.post(f"{self.base_url}/ai/exercise", json=payload, headers=headers)
            
            if response.status_code == 200:
                data = response.json()
                success = "exercise" in data and len(data["exercise"]) > 0
                self.log_result("AI Exercise Generation", success, 
                              f"Generated exercise ({len(data.get('exercise', ''))} chars)" if success else "No exercise generated")
                return success
            else:
                self.log_result("AI Exercise Generation", False, "Failed to generate exercise", response)
                return False
                
        except Exception as e:
            self.log_result("AI Exercise Generation", False, f"Exception: {str(e)}")
            return False
    
    def test_delete_diary_entry(self):
        """Test DELETE /api/diary/{entry_id}"""
        if not self.created_entry_id:
            self.log_result("Delete Diary Entry", False, "No entry ID available for testing")
            return False
        
        try:
            headers = {"Authorization": f"Bearer {self.auth_token}"}
            response = self.session.delete(f"{self.base_url}/diary/{self.created_entry_id}", headers=headers)
            
            if response.status_code == 200:
                data = response.json()
                success = "message" in data and "deleted" in data["message"].lower()
                self.log_result("Delete Diary Entry", success, 
                              f"Entry deleted: {self.created_entry_id}" if success else "Unexpected response")
                return success
            else:
                self.log_result("Delete Diary Entry", False, "Failed to delete entry", response)
                return False
                
        except Exception as e:
            self.log_result("Delete Diary Entry", False, f"Exception: {str(e)}")
            return False
    
    def test_invalid_auth(self):
        """Test API with invalid authentication"""
        try:
            # Use a fresh session to avoid cookie interference
            fresh_session = requests.Session()
            headers = {"Authorization": "Bearer invalid_token"}
            response = fresh_session.get(f"{self.base_url}/auth/me", headers=headers)
            
            success = response.status_code == 401
            self.log_result("Invalid Auth Handling", success, 
                          "Correctly rejected invalid token" if success else f"Expected 401, got {response.status_code}")
            return success
                
        except Exception as e:
            self.log_result("Invalid Auth Handling", False, f"Exception: {str(e)}")
            return False
    
    def run_all_tests(self):
        """Run all API tests in sequence"""
        print("=" * 60)
        print("TERAPIDAGBOKEN BACKEND API TESTING")
        print("=" * 60)
        print(f"Base URL: {self.base_url}")
        print(f"Test User: {self.test_user_email}")
        print("=" * 60)
        print()
        
        # Test sequence
        tests = [
            self.test_health_check,
            self.test_user_registration,
            self.test_user_login,
            self.test_get_current_user,
            self.test_update_profile,
            self.test_create_diary_entry,
            self.test_get_diary_entries,
            self.test_get_specific_diary_entry,
            self.test_ai_reflection,
            self.test_ai_exercise,
            self.test_delete_diary_entry,
            self.test_invalid_auth
        ]
        
        for test in tests:
            test()
        
        # Summary
        print("=" * 60)
        print("TEST SUMMARY")
        print("=" * 60)
        print(f"✅ Passed: {self.results['passed']}")
        print(f"❌ Failed: {self.results['failed']}")
        print(f"📊 Total: {self.results['passed'] + self.results['failed']}")
        
        if self.results['errors']:
            print("\n🚨 FAILED TESTS:")
            for error in self.results['errors']:
                print(f"   • {error}")
        
        print("=" * 60)
        
        return self.results['failed'] == 0

if __name__ == "__main__":
    tester = TerapidagbokenAPITester()
    success = tester.run_all_tests()
    sys.exit(0 if success else 1)