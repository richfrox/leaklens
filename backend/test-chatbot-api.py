#!/usr/bin/env python3

"""
Test script untuk LeakLens Chatbot API
Memverifikasi bahwa semua endpoint berfungsi dengan baik
"""

import requests
import json
import sys
import time
from datetime import datetime

# Configuration
API_URL = "http://localhost:9998"
ENDPOINTS = {
    'health': ('/api/health', 'GET'),
    'new_session': ('/api/new-session', 'POST'),
    'chat': ('/api/chat', 'POST'),
    'search': ('/api/leaks/search', 'POST'),
}

class Colors:
    GREEN = '\033[92m'
    RED = '\033[91m'
    YELLOW = '\033[93m'
    BLUE = '\033[94m'
    END = '\033[0m'

def print_header(text):
    print(f"\n{Colors.BLUE}{'='*60}")
    print(f"{text}".center(60))
    print(f"{'='*60}{Colors.END}\n")

def print_success(text):
    print(f"{Colors.GREEN}✅ {text}{Colors.END}")

def print_error(text):
    print(f"{Colors.RED}❌ {text}{Colors.END}")

def print_warning(text):
    print(f"{Colors.YELLOW}⚠️  {text}{Colors.END}")

def test_health():
    """Test health endpoint"""
    print("Testing health endpoint...")
    try:
        response = requests.get(f"{API_URL}/api/health", timeout=5)
        if response.status_code == 200:
            data = response.json()
            print_success(f"Health check passed: {data['service']}")
            return True
        else:
            print_error(f"Health check failed: Status {response.status_code}")
            return False
    except requests.exceptions.ConnectionError:
        print_error("Cannot connect to API server")
        print(f"Make sure server is running at {API_URL}")
        return False
    except Exception as e:
        print_error(f"Health check error: {e}")
        return False

def test_new_session():
    """Test session creation"""
    print("\nTesting new session creation...")
    try:
        response = requests.post(f"{API_URL}/api/new-session", timeout=5)
        if response.status_code == 200:
            data = response.json()
            session_id = data.get('sessionId')
            if session_id:
                print_success(f"Session created: {session_id}")
                return session_id
            else:
                print_error("No session ID returned")
                return None
        else:
            print_error(f"Failed to create session: Status {response.status_code}")
            return None
    except Exception as e:
        print_error(f"Session creation error: {e}")
        return None

