LINK: http://agents-playground.livekit.io
URL & TOKEN

LOGIN:
```sh
curl -XPOST http://localhost:8080/api/v1/login -H "Content-Type: application/json" -d '{"email": "michel@gmail.com", "password": "Michel"}' | jq
```

AGENTS:
```sh
curl http://localhost:8080/api/v1/agents/public | jq
```

CALL:
```sh
curl -X POST http://localhost:8080/api/v1/call/start-by-company \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJleHAiOjE3NzY5NTU1NDMsInJvbGUiOiJjbGllbnQiLCJ1c2VyX2lkIjoiZjJjMzI5MDUtNGJmZi00YzZhLTgzODctMmFiODkwNDIyMTA5In0.1ixmIX5tPGYRsmPis9KmD4R3cjorZV4lj6JcyJj9t3g" \
  -H "Content-Type: application/json" \
  -d '{"company_id": "32611e8d-fafe-4a16-b6cf-1acdad7a830d"}' | jq
```