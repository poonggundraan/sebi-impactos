import urllib.request
import urllib.parse
import json

base = 'http://127.0.0.1:8000'

def test_endpoint(method, path, data=None):
    url = base + path
    try:
        req = urllib.request.Request(url, method=method)
        if data:
            req.add_header('Content-Type', 'application/json')
            req.data = json.dumps(data).encode('utf-8')
        with urllib.request.urlopen(req) as response:
            res = response.read().decode('utf-8')
            print(f'SUCCESS: {method} {path} - Status: {response.status}')
            return True
    except Exception as e:
        print(f'FAILED: {method} {path} - {e}')
        return False

print('--- Testing all endpoints ---')
test_endpoint('GET', '/api/dashboard/stats')
test_endpoint('GET', '/api/dashboard/charts')
test_endpoint('GET', '/api/regulations/')
test_endpoint('GET', '/api/companies/')
test_endpoint('GET', '/api/compliance/tasks')
test_endpoint('GET', '/api/graph/data')
test_endpoint('POST', '/api/simulator/analyze', {'regulation_id': 1})
test_endpoint('POST', '/api/assistant/chat', {'message': 'Hello', 'session_id': '123'})