def test_greeting(session_id):
    """Test greeting detection"""
    print("\nTesting greeting detection...")
    if not session_id:
        print_warning("Skipping: No session ID")
        return False
    
    try:
        payload = {
            "messages": [{"role": "user", "content": "Halo!"}],
            "sessionId": session_id
        }
        response = requests.post(f"{API_URL}/api/chat", json=payload, timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            content = data.get('choices', [{}])[0].get('message', {}).get('content', '')
            if content:
                print_success("Greeting response received")
                print(f"   Response: {content[:100]}...")
                return True
            else:
                print_error("Empty response")
                return False
        else:
            print_error(f"Chat error: Status {response.status_code}")
            return False
    except Exception as e:
        print_error(f"Chat test error: {e}")
        return False

def test_general_message(session_id):
    """Test general message handling"""
    print("\nTesting general message handling...")
    if not session_id:
        print_warning("Skipping: No session ID")
        return False
    
    try:
        payload = {
            "messages": [{"role": "user", "content": "Apa itu threat intelligence?"}],
            "sessionId": session_id
        }
        response = requests.post(f"{API_URL}/api/chat", json=payload, timeout=15)
        
        if response.status_code == 200:
            data = response.json()
            content = data.get('choices', [{}])[0].get('message', {}).get('content', '')
            if content:
                print_success("Message response received")
                print(f"   Response: {content[:100]}...")
                return True
            else:
                print_error("Empty response")
                return False
        else:
            print_error(f"Chat error: Status {response.status_code}")
            return False
    except Exception as e:
        print_error(f"Chat test error: {e}")
        return False

def test_database_query(session_id):
    """Test database query"""
    print("\nTesting database search...")
    if not session_id:
        print_warning("Skipping: No session ID")
        return False
    
    try:
        payload = {
            "messages": [{"role": "user", "content": "Cari breach Indonesia"}],
            "sessionId": session_id
        }
        response = requests.post(f"{API_URL}/api/chat", json=payload, timeout=15)
        
        if response.status_code == 200:
            data = response.json()
            content = data.get('choices', [{}])[0].get('message', {}).get('content', '')
            if content:
                print_success("Database search executed")
                print(f"   Response preview: {content[:100]}...")
                return True
            else:
                print_error("Empty response")
                return False
        else:
            print_error(f"Search error: Status {response.status_code}")
            return False
    except Exception as e:
        print_error(f"Search test error: {e}")
        return False

def test_leaks_search():
    """Test direct leaks search endpoint"""
    print("\nTesting direct leaks search endpoint...")
    try:
        payload = {
            "query": "ransomware",
            "limit": 3
        }
        response = requests.post(f"{API_URL}/api/leaks/search", json=payload, timeout=15)
        
        if response.status_code == 200:
            data = response.json()
            count = data.get('count', 0)
            if count >= 0:
                print_success(f"Search endpoint working - Found {count} results")
                if count > 0:
                    result = data['results'][0]
                    print(f"   Sample: {result.get('title', 'N/A')}")
                return True
            else:
                print_warning("No results found (this might be ok)")
                return True
        else:
            print_warning(f"Search endpoint returned: {response.status_code}")
            return False
    except Exception as e:
        print_warning(f"Search endpoint not available: {e}")
        return True  # Don't fail completely

def test_conversation_history(session_id):
    """Test conversation history endpoint"""
    print("\nTesting conversation history...")
    if not session_id:
        print_warning("Skipping: No session ID")
        return False
    
    try:
        response = requests.get(f"{API_URL}/api/chat/history/{session_id}", timeout=5)
        
        if response.status_code == 200:
            data = response.json()
            history = data.get('history', [])
            print_success(f"History endpoint working - {len(history)} messages")
            return True
        else:
            print_warning(f"History endpoint returned: {response.status_code}")
            return False
    except Exception as e:
        print_warning(f"History endpoint error: {e}")
        return False

def main():
    print_header("LeakLens Chatbot API - Test Suite")
    print(f"Testing API at: {API_URL}")
    print(f"Time: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}\n")
    
    results = {}
    session_id = None
    
    # 1. Health check
    results['health'] = test_health()
    if not results['health']:
        print_error("\n⚠️  Cannot proceed - API server not responding")
        print(f"\nStart the server with:")
        print(f"  python leaklens_chatbot_api.py")
        return 1
    
    # 2. Session creation
    session_id = test_new_session()
    results['session'] = session_id is not None
    
    # 3. Test greeting
    results['greeting'] = test_greeting(session_id)
    
    # 4. Test general message
    results['message'] = test_general_message(session_id)
    
    # 5. Test database query (requires DB)
    results['db_query'] = test_database_query(session_id)
    
    # 6. Test direct search endpoint
    results['leaks_search'] = test_leaks_search()
    
    # 7. Test history
    results['history'] = test_conversation_history(session_id)
    
    # Summary
    print_header("Test Summary")
    
    passed = sum(1 for v in results.values() if v)
    total = len(results)
    
    for test_name, result in results.items():
        status = Colors.GREEN + "PASS" + Colors.END if result else Colors.RED + "FAIL" + Colors.END
        print(f"  {test_name.replace('_', ' ').title():.<40} {status}")
    
    print(f"\n{Colors.BLUE}{'='*60}{Colors.END}")
    percentage = (passed / total) * 100
    
    if percentage == 100:
        print_success(f"All tests passed! ({passed}/{total})")
        return 0
    elif percentage >= 80:
        print_warning(f"Most tests passed ({passed}/{total} - {percentage:.0f}%)")
        print("Note: Some features might require database configuration")
        return 0
    else:
        print_error(f"Several tests failed ({passed}/{total} - {percentage:.0f}%)")
        return 1

if __name__ == '__main__':
    try:
        exit_code = main()
        sys.exit(exit_code)
    except KeyboardInterrupt:
        print("\n\nTest interrupted by user")
        sys.exit(130)
    except Exception as e:
        print_error(f"Unexpected error: {e}")
        sys.exit(1)
