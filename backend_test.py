#!/usr/bin/env python3
"""
Backend API Testing for Terapidagboken - Game Progress Tracking Endpoints
Testing the new game progress tracking functionality
"""

import requests
import json
import sys
from datetime import datetime

# Configuration
BACKEND_URL = "https://mindary-wellness-app.preview.emergentagent.com/api"
TEST_EMAIL = "123test@test.com"
TEST_PASSWORD = "123test"

class GameProgressTester:
    def __init__(self):
        self.session = requests.Session()
        self.jwt_token = None
        self.test_results = []
        
    def log_test(self, test_name, success, details="", response_data=None):
        """Log test results"""
        status = "✅ PASS" if success else "❌ FAIL"
        result = {
            "test": test_name,
            "status": status,
            "details": details,
            "timestamp": datetime.now().isoformat(),
            "response_data": response_data
        }
        self.test_results.append(result)
        print(f"{status}: {test_name}")
        if details:
            print(f"   Details: {details}")
        if not success and response_data:
            print(f"   Response: {response_data}")
        print()

    def login(self):
        """Login to get JWT token"""
        try:
            login_data = {
                "email": TEST_EMAIL,
                "password": TEST_PASSWORD
            }
            
            response = self.session.post(
                f"{BACKEND_URL}/auth/login",
                json=login_data,
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code == 200:
                data = response.json()
                self.jwt_token = data.get("access_token")
                self.session.headers.update({
                    "Authorization": f"Bearer {self.jwt_token}"
                })
                self.log_test(
                    "User Login", 
                    True, 
                    f"Successfully logged in as {TEST_EMAIL}",
                    {"user_id": data.get("user", {}).get("user_id")}
                )
                return True
            else:
                self.log_test(
                    "User Login", 
                    False, 
                    f"Login failed with status {response.status_code}",
                    response.text
                )
                return False
                
        except Exception as e:
            self.log_test("User Login", False, f"Login error: {str(e)}")
            return False

    def test_get_all_progress_empty(self):
        """Test GET /api/game/progress - should be empty initially"""
        try:
            response = self.session.get(f"{BACKEND_URL}/game/progress")
            
            if response.status_code == 200:
                data = response.json()
                progress_list = data.get("progress", [])
                
                self.log_test(
                    "Get All Game Progress (Initial)", 
                    True, 
                    f"Retrieved progress list with {len(progress_list)} items",
                    {"progress_count": len(progress_list)}
                )
                return True
            else:
                self.log_test(
                    "Get All Game Progress (Initial)", 
                    False, 
                    f"Failed with status {response.status_code}",
                    response.text
                )
                return False
                
        except Exception as e:
            self.log_test("Get All Game Progress (Initial)", False, f"Error: {str(e)}")
            return False

    def test_create_progress(self):
        """Test POST /api/game/progress - Create/update progress"""
        try:
            progress_data = {
                "category_id": "concepts",
                "question_ids_answered": ["concepts_q0", "concepts_q1", "concepts_q2"],
                "correct_count": 2,
                "total_count": 3
            }
            
            response = self.session.post(
                f"{BACKEND_URL}/game/progress",
                json=progress_data,
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code == 200:
                data = response.json()
                
                # Verify the response contains expected fields
                expected_fields = ["user_id", "category_id", "question_ids_answered", 
                                 "total_correct", "total_answered", "best_score", 
                                 "best_score_total", "sessions_played", "last_played"]
                
                missing_fields = [field for field in expected_fields if field not in data]
                
                if not missing_fields:
                    # Verify data integrity
                    checks = [
                        data["category_id"] == "concepts",
                        data["question_ids_answered"] == ["concepts_q0", "concepts_q1", "concepts_q2"],
                        data["total_correct"] == 2,
                        data["total_answered"] == 3,
                        data["best_score"] == 2,
                        data["best_score_total"] == 3,
                        data["sessions_played"] == 1
                    ]
                    
                    if all(checks):
                        self.log_test(
                            "Create Game Progress", 
                            True, 
                            "Progress created successfully with correct data",
                            {
                                "category": data["category_id"],
                                "questions_answered": len(data["question_ids_answered"]),
                                "score": f"{data['best_score']}/{data['best_score_total']}",
                                "sessions": data["sessions_played"]
                            }
                        )
                        return True
                    else:
                        self.log_test(
                            "Create Game Progress", 
                            False, 
                            "Data integrity check failed",
                            data
                        )
                        return False
                else:
                    self.log_test(
                        "Create Game Progress", 
                        False, 
                        f"Missing fields: {missing_fields}",
                        data
                    )
                    return False
            else:
                self.log_test(
                    "Create Game Progress", 
                    False, 
                    f"Failed with status {response.status_code}",
                    response.text
                )
                return False
                
        except Exception as e:
            self.log_test("Create Game Progress", False, f"Error: {str(e)}")
            return False

    def test_get_category_progress(self):
        """Test GET /api/game/progress/concepts - Get progress for specific category"""
        try:
            response = self.session.get(f"{BACKEND_URL}/game/progress/concepts")
            
            if response.status_code == 200:
                data = response.json()
                
                # Verify the progress data for concepts category
                expected_data = {
                    "category_id": "concepts",
                    "question_ids_answered": ["concepts_q0", "concepts_q1", "concepts_q2"],
                    "total_correct": 2,
                    "total_answered": 3,
                    "best_score": 2,
                    "best_score_total": 3,
                    "sessions_played": 1
                }
                
                checks = [
                    data.get("category_id") == expected_data["category_id"],
                    data.get("question_ids_answered") == expected_data["question_ids_answered"],
                    data.get("total_correct") == expected_data["total_correct"],
                    data.get("total_answered") == expected_data["total_answered"],
                    data.get("best_score") == expected_data["best_score"],
                    data.get("best_score_total") == expected_data["best_score_total"],
                    data.get("sessions_played") == expected_data["sessions_played"]
                ]
                
                if all(checks):
                    self.log_test(
                        "Get Category Progress", 
                        True, 
                        "Category progress retrieved correctly",
                        {
                            "category": data["category_id"],
                            "questions_answered": len(data["question_ids_answered"]),
                            "score": f"{data['best_score']}/{data['best_score_total']}",
                            "sessions": data["sessions_played"]
                        }
                    )
                    return True
                else:
                    self.log_test(
                        "Get Category Progress", 
                        False, 
                        "Progress data doesn't match expected values",
                        data
                    )
                    return False
            else:
                self.log_test(
                    "Get Category Progress", 
                    False, 
                    f"Failed with status {response.status_code}",
                    response.text
                )
                return False
                
        except Exception as e:
            self.log_test("Get Category Progress", False, f"Error: {str(e)}")
            return False

    def test_update_progress_accumulation(self):
        """Test POST /api/game/progress again to verify progress accumulates"""
        try:
            # Add more progress with some overlapping questions
            progress_data = {
                "category_id": "concepts",
                "question_ids_answered": ["concepts_q2", "concepts_q3", "concepts_q4"],
                "correct_count": 3,
                "total_count": 3
            }
            
            response = self.session.post(
                f"{BACKEND_URL}/game/progress",
                json=progress_data,
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code == 200:
                data = response.json()
                
                # Verify accumulation logic
                expected_questions = ["concepts_q0", "concepts_q1", "concepts_q2", "concepts_q3", "concepts_q4"]
                expected_total_correct = 5  # 2 + 3
                expected_total_answered = 6  # 3 + 3
                expected_sessions = 2
                expected_best_score = 3  # Better score from second session
                expected_best_total = 3
                
                checks = [
                    set(data["question_ids_answered"]) == set(expected_questions),
                    data["total_correct"] == expected_total_correct,
                    data["total_answered"] == expected_total_answered,
                    data["sessions_played"] == expected_sessions,
                    data["best_score"] == expected_best_score,
                    data["best_score_total"] == expected_best_total
                ]
                
                if all(checks):
                    self.log_test(
                        "Progress Accumulation", 
                        True, 
                        "Progress accumulates correctly across sessions",
                        {
                            "unique_questions": len(data["question_ids_answered"]),
                            "total_score": f"{data['total_correct']}/{data['total_answered']}",
                            "best_score": f"{data['best_score']}/{data['best_score_total']}",
                            "sessions": data["sessions_played"]
                        }
                    )
                    return True
                else:
                    self.log_test(
                        "Progress Accumulation", 
                        False, 
                        "Progress accumulation logic failed",
                        {
                            "expected_questions": expected_questions,
                            "actual_questions": data["question_ids_answered"],
                            "expected_totals": f"{expected_total_correct}/{expected_total_answered}",
                            "actual_totals": f"{data['total_correct']}/{data['total_answered']}",
                            "data": data
                        }
                    )
                    return False
            else:
                self.log_test(
                    "Progress Accumulation", 
                    False, 
                    f"Failed with status {response.status_code}",
                    response.text
                )
                return False
                
        except Exception as e:
            self.log_test("Progress Accumulation", False, f"Error: {str(e)}")
            return False

    def test_get_all_progress_populated(self):
        """Test GET /api/game/progress - should now contain data"""
        try:
            response = self.session.get(f"{BACKEND_URL}/game/progress")
            
            if response.status_code == 200:
                data = response.json()
                progress_list = data.get("progress", [])
                
                if len(progress_list) > 0:
                    concepts_progress = next((p for p in progress_list if p["category_id"] == "concepts"), None)
                    
                    if concepts_progress:
                        self.log_test(
                            "Get All Game Progress (Populated)", 
                            True, 
                            f"Retrieved {len(progress_list)} progress entries including concepts",
                            {
                                "total_entries": len(progress_list),
                                "concepts_sessions": concepts_progress["sessions_played"],
                                "concepts_score": f"{concepts_progress['best_score']}/{concepts_progress['best_score_total']}"
                            }
                        )
                        return True
                    else:
                        self.log_test(
                            "Get All Game Progress (Populated)", 
                            False, 
                            "Concepts progress not found in list",
                            progress_list
                        )
                        return False
                else:
                    self.log_test(
                        "Get All Game Progress (Populated)", 
                        False, 
                        "Progress list is still empty",
                        data
                    )
                    return False
            else:
                self.log_test(
                    "Get All Game Progress (Populated)", 
                    False, 
                    f"Failed with status {response.status_code}",
                    response.text
                )
                return False
                
        except Exception as e:
            self.log_test("Get All Game Progress (Populated)", False, f"Error: {str(e)}")
            return False

    def test_reset_category_progress(self):
        """Test DELETE /api/game/progress/concepts - Reset progress for category"""
        try:
            response = self.session.delete(f"{BACKEND_URL}/game/progress/concepts")
            
            if response.status_code == 200:
                data = response.json()
                
                if data.get("success") and "reset" in data.get("message", "").lower():
                    # Verify the progress was actually reset
                    verify_response = self.session.get(f"{BACKEND_URL}/game/progress/concepts")
                    
                    if verify_response.status_code == 200:
                        verify_data = verify_response.json()
                        
                        # Should return default empty progress
                        expected_empty = {
                            "category_id": "concepts",
                            "question_ids_answered": [],
                            "total_correct": 0,
                            "total_answered": 0,
                            "best_score": 0,
                            "best_score_total": 0,
                            "sessions_played": 0
                        }
                        
                        checks = [
                            verify_data.get("category_id") == expected_empty["category_id"],
                            verify_data.get("question_ids_answered") == expected_empty["question_ids_answered"],
                            verify_data.get("total_correct") == expected_empty["total_correct"],
                            verify_data.get("total_answered") == expected_empty["total_answered"],
                            verify_data.get("best_score") == expected_empty["best_score"],
                            verify_data.get("best_score_total") == expected_empty["best_score_total"],
                            verify_data.get("sessions_played") == expected_empty["sessions_played"]
                        ]
                        
                        if all(checks):
                            self.log_test(
                                "Reset Category Progress", 
                                True, 
                                "Progress reset successfully and verified",
                                {"reset_confirmed": True}
                            )
                            return True
                        else:
                            self.log_test(
                                "Reset Category Progress", 
                                False, 
                                "Progress not properly reset",
                                verify_data
                            )
                            return False
                    else:
                        self.log_test(
                            "Reset Category Progress", 
                            False, 
                            "Could not verify reset",
                            verify_response.text
                        )
                        return False
                else:
                    self.log_test(
                        "Reset Category Progress", 
                        False, 
                        "Reset response doesn't indicate success",
                        data
                    )
                    return False
            else:
                self.log_test(
                    "Reset Category Progress", 
                    False, 
                    f"Failed with status {response.status_code}",
                    response.text
                )
                return False
                
        except Exception as e:
            self.log_test("Reset Category Progress", False, f"Error: {str(e)}")
            return False

    def test_user_isolation(self):
        """Test that progress is user-specific (basic check)"""
        try:
            # This test verifies that the current user's progress is isolated
            # We can't test with another user without additional credentials
            # But we can verify the user_id is correctly set in responses
            
            # Create some progress
            progress_data = {
                "category_id": "isolation_test",
                "question_ids_answered": ["test_q1"],
                "correct_count": 1,
                "total_count": 1
            }
            
            create_response = self.session.post(
                f"{BACKEND_URL}/game/progress",
                json=progress_data,
                headers={"Content-Type": "application/json"}
            )
            
            if create_response.status_code == 200:
                create_data = create_response.json()
                user_id = create_data.get("user_id")
                
                if user_id:
                    # Get all progress and verify user_id consistency
                    all_response = self.session.get(f"{BACKEND_URL}/game/progress")
                    
                    if all_response.status_code == 200:
                        all_data = all_response.json()
                        progress_list = all_data.get("progress", [])
                        
                        # All progress entries should have the same user_id
                        user_ids = [p.get("user_id") for p in progress_list if "user_id" in p]
                        
                        if all(uid == user_id for uid in user_ids):
                            self.log_test(
                                "User Isolation", 
                                True, 
                                f"All progress entries belong to user {user_id}",
                                {"user_id": user_id, "entries_count": len(progress_list)}
                            )
                            
                            # Clean up test data
                            self.session.delete(f"{BACKEND_URL}/game/progress/isolation_test")
                            return True
                        else:
                            self.log_test(
                                "User Isolation", 
                                False, 
                                "Inconsistent user IDs in progress data",
                                {"user_ids": user_ids}
                            )
                            return False
                    else:
                        self.log_test(
                            "User Isolation", 
                            False, 
                            "Could not retrieve all progress for verification",
                            all_response.text
                        )
                        return False
                else:
                    self.log_test(
                        "User Isolation", 
                        False, 
                        "No user_id in progress response",
                        create_data
                    )
                    return False
            else:
                self.log_test(
                    "User Isolation", 
                    False, 
                    f"Could not create test progress: {create_response.status_code}",
                    create_response.text
                )
                return False
                
        except Exception as e:
            self.log_test("User Isolation", False, f"Error: {str(e)}")
            return False

    def run_all_tests(self):
        """Run all game progress tests"""
        print("=" * 60)
        print("TERAPIDAGBOKEN - GAME PROGRESS TRACKING TESTS")
        print("=" * 60)
        print(f"Backend URL: {BACKEND_URL}")
        print(f"Test User: {TEST_EMAIL}")
        print("=" * 60)
        print()
        
        # Login first
        if not self.login():
            print("❌ Cannot proceed without authentication")
            return False
        
        # Run all tests in sequence
        tests = [
            self.test_get_all_progress_empty,
            self.test_create_progress,
            self.test_get_category_progress,
            self.test_update_progress_accumulation,
            self.test_get_all_progress_populated,
            self.test_reset_category_progress,
            self.test_user_isolation
        ]
        
        passed = 0
        total = len(tests)
        
        for test in tests:
            if test():
                passed += 1
        
        print("=" * 60)
        print("TEST SUMMARY")
        print("=" * 60)
        print(f"Total Tests: {total}")
        print(f"Passed: {passed}")
        print(f"Failed: {total - passed}")
        print(f"Success Rate: {(passed/total)*100:.1f}%")
        print("=" * 60)
        
        # Print detailed results
        print("\nDETAILED RESULTS:")
        for result in self.test_results:
            print(f"{result['status']}: {result['test']}")
            if result['details']:
                print(f"   {result['details']}")
        
        return passed == total

if __name__ == "__main__":
    tester = GameProgressTester()
    success = tester.run_all_tests()
    sys.exit(0 if success else 1)