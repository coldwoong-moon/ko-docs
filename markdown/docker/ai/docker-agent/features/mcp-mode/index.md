<!-- 원문: https://docs.docker.com/ai/docker-agent/features/mcp-mode/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# MCP 모드

_Claude Desktop, Claude Code 및 기타 MCP 호환 애플리케이션에서 사용할 수 있도록 Docker Agent 에이전트를 MCP 도구로 노출합니다._

## MCP 모드를 사용하는 이유

`docker agent serve mcp` 명령을 사용하면 [Model Context Protocol](https://modelcontextprotocol.io/)을 지원하는 모든 애플리케이션에서 에이전트를 사용할 수 있습니다. 즉, 다음과 같은 일을 할 수 있습니다.

- **Claude Desktop**이나 **Claude Code** 안에서 사용자 지정 에이전트를 직접 사용
- 여러 애플리케이션에서 특화된 에이전트 공유
- 모든 MCP 클라이언트에서 쓸 수 있는 재사용 가능한 에이전트 팀 구축
- 기존 워크플로에 도메인별 에이전트 통합

!!! note "Note"

    **MCP란?**

    [Model Context Protocol](https://modelcontextprotocol.io/)은 AI 도구를 연결하기 위한 개방형 표준입니다. 클라우드 서비스에 연결하려면 [원격 MCP 서버](../remote-mcp/index.md)도 참고하세요.

## 기본 사용법

```bash
# Expose a local config (stdio transport, the default)
$ docker agent serve mcp ./agent.yaml

# Expose from a registry
$ docker agent serve mcp myorg/agent:tag

# Set the working directory
$ docker agent serve mcp ./agent.yaml --working-dir /path/to/project
```

## 전송 방식

기본적으로 `serve mcp`는 stdio 전송을 사용합니다. 서버를 하위 프로세스로 생성하는 클라이언트(Claude Desktop, Claude Code, Cursor, …)에 적합합니다.

대신 스트리밍 HTTP로 MCP 서버를 노출하려면 `--http`를 전달하세요.

```bash
# Streaming HTTP transport on the default 127.0.0.1:8081
$ docker agent serve mcp ./agent.yaml --http

# Override the listen address / port; non-loopback HTTP requires authentication
$ docker agent serve mcp ./agent.yaml --http --listen 0.0.0.0:9090 --auth-token "$MCP_BEARER_TOKEN"
```

| 플래그 | 기본값 | 설명 |
| --- | --- | --- |
| `--http` | `false` | stdio 대신 스트리밍 HTTP 전송을 사용합니다. |
| `-l`, `--listen` | `127.0.0.1:8081` | `--http`가 활성화되었을 때 수신 대기할 주소입니다. |
| `-a`, `--agent` | 모든 에이전트 | 구성의 모든 에이전트 대신 이름을 지정한 에이전트 하나만 노출합니다. |
| `--tool-name` | (없음) | 클라이언트가 호출하는 MCP 도구 식별자를 재정의합니다(기본값은 에이전트 이름). 에이전트 하나만 노출할 때만 유효합니다. |
| `--auth-token` | (없음) | HTTP 요청에 이 Bearer 토큰을 요구합니다. 명시적으로 재정의하지 않는 한 비루프백 HTTP에는 필수입니다. |
| `--insecure-no-auth` | `false` | 인증 없는 비루프백 HTTP를 허용합니다. 신뢰할 수 있는 인증 경계 뒤에서만 사용하세요. |
| `--safety` | `restricted` | HTTP 요청의 도구 안전 정책입니다. CLI 값이 에이전트/런타임 구성을 재정의합니다. |
| `--mcp-keepalive` | `0` | MCP keep-alive 핑 사이의 간격입니다(예: `30s`). `0`이면 keep-alive를 비활성화합니다. stdio로 에이전트를 제공할 때만 쓸 수 있으며, `--http`나 `--attach`와 함께 쓰면 거부됩니다. |

`--working-dir`, `--env-from-file`, `--models-gateway`, 훅 플래그 같은 런타임 구성 플래그도 사용할 수 있습니다. [CLI 레퍼런스](../cli/index.md)를 참고하세요.

HTTP 전송은 MCP 사양 개정판 `2026-07-28`에 따라 **상태 비저장**입니다. 최신 클라이언트는 `server/discover`로 협상하고, `Mcp-Session-Id`는 발급되지 않으며, POST 요청만 처리합니다(GET과 DELETE에는 `405 Method Not Allowed`로 응답). 이전 프로토콜 개정판을 사용하는 클라이언트도 계속 동작합니다. 이전 방식의 `initialize` 핸드셰이크는 요청별 상태로 허용됩니다. 그러나 독립적인 GET 스트림이나 세션 `DELETE` 해제에 의존하는 이전의 상태 저장 클라이언트는 상태 비저장 스트리밍 HTTP와 호환되는 클라이언트로 업그레이드하거나 전환해야 합니다. 상태 비저장 전송에는 서버가 시작하는 핑이 없으므로 `--mcp-keepalive`를 `--http`와 함께 쓰면 거부됩니다. keep-alive는 stdio 전송에서 계속 사용할 수 있습니다.

## HTTP 보안

HTTP MCP는 기본적으로 루프백에 바인딩합니다. 루프백이 아닌 `--listen` 주소에는 `--auth-token`이 필요합니다. `--insecure-no-auth`는 신뢰할 수 있는 리버스 프록시나 네트워크 경계가 클라이언트를 인증할 때만 사용하세요. 안전 정책은 `--safety`, 에이전트 구성, 런타임 구성, `restricted` 순으로 결정됩니다. 이러한 HTTP 전용 플래그는 stdio나 `--attach` 동작에 영향을 주지 않습니다.

## Claude Desktop에서 사용하기

Claude Desktop의 MCP 설정 파일에 구성을 추가합니다.

- **macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`

```json
{
  "mcpServers": {
    "myagent": {
      "command": "/usr/local/bin/docker",
      "args": [
        "agent", 
        "serve",
        "mcp",
        "myorg/coder",
        "--working-dir",
        "/home/user/projects"
      ],
      "env": {
        "ANTHROPIC_API_KEY": "your_key_here",
        "OPENAI_API_KEY": "your_key_here"
      }
    }
  }
}
```

구성을 업데이트한 후 Claude Desktop을 다시 시작하세요.

## Claude Code에서 사용하기

```bash
$ claude mcp add --transport stdio myagent \
  --env OPENAI_API_KEY=$OPENAI_API_KEY \
  --env ANTHROPIC_API_KEY=$ANTHROPIC_API_KEY \
  -- docker agent serve mcp myorg/agent:tag --working-dir $(pwd)
```

## MCP 모드의 멀티 에이전트

MCP로 멀티 에이전트 구성을 노출하면 각 에이전트가 MCP 클라이언트에서 별도의 도구가 됩니다.

```yaml
agents:
  root:
    model: anthropic/claude-sonnet-4-5
    description: Main coordinator
    sub_agents: [designer, engineer]
  designer:
    model: openai/gpt-5-mini
    description: UI/UX design specialist
  engineer:
    model: anthropic/claude-sonnet-4-5
    description: Software engineer
```

세 에이전트(`root`, `designer`, `engineer`)가 모두 Claude Desktop이나 Claude Code에 별도의 도구로 나타납니다.

## 문제 해결

- **에이전트가 나타나지 않음:** `docker-agent` 바이너리 경로를 확인하고 MCP 클라이언트를 다시 시작하세요
- **권한 오류:** `docker-agent`에 실행 권한이 있는지 확인하세요(`chmod +x`)
- **API 키 누락:** 필요한 모든 키를 `env` 섹션에 전달하세요
- **작업 디렉터리 문제:** `--working-dir` 경로가 존재하고 접근할 수 있는지 확인하세요
