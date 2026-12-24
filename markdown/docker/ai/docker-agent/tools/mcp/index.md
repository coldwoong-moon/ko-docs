<!-- 원문: https://docs.docker.com/ai/docker-agent/tools/mcp/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# MCP 도구

_Model Context Protocol(MCP)을 통해 외부 도구로 에이전트를 확장합니다._

## 개요

`mcp` 도구 세트는 에이전트를 모든 MCP 서버에 연결합니다. MCP 서버는 [Model Context Protocol](https://modelcontextprotocol.io/)을 통해 도구, 리소스, 프롬프트를 노출하는 프로세스 또는 원격 서비스입니다. 세 가지 유형을 지원합니다.

| 유형 | 전송 | 적합한 용도 |
| --- | --- | --- |
| **Docker MCP** | [MCP Gateway](https://github.com/docker/mcp-gateway)를 통한 컨테이너 | [Docker MCP Catalog](https://hub.docker.com/u/mcp)의 선별되고 샌드박스 처리된 서버 |
| **로컬 stdio** | stdin/stdout을 통한 하위 프로세스 | 바이너리나 `npx`/`pip` 패키지로 실행하는 사용자 지정 또는 커뮤니티 MCP 서버 |
| **원격** | Streamable HTTP 또는 SSE | 호스팅된 MCP 엔드포인트가 있는 클라우드 서비스(Linear, Notion, Atlassian 등) |

!!! note "Note"

    **MCP란?**

    [Model Context Protocol](https://modelcontextprotocol.io/)은 AI 도구를 연결하기 위한 개방형 표준입니다. Docker Agent는 MCP 서버를 *사용*할 수도 있고(이 페이지), 에이전트를 MCP 서버로 *노출*할 수도 있습니다. [MCP 모드](../../features/mcp-mode/index.md)를 참고하세요.

## Docker MCP(권장)

MCP Gateway를 통해 MCP 서버를 안전한 Docker 컨테이너로 실행합니다. `ref: docker:<name>` 구문은 Docker MCP Catalog에서 선별된 정의를 가져옵니다.

```yaml
toolsets:
  - type: mcp
    ref: docker:duckduckgo        # web search
  - type: mcp
    ref: docker:github-official   # GitHub integration
    tools: ["list_issues", "create_issue"]
```

사용 가능한 서버는 [Docker MCP Catalog](https://hub.docker.com/u/mcp)에서 찾아볼 수 있습니다.

| 속성          | 타입   | 설명                                                             |
| ------------- | ------ | ---------------------------------------------------------------- |
| `ref`         | string | Docker MCP 참조(`docker:name`) 또는 [재사용 가능한 `mcps:`](../../configuration/overview/index.md#reusable-mcp-servers-mcps) 블록에 있는 이름입니다. |
| `tools`       | array  | 선택적 허용 목록입니다. 이 도구만 모델에 노출합니다.             |
| `instruction` | string | 에이전트의 컨텍스트에 삽입되는 사용자 지정 지침입니다.           |
| `config`      | any    | 초기화할 때 전달되는 MCP 서버별 구성입니다.                      |
| `working_dir` | string | MCP 게이트웨이 하위 프로세스의 작업 디렉터리입니다. 카탈로그 항목이 원격이 아닌 로컬 프로세스로 실행될 때만 적용됩니다. 상대 경로는 에이전트의 작업 디렉터리를 기준으로 해석됩니다. `${env.VAR}`(표준 형식)와 `~`, 셸 스타일의 `$VAR`/`${VAR}` 확장을 지원합니다([자세한 내용](../../configuration/overview/index.md#variable-expansion-in-config-fields)). |

## 로컬 MCP(stdio)

stdin/stdout으로 통신하는 로컬 프로세스로 MCP 서버를 실행합니다.

```yaml
toolsets:
  - type: mcp
    command: python
    args: ["-m", "mcp_server"]
    tools: ["search", "fetch"]
    env:
      API_KEY: value
```

| 속성          | 타입   | 설명 |
| ------------- | ------ | ----------- |
| `command`     | string | MCP 서버를 실행할 명령입니다. |
| `args`        | array  | 명령 인수입니다. |
| `tools`       | array  | 선택적 허용 목록입니다. 이 도구만 노출합니다. |
| `env`         | object | 환경 변수(키-값 쌍)입니다. |
| `working_dir` | string | MCP 서버 프로세스의 작업 디렉터리입니다. 상대 경로는 에이전트의 작업 디렉터리를 기준으로 해석됩니다. 생략하면 에이전트의 작업 디렉터리가 기본값입니다. `${env.VAR}`(표준 형식)와 `~`, 셸 스타일의 `$VAR`/`${VAR}` 확장을 지원합니다([자세한 내용](../../configuration/overview/index.md#variable-expansion-in-config-fields)). |
| `instruction` | string | 에이전트의 컨텍스트에 삽입되는 사용자 지정 지침입니다. |
| `version`     | string | 명령 바이너리를 [자동 설치](../../configuration/tools/index.md#auto-installing-tools)하기 위한 패키지 참조입니다. |

!!! tip "Tip"

    **자동 설치**

    `command`가 `PATH`에 없으면 Docker Agent가 [aqua 레지스트리](https://github.com/aquaproj/aqua-registry)에서 찾아 자동으로 설치합니다. 사용하지 않으려면 `version: "false"`를 사용하거나, 전역으로 `DOCKER_AGENT_AUTO_INSTALL=false`를 설정하세요. [도구 자동 설치](../../configuration/tools/index.md#auto-installing-tools)를 참고하세요.

## 원격 MCP(Streamable HTTP / SSE) {#remote-mcp-streamable-http--sse}

네트워크를 통해 MCP 서버에 연결합니다. OAuth 흐름([Dynamic Client Registration](https://datatracker.ietf.org/doc/html/rfc7591) 포함)은 자동으로 처리됩니다. 인증이 필요하면 Docker Agent가 브라우저를 열고, 이후 세션을 위해 토큰을 캐시합니다. 토큰이 만료되거나 서버 측에서 취소되면 조용히 갱신됩니다. 조용한 갱신이 불가능하면 다음 메시지에서 OAuth 프롬프트가 다시 나타납니다.

```yaml
toolsets:
  - type: mcp
    remote:
      url: "https://mcp.linear.app/mcp"
      transport_type: "streamable"               # or "sse" for legacy servers
      headers:
        Authorization: "Bearer ${env.LINEAR_TOKEN}"
    # Optional: allow OAuth helper requests to reach private/internal IPs.
    allow_private_ips: false
    tools: ["search_issues", "create_issue"]
```

| 속성                    | 타입    | 설명 |
| ----------------------- | ------- | ----------- |
| `remote.url`            | string  | MCP 서버의 URL입니다. `https://`, `http://`, `unix://`(Unix 도메인 소켓) 스킴을 받습니다. |
| `remote.transport_type` | string  | `streamable` 또는 `sse`입니다. |
| `remote.headers`        | object  | 모든 요청에 함께 전송되는 HTTP 헤더입니다. 값에는 요청마다 해석되는 `${env.VAR}`와 `${headers.NAME}` 자리표시자를 사용할 수 있습니다. 자세한 내용은 [원격 MCP 서버](../../features/remote-mcp/index.md#configuration)를 참고하세요. |
| `remote.oauth`          | object  | DCR을 지원하지 않는 서버를 위한 명시적 OAuth 클라이언트 자격 증명입니다. [원격 MCP 서버](../../features/remote-mcp/index.md#oauth-for-servers-without-dynamic-client-registration)를 참고하세요. |
| `allow_private_ips`     | boolean | 원격 MCP OAuth 헬퍼 요청이 공인 IP가 아닌 주소에 연결하도록 허용합니다. 신뢰할 수 있는 내부 서버에만 사용하세요. |

선별된 공개 원격 MCP 엔드포인트(Linear, GitHub, Vercel, Notion 등) 목록과 전체 OAuth 구성에 관한 자세한 내용은 [원격 MCP 서버](../../features/remote-mcp/index.md)를 참고하세요.

Docker Desktop이 실행 중이면 해당되는 MCP OAuth 검색, 토큰, 헬퍼 요청은 환경의 프록시 설정보다 Docker Desktop의 PAC 어댑터를 먼저 사용하지만, 원격 MCP Streamable HTTP/SSE 전송은 그렇지 않습니다. 표준 `HTTP_PROXY`, `HTTPS_PROXY`, `ALL_PROXY`, `NO_PROXY` 라우팅으로 되돌리려면 `DOCKER_AGENT_DISABLE_DESKTOP_PROXY=1`(또는 `true`, `yes`, `on`)을 설정하세요. `NO_PROXY`는 Docker Desktop의 PAC 선택을 우회하지 않습니다. Docker Agent는 PAC 파일이나 URL을 직접 평가하지 않습니다. [Docker Desktop 프록시](../fetch/index.md#docker-desktop-proxy)를 참고하세요.

## MCP 프롬프트

MCP 서버는 **프롬프트**를 노출할 수 있습니다. 프롬프트는 서버가 `/prompts` 엔드포인트를 통해 제공하는, 이름과 매개변수가 있는 템플릿입니다. Docker Agent는 도구 세트를 시작할 때 이를 검색하여 TUI에 **슬래시 명령**으로 등록하므로 입력 상자에서 직접 호출할 수 있습니다.

```text
# Type / to see available prompts alongside built-in commands
/review         # invoke an MCP prompt named "review"
/summarize My text here   # invoke with the first argument filled in
```

**작동 방식:**

- 각 MCP 프롬프트는 명령 팔레트(<kbd>Ctrl</kbd>+<kbd>K</kbd>로 열 수 있음)의 **MCP Prompts** 범주에 나타납니다.
- 입력 상자에 `/<prompt-name>`을 입력하면 프롬프트가 즉시 호출됩니다.
- 프롬프트가 인수를 선언하고 슬래시 명령 뒤에 텍스트를 입력하면, 그 텍스트는 선언된 첫 번째 인수에 매핑됩니다.
- 필수 인수가 누락되면 Docker Agent가 프롬프트를 실행하기 전에 인수 입력 대화 상자를 엽니다.
- 인수가 필요 없거나 필수 인수가 모두 제공되면 프롬프트가 즉시 실행됩니다.

!!! note "Note"

    MCP 프롬프트를 검색하려면 YAML로 선언한 `mcp` 도구 세트가 필요합니다. [Docker MCP Catalog](../mcp-catalog/index.md)를 통해 활성화된 서버(`ref: docker:<name>`)의 프롬프트는 현재 표시되지 않습니다.

## 임베디드 리소스

MCP 도구 결과에는 임베디드 리소스, 즉 도구 응답에 직접 담겨 반환되는 이미지, PDF, 텍스트 파일이 포함될 수 있습니다. Docker Agent는 이를 첨부 파일로 보존하고 네이티브 콘텐츠 블록으로 모델에 전달합니다.

- **Anthropic**: 이미지는 `tool_result`의 `image` 블록이 되고, PDF와 기타 문서는 `document` 블록이 됩니다.
- **OpenAI**: 도구 결과 콘텐츠에서 이미지는 `input_image` 데이터 URI로, PDF는 `input_file` 데이터 URI로 전달됩니다.
- **OpenAI Chat Completions**(`api_type: openai_chatcompletions`, 기본값 및 OpenAI 호환 공급자): 도구 메시지는 텍스트만 받으므로 이미지(이미지 문서 포함)는 도구 메시지에 데이터 URI 또는 URL 텍스트로 전송됩니다. PDF와 기타 문서는 "Attached content from tool result:"라는 레이블이 붙은 후속 사용자 메시지에 첨부됩니다.
- **Bedrock**과 **Gemini**: 이에 해당하는 공급자 고유의 표현을 받습니다.

별도의 구성은 필요 없습니다. MCP 서버가 텍스트 출력과 함께 임베디드 리소스를 반환하면 해당 리소스는 자동으로 첨부되어 다음 턴에 모델로 전송됩니다. 이 기능은 차트를 생성하거나 PDF를 내보내거나 응답의 일부로 바이너리 데이터를 반환하는 MCP 서버에 유용합니다.

## 재사용 가능한 정의(`mcps:`)

반복되는 MCP 서버 구성은 최상위 `mcps:` 섹션으로 옮기고 `{type: mcp, ref: <name>}`을 사용해 이름으로 참조할 수 있습니다.

```yaml
mcps:
  github:
    remote:
      url: https://api.githubcopilot.com/mcp
      transport_type: sse
  playwright:
    command: npx
    args: ["-y", "@modelcontextprotocol/server-playwright"]

agents:
  root:
    model: openai/gpt-5
    toolsets:
      - type: mcp
        ref: github
      - type: mcp
        ref: playwright
```

전체 레퍼런스는 [재사용 가능한 MCP 서버](../../configuration/overview/index.md#reusable-mcp-servers-mcps)를 참고하세요.

## 공통 옵션

다음 속성은 유형에 관계없이 모든 MCP 도구 세트에 적용됩니다.

### 도구 필터링

에이전트에 필요한 작업만 노출하려면 `tools:`를 사용하세요. 구문과 예시는 [도구 필터링](../../configuration/tools/index.md#tool-filtering)을 참고하세요.

### 지연 로딩

필요할 때 도구를 로드하려면 `defer: true` 또는 도구 이름 목록을 사용하세요. 시작 및 검색 동작은 [도구 지연 로딩](../../configuration/tools/index.md#deferred-tool-loading)을 참고하세요.

### 사용자 지정 지침

도구 세트의 안내를 대체하거나 확장하려면 `instruction:`을 사용하세요. `{ORIGINAL_INSTRUCTIONS}` 자리표시자를 포함한 내용은 [도구 지침](../../configuration/tools/index.md#tool-instructions)을 참고하세요.

### TOON으로 인코딩된 출력

일치하는 도구의 JSON 객체 출력을 간결한 형식으로 다시 인코딩하려면 `toon:`을 사용하세요. 패턴 구문과 변경 없이 통과하는 출력은 [TOON으로 인코딩된 도구 출력](../../configuration/tools/index.md#toon-encoded-tool-outputs)을, 예시는 [GitHub TOON 예시](https://github.com/docker/docker-agent/blob/main/examples/github-toon.yaml)를 참고하세요.

### 도구 세트별 모델 라우팅

한 턴 동안 다른 모델로 도구 결과를 처리하려면 `model:`을 사용하세요. 예시와 충돌하는 재정의를 해결하는 방식은 [도구 세트별 모델 라우팅](../../configuration/tools/index.md#per-toolset-model-routing)을 참고하세요.

### 수명 주기(자동 재시작, 프로필)

로컬 stdio 및 원격 MCP 서버는 감독을 받으며, 비정상 종료된 서버는 지수 백오프로 자동 재연결됩니다. **원격** MCP 서버(Streamable HTTP / SSE)는 유휴 상태이거나 정상적으로 연결이 닫힌 뒤에도 재연결됩니다. Notion과 Linear 같은 서비스는 주기적으로 유휴 연결을 닫으며, Docker Agent는 이를 투명하게 다시 연결합니다. 정책은 `lifecycle` 블록으로 조정합니다.

```yaml
toolsets:
  - type: mcp
    ref: docker:duckduckgo
    lifecycle:
      profile: resilient   # default; auto-restart with backoff
  - type: mcp
    command: docker
    args: ["mcp", "gateway"]
    lifecycle:
      profile: strict      # fail-fast: required, no retries
```

모든 프로필과 조정 항목은 [도구 세트 수명 주기](../../configuration/tools/index.md#toolset-lifecycle)를, TUI에서 강제로 재연결하는 방법은 [`/toolset-restart`](../../features/tui/index.md)를 참고하세요.

**시작 실패 시 동작:** 로컬 MCP 실패(바이너리 누락, 연결 거부, 잘못된 인증)는 빠르게 실패하며, 매 턴마다 인위적인 지연 없이 즉시 재시도합니다. 정해진 재시도 가능 HTTP 상태(429 Too Many Requests, 408 Request Timeout, 500/502/503/504, 529(Anthropic 방식의 "overloaded")) 중 하나로 응답하는 원격 MCP 서버(Streamable HTTP / SSE)는 RAG 임베딩 호출이 사용하는 것과 동일한 [제한된 지수 백오프 게이트](../rag/index.md#indexing-failures-retries-and-backoff)로 속도가 조절됩니다. 따라서 일시적으로 과부하 상태인 원격 MCP 서버 때문에 에이전트 턴마다 새로운 연결 시도가 발생하지는 않습니다. 이 목록은 고정된 열거이며 5xx 범위 전체가 아닙니다. 501, 505, Cloudflare 520~527 계열처럼 덜 흔한 코드는 게이트를 작동시키지 않습니다. MCP는 이 집합에 해당하는 모든 연결 시도의 속도를 조절합니다. RAG 자체의 트리거 집합은 조금 다릅니다. 429는 첫 번째 실패에서 바로 게이트를 작동시키지만, 408/5xx는 인덱싱 실행의 모든 파일이 이러한 재시도 가능 상태 중 하나를 만나고 성공적으로 인덱싱된 파일이 하나도 없을 때만 게이트를 작동시킵니다([RAG의 재시도 정책 표](../rag/index.md#what-triggers-backoff) 참고). 이 속도 조절은 도구 세트가 [코드 모드](../../features/code-mode/index.md#limits--security-notes)로 래핑된 경우에도 적용됩니다. 성능이 저하된 하위 집합에서 발생한 재시도 가능 실패는 그 하위 집합의 재시도를 같은 방식으로 조절하며, 복합 도구 세트의 정상 도구는 계속 사용할 수 있습니다.

## 종합 예시

```yaml
mcps:
  github:
    remote:
      url: https://api.githubcopilot.com/mcp
      transport_type: sse

agents:
  root:
    model: anthropic/claude-sonnet-4-5
    description: Full-featured developer assistant
    instruction: You are an expert developer.
    toolsets:
      # Docker MCP catalog entry
      - type: mcp
        ref: docker:duckduckgo

      # Reusable definition from the top-level mcps: block
      - type: mcp
        ref: github
        tools: ["list_issues", "create_issue"]
        toon: "list_.*"

      # Local stdio server with auto-install
      - type: mcp
        command: gopls
        version: "golang/tools@v0.21.0"
        args: ["mcp"]

      # Remote MCP with OAuth (handled automatically)
      - type: mcp
        remote:
          url: "https://mcp.linear.app/mcp"
          transport_type: "streamable"
        instruction: Use Linear for issue tracking.
```

!!! warning "Warning"

    **도구 세트의 순서가 중요합니다**

    여러 도구 세트가 같은 이름의 도구를 제공하면 첫 번째 도구가 우선합니다. 뒤에 오는 도구 세트의 중복 도구는 무시되고, 두 도구 세트를 모두 알려 주는 경고가 표시됩니다. 도구 세트의 순서를 의도에 맞게 지정하세요. 두 도구를 모두 호출할 수 있게 하려면 MCP 도구 세트에 고유한 `name:`을 지정하거나(그러면 도구가 `<name>_<tool>`로 노출됨), `tools:` 필터로 겹치는 도구 세트를 제한하세요.

## 함께 보기

- [도구 구성](../../configuration/tools/index.md): 모든 도구 세트 유형과 공유 옵션(수명 주기, TOON, 모델 라우팅 등)의 전체 레퍼런스입니다.
- [재사용 가능한 MCP 서버](../../configuration/overview/index.md#reusable-mcp-servers-mcps): 최상위 `mcps:` 블록입니다.
- [원격 MCP 서버](../../features/remote-mcp/index.md): 공개 원격 MCP 엔드포인트 카탈로그와 OAuth 레시피입니다.
- [MCP 모드](../../features/mcp-mode/index.md): 직접 만든 에이전트를 Claude Desktop, Claude Code 등에 MCP 도구로 노출합니다.
- [도구 자동 설치](../../configuration/tools/index.md#auto-installing-tools): MCP 서버 바이너리를 자동으로 설치합니다.
