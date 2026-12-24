<!-- 원문: https://docs.langchain.com/langsmith/fleet/webhooks | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Fleet 웹훅

에이전트 게시를 외부 시스템, CI/CD 파이프라인 또는 사용자 지정 배포 워크플로와 통합합니다.

웹훅은 트리거되면 에이전트의 구성과 파일이 모두 담긴 패키지를 지정된 엔드포인트로 보냅니다.

!!! info

    **보안 참고 사항:**

    - 웹훅 URL은 HTTPS를 사용해야 합니다.
    - 사용자 지정 헤더(예: API 키)는 암호화되어 저장됩니다.
    - 감사 추적을 위해 게시자 ID가 포함됩니다.
    - 웹훅은 에이전트 소유자에게만 표시됩니다.

## 웹훅 추가하기

1. [Settings > Fleet webhooks](https://smith.langchain.com/settings/workspaces/agent-builder-webhooks)로 이동합니다.
2. **Add webhook**을 클릭합니다.
3. 다음을 구성합니다.

    - **Name**: 설명이 담긴 이름입니다(예: "Publish Agent", "Deploy to Production").
    - **URL**: 웹훅을 받을 HTTPS 엔드포인트입니다.
    - **Headers**(선택 사항): 인증을 위한 사용자 지정 헤더입니다(암호화되어 저장됨).
    - **Form Schema**(선택 사항): 트리거할 때 사용자가 입력해야 하는 사용자 지정 입력 필드를 정의합니다.

4. **Save**를 클릭합니다.

## 웹훅 트리거하기

1. Fleet 편집기에서 에이전트를 엽니다.
2. **Settings** 메뉴(톱니바퀴 아이콘)를 클릭합니다.
3. **Webhooks**에서 웹훅 이름을 클릭합니다.
4. 양식 스키마에 정의된 사용자 지정 필드를 입력합니다.
5. **Run Webhook**을 클릭합니다.

## 웹훅 편집하기

1. [Settings > Fleet webhooks](https://smith.langchain.com/settings/workspaces/agent-builder-webhooks)로 이동합니다.
1. 편집할 웹훅에서 **Edit**를 클릭합니다.
1. 변경한 다음 **Save**를 클릭합니다.

## 웹훅 삭제하기

1. [Settings > Fleet webhooks](https://smith.langchain.com/settings/workspaces/agent-builder-webhooks)로 이동합니다.
1. 삭제할 웹훅에서 **Delete**를 클릭합니다.
1. 삭제를 확인하려면 **Delete**를 클릭합니다.

## 웹훅 페이로드

웹훅 페이로드는 다음 필드가 있는 JSON 객체입니다.

| 필드 | 설명 |
|-------|-------------|
| `action` | 웹훅의 이름입니다. |
| `input` | 사용자 지정 양식 필드의 값입니다(사용자 지정 필드가 없으면 빈 객체). |
| `publisher` | 웹훅을 트리거한 사람의 사용자 ID와 이메일입니다. |
| `agent` | 에이전트 이름과 설명입니다. |
| [`tool_auth_requirements`](#tool-auth-requirements) | 에이전트가 사용하는 각 도구의 인증 요구 사항입니다. |
| [`files`](#zip-file-structure) | 모든 에이전트 파일이 담긴 Base64 인코딩 ZIP입니다. |
| [`fields`](#custom-input-fields) | 사용자 지정 입력 필드입니다. |

예를 들면 다음과 같습니다.

```json
{
  "action": "Webhook Name",
  "input": {
    "notes": "User-provided value",
    "environment": "prod",
    "dry_run": true
  },
  "publisher": {
    "user_id": "uuid-of-publishing-user",
    "email": "user@example.com"
  },
  "agent": {
    "name": "My Agent",
    "description": "Agent description text"
  },
  "tool_auth_requirements": [
    {
      "tool_name": "tavily_web_search",
      "auth_type": "api_key",
      "required_env_vars": ["TAVILY_API_KEY"]
    },
    {
      "tool_name": "google_calendar",
      "auth_type": "oauth",
      "auth_provider": "google",
      "scopes": ["calendar.readonly"]
    }
  ],
  "files": {
    "type": "zip",
    "filename": "My_Agent.zip",
    "content_base64": "<base64-encoded-zip>"
  },
  "fields": [
    {
      "name": "notes",
      "label": "Deployment Notes",
      "type": "textarea"
    }
  ]
}
```

### 도구 인증 요구 사항

`tool_auth_requirements` 배열은 각 도구에 필요한 인증을 설명합니다.

| 인증 유형 | 필드 | 설명 |
|-----------|--------|-------------|
| `none` | - | 도구에 인증이 필요하지 않음 |
| `api_key` | `required_env_vars` | 도구에 환경 변수의 API 키가 필요함 |
| `oauth` | `auth_provider`, `scopes` | 도구에 지정된 스코프의 OAuth 토큰이 필요함 |

이 정보를 사용하여 필요한 자격 증명으로 배포 환경을 구성하세요.

### ZIP 파일 구조

`files.content_base64` 필드에는 다음 구조의 ZIP 아카이브가 포함됩니다.

```
.
├── AGENTS.md           # Agent system prompt and instructions
├── config.json         # Agent metadata (name, description, visibility)
├── tools.json          # Tool configurations and interrupt settings
├── skills/             # Optional skill definitions
│   └── skill-name/
│       └── SKILL.md
└── subagents/          # Optional subagent configurations
    └── research_worker/
        ├── AGENTS.md
        └── tools.json
```

`config.json` 파일과 `tools.json` 파일의 구조는 다음과 같습니다.

=== "`config.json`"

    ```json
    {
      "name": "My Agent",
      "description": "Agent description",
      "visibility_scope": "tenant",
      "triggers_paused": false
    }
    ```

=== "`tools.json`"

    ```json
    {
      "tools": [
        {
          "name": "tavily_web_search",
          "mcp_server_url": "http://localhost:8084",
          "mcp_server_name": "Fleet",
          "display_name": "tavily_web_search"
        }
      ],
      "interrupt_config": {
        "http://localhost:8084::tavily_web_search::Fleet": false
      }
    }
    ```

### 사용자 지정 입력 필드

웹훅이 트리거될 때 정보를 수집하기 위한 사용자 지정 입력 필드를 정의할 수 있습니다. 지원되는 필드 유형은 다음과 같습니다.

| 유형 | 설명 |
|------|-------------|
| `string` | 한 줄 텍스트 입력(기본값). |
| `number` | 숫자 입력. |
| `boolean` | 체크박스(true/false). |
| `textarea` | 여러 줄 텍스트 입력. |
| `json` | JSON 편집기. |
| `select` | 미리 정의된 옵션이 있는 드롭다운. |

예를 들면 다음과 같습니다.

```json
{
  "fields": [
    {
      "name": "notes",
      "label": "Deployment Notes",
      "type": "textarea"
    },
    {
      "name": "environment",
      "label": "Environment",
      "type": "select",
      "options": [
        { "label": "Development", "value": "dev" },
        { "label": "Staging", "value": "staging" },
        { "label": "Production", "value": "prod" }
      ]
    },
    {
      "name": "dry_run",
      "label": "Dry Run",
      "type": "boolean",
      "default": true
    }
  ]
}
```

## 예시: 웹훅 서버

다음은 Python으로 작성한 웹훅 서버의 예시입니다.

```python
from http.server import HTTPServer, BaseHTTPRequestHandler
import json
import base64
import zipfile
import io

class WebhookHandler(BaseHTTPRequestHandler):
    def do_POST(self):
        content_length = int(self.headers['Content-Length'])
        body = json.loads(self.rfile.read(content_length))

        action = body.get("action")
        input_data = body.get("input", {})
        publisher = body.get("publisher", {})
        agent = body.get("agent", {})
        tool_auth = body.get("tool_auth_requirements", [])
        files = body.get("files", {})

        print(f"Webhook: {action}")
        print(f"Publisher: {publisher.get('email')}")
        print(f"Agent: {agent.get('name')}")
        print(f"Custom Input: {input_data}")

        # Extract ZIP contents
        if files.get("content_base64"):
            zip_bytes = base64.b64decode(files["content_base64"])
            with zipfile.ZipFile(io.BytesIO(zip_bytes)) as zf:
                print(f"Files: {zf.namelist()}")

        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        self.wfile.write(json.dumps({"status": "ok"}).encode())

HTTPServer(("", 8000), WebhookHandler).serve_forever()
```
