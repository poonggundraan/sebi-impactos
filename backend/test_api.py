import urllib.request, json
req = urllib.request.Request('http://localhost:8000/api/sop/generate', data=b'{"regulation_id":1,"company_id":1,"department_id":1}', headers={'Content-Type': 'application/json'})
try:
    response = urllib.request.urlopen(req)
    print('SUCCESS')
    print(response.read().decode('utf-8')[:500])
except Exception as e:
    print('ERROR')
    print(e)
