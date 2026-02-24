[+] Pulling 140/141
 ✔ kong Pulled                                                                                                          1204.5s 
 ✔ realtime Pulled                                                                                                       952.1s 
 ✔ storage-api Pulled                                                                                                    271.5s 
 ✔ postgres-meta Pulled                                                                                                 1176.2s 
 ⠏ postgrest Pulling                                                                                                    1364.3s 
 ✔ edge-runtime Pulled                                                                                                  1241.7s 
 ✔ postgres Pulled                                                                                                      1364.3s 
 ✔ mailpit Pulled                                                                                                        937.1s 
 ✔ logflare Pulled                                                                                                       926.2s 
 ✔ vector Pulled                                                                                                         643.7s 
 ✔ gotrue Pulled                                                                                                         599.8s 
 ✔ imgproxy Pulled                                                                                                       979.6s 
 ✔ studio Pulled                                                                                                         403.5s 
Starting database...
Initialising schema...
Seeding globals from roles.sql...
WARN: no files matched pattern: supabase/seed.sql
Starting containers...
v14.3: Pulling from supabase/postgrest
78edddf583b4: Pull complete 
Digest: sha256:7c5840727ad683b0fdbfb9810930665b34f8b44884a4dc740aa8844748a2b85e
Status: Downloaded newer image for public.ecr.aws/supabase/postgrest:v14.3
Waiting for health checks...
Started supabase local development setup.

╭──────────────────────────────────────╮
│ 🔧 Development Tools                 │
├─────────┬────────────────────────────┤
│ Studio  │ http://127.0.0.1:54323     │
│ Mailpit │ http://127.0.0.1:54324     │
│ MCP     │ http://127.0.0.1:54321/mcp │
╰─────────┴────────────────────────────╯

╭──────────────────────────────────────────────────────╮
│ 🌐 APIs                                              │
├────────────────┬─────────────────────────────────────┤
│ Project URL    │ http://127.0.0.1:54321              │
│ REST           │ http://127.0.0.1:54321/rest/v1      │
│ GraphQL        │ http://127.0.0.1:54321/graphql/v1   │
│ Edge Functions │ http://127.0.0.1:54321/functions/v1 │
╰────────────────┴─────────────────────────────────────╯

╭───────────────────────────────────────────────────────────────╮
│ ⛁ Database                                                    │
├─────┬─────────────────────────────────────────────────────────┤
│ URL │ postgresql://postgres:postgres@127.0.0.1:54322/postgres │
╰─────┴─────────────────────────────────────────────────────────╯

╭──────────────────────────────────────────────────────────────╮
│ 🔑 Authentication Keys                                       │
├─────────────┬────────────────────────────────────────────────┤
│ Publishable │ sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH │
│ Secret      │ sb_secret_N7UND0UgjKTVK-Uodkm0Hg_xSvEMPvz      │
╰─────────────┴────────────────────────────────────────────────╯

╭───────────────────────────────────────────────────────────────────────────────╮
│ 📦 Storage (S3)                                                               │
├────────────┬──────────────────────────────────────────────────────────────────┤
│ URL        │ http://127.0.0.1:54321/storage/v1/s3                             │
│ Access Key │ 625729a08b95bf1b7ff351a663f3a23c                                 │
│ Secret Key │ 850181e4652dd023b7a98c58ae0d2d34bd487ee0cc3254aed6eda37307425907 │
│ Region     │ local                                                            │
╰────────────┴──────────────────────────────────────────────────────────────────╯
