<!-- 원문: https://modelcontextprotocol.io/docs/2026-07-28/tools/debugging | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 디버깅

Model Context Protocol(MCP) 통합 디버깅에 대한 종합 가이드

MCP 서버를 개발하거나 애플리케이션과 통합할 때는 효과적인 디버깅이 필수입니다. 이 가이드에서는 MCP 생태계에서 사용할 수 있는 디버깅 도구와 접근 방식을 다룹니다.

## 디버깅 도구 개요

MCP는 여러 수준에서 디버깅할 수 있는 몇 가지 도구를 제공합니다.

1. **[MCP Inspector](inspector.md)**: 트랜스포트에 구애받지 않는 대화형 테스트 UI입니다. stdio나 Streamable HTTP 서버에 연결하고, [도구](../../../specification/2026-07-28/server/tools.md), [프롬프트](../../../specification/2026-07-28/server/prompts.md), [리소스](../../../specification/2026-07-28/server/resources.md)를 호출하고, 알림 스트림을 지켜보세요. 가장 먼저 사용할 도구입니다.
2. **서버 로깅**: stderr(stdio 트랜스포트)나 [OpenTelemetry](https://opentelemetry.io/)(모든 트랜스포트)를 통한 구조화된 로그입니다. 프로토콜을 통한 로깅(`notifications/message`)은 프로토콜 버전 `2026-07-28`부터 [사용 중단](../../../specification/2026-07-28/deprecated.md)되었습니다.
3. **클라이언트 개발자 도구**: 대부분의 MCP 클라이언트는 로그와 연결 상태를 노출합니다. 한 가지 예로 아래의 [Claude Desktop에서 디버깅하기](#debugging-in-claude-desktop)를 참고하거나 사용하는 클라이언트의 문서를 참고하세요.

## 로깅 구현하기

### 서버 측 로깅

로컬 [stdio 트랜스포트](../../../specification/2026-07-28/basic/transports/stdio.md)를 사용하는 서버를 만들 때, stderr(표준 오류)에 기록한 모든 메시지는 호스트 애플리케이션이 자동으로 캡처합니다.

!!! warning "Warning"

    로컬 MCP 서버는 stdout(표준 출력)에 메시지를 기록하지 않는 것이 좋습니다. 프로토콜 동작을 방해하기 때문입니다.

[Streamable HTTP 트랜스포트](../../../specification/2026-07-28/basic/transports/streamable-http.md)를 사용하는 서버의 경우 클라이언트가 stderr를 캡처하지 않습니다. 로그에는 자체 서버 측 로그 수집이나 [OpenTelemetry](https://opentelemetry.io/)를 사용하고, 요청과 SSE 스트림을 검사할 때는 표준 HTTP 도구(curl, 브라우저 DevTools의 Network 패널)를 사용하세요.

모든 [트랜스포트](../../../specification/2026-07-28/basic/transports/index.md)에서 서버가 실행되면서 무엇을 하는지 기록하세요. 예를 들어 stderr에 쓰려면 다음과 같이 합니다.

=== "Python"

    ```python
    import logging

    from mcp.server import MCPServer

    logger = logging.getLogger(__name__)

    mcp = MCPServer("reports")


    @mcp.tool()
    async def fetch_report(report_id: str) -> str:
        """Fetch a report by id."""
        logger.info("Fetching report %s", report_id)
        return f"Report {report_id} is ready."
    ```

=== "TypeScript"

    ```typescript
    import { McpServer } from "@modelcontextprotocol/server";
    import { z } from "zod";

    const server = new McpServer({ name: "reports", version: "1.0.0" });

    server.registerTool(
      "fetch_report",
      {
        description: "Fetch a report by id.",
        inputSchema: z.object({ reportId: z.string() }),
      },
      async ({ reportId }) => {
        console.error(`Fetching report ${reportId}`);
        return {
          content: [{ type: "text", text: `Report ${reportId} is ready.` }],
        };
      },
    );
    ```

기록해야 할 중요한 이벤트는 다음과 같습니다.

- 시작 단계
- 리소스 접근
- 도구 실행
- 오류 상황
- 성능 지표

## 일반적인 문제

아래 예제는 Claude Desktop의 [`claude_desktop_config.json`](../develop/connect-local-servers.md)을 사용하지만, 같은 원칙이 모든 stdio 기반 MCP 클라이언트에 적용됩니다.

### 작업 디렉터리

MCP 클라이언트가 stdio 서버를 시작할 때는 다음 사항에 유의하세요.

- 클라이언트는 어디서든 시작될 수 있으므로, 클라이언트의 설정으로 시작한 서버의 작업 디렉터리는 정의되지 않을 수 있습니다(macOS의 `/` 등)
- 안정적으로 동작하도록 설정과 `.env` 파일에는 항상 절대 경로를 사용하세요
- 명령줄에서 서버를 직접 테스트할 때 작업 디렉터리는 명령을 실행한 곳입니다

예를 들어 `claude_desktop_config.json`에서는 다음을 사용하세요.

```json
{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-filesystem@2.4.1",
        "/Users/username/data"
      ]
    }
  }
}
```

`./data` 같은 상대 경로는 사용하지 마세요

### 환경 변수

stdio로 시작된 MCP 서버는 제한된 일부 환경 변수만 자동으로 상속합니다(정확한 집합은 플랫폼에 따라 다름).

기본 변수를 재정의하거나 직접 제공하려면 `claude_desktop_config.json`에 `env` 키를 지정하면 됩니다.

```json
{
  "mcpServers": {
    "myserver": {
      "command": "mcp-server-myapp",
      "env": {
        "MYAPP_API_KEY": "some_key"
      }
    }
  }
}
```

### 서버 시작

일반적인 시작 문제는 다음과 같습니다.

1. **경로 문제**
    - 잘못된 서버 실행 파일 경로
    - 누락된 필수 파일
    - 권한 문제
    - `command`에 절대 경로를 사용해 보세요

2. **설정 오류**
    - 유효하지 않은 JSON 구문
    - 누락된 필수 필드
    - 타입 불일치

3. **환경 문제**
    - 누락된 환경 변수
    - 잘못된 변수 값
    - 권한 제한

### 연결 문제

서버가 연결되지 않을 때는 다음을 수행하세요.

1. 클라이언트 로그를 확인합니다
2. 서버 프로세스가 실행 중인지 확인합니다
3. [Inspector](inspector.md)로 단독 테스트합니다
4. [프로토콜 호환성](../learn/versioning.md#negotiation)을 확인합니다. [`server/discover`](../../../specification/2026-07-28/server/discover.md)를 호출해 서버가 지원하는 프로토콜 버전을 확인하세요. `UnsupportedProtocolVersionError`(`-32022`)는 `data` 필드에 서버의 지원 버전을 나열합니다
5. [요청별 `_meta` 필드](../../../specification/2026-07-28/basic/index.md#_meta)를 확인합니다. 모든 요청에는 `io.modelcontextprotocol/protocolVersion`과 `io.modelcontextprotocol/clientCapabilities`가 있어야 하며, 클라이언트는 `io.modelcontextprotocol/clientInfo`도 포함하는 것이 좋습니다. 필수 필드 중 하나라도 없는 요청은 오류 `-32602`(Invalid params)로 거부되며, 이는 형식이 잘못된 다른 많은 입력에도 반환되는 코드입니다. 서버에 [사용자 입력 요청](../../../specification/2026-07-28/client/elicitation.md)처럼 요청의 `clientCapabilities`가 선언하지 않은 지원 기능이 필요하면, 누락된 지원 기능을 알려 주는 `MissingRequiredClientCapabilityError`(`-32021`)를 반환합니다. 요청의 `_meta`와 [`server/discover`](../../../specification/2026-07-28/server/discover.md) 응답을 검사해 양쪽이 예상한 내용을 선언했는지 확인하세요

## Claude Desktop에서 디버깅하기

Claude Desktop은 여러 MCP 클라이언트 중 하나입니다. macOS, Windows, Linux에서 사용할 수 있습니다.

### 서버 상태 확인하기

채팅 입력란의 "Add files, connectors, and more" 더하기 아이콘을 클릭한 다음 **Connectors** 메뉴 위에 마우스를 올리면 연결된 서버와 사용 가능한 도구를 볼 수 있습니다.

![사용 가능한 MCP 도구](../../../../../mcp/images/available-mcp-tools.png.webp)

### 로그 보기

로그 파일은 다음 위치에 기록됩니다.

- macOS: `~/Library/Logs/Claude`
- Windows: `%APPDATA%\Claude\logs`
- Linux: `~/.config/Claude/logs`

=== "macOS"

    ```bash
    tail -n 20 -F ~/Library/Logs/Claude/mcp*.log
    ```

=== "Linux"

    ```bash
    tail -n 20 -F ~/.config/Claude/logs/mcp*.log
    ```

=== "Windows"

    ```powershell
    type "$env:AppData\Claude\logs\mcp*.log"
    ```

로그에는 다음이 캡처됩니다.

- 서버 연결 이벤트
- 설정 문제
- 런타임 오류
- 메시지 교환

### Chrome DevTools 사용하기

클라이언트 측 오류를 조사하려면 Claude Desktop 안에서 Chrome 개발자 도구에 접근하세요.

1. `allowDevTools`를 true로 설정한 `developer_settings.json` 파일을 만듭니다.

=== "macOS"

    ```bash
    echo '{"allowDevTools": true}' > ~/Library/Application\ Support/Claude/developer_settings.json
    ```

=== "Windows"

    ```powershell
    '{"allowDevTools": true}' | Set-Content "$env:AppData\Claude\developer_settings.json"
    ```

2. DevTools를 엽니다. `Command-Option-I`(macOS) 또는 `Ctrl+Alt+I`(Windows)

참고: DevTools 창이 두 개 표시됩니다.

- 메인 콘텐츠 창
- 앱 제목 표시줄 창

Console 패널에서 클라이언트 측 오류를 검사하세요.

Network 패널에서 다음을 검사하세요.

- 메시지 페이로드
- 연결 타이밍

## 디버깅 워크플로

### 개발 주기

1. 초기 개발
    - 기본 테스트에 [Inspector](inspector.md) 사용하기
    - 핵심 기능 구현하기
    - 로깅 지점 추가하기

2. 통합 테스트
    - 대상 MCP 클라이언트에서 테스트하기
    - 로그 모니터링하기
    - 오류 처리 확인하기

### 변경 사항 테스트하기

변경 사항을 효율적으로 테스트하려면 다음과 같이 하세요.

- **설정 변경**: MCP 클라이언트를 다시 시작하세요
- **서버 코드 변경**: 클라이언트를 다시 시작하세요(Claude Desktop은 완전히 종료하고 다시 여세요. 창을 닫는 것만으로는 충분하지 않습니다)
- **빠른 반복**: 개발하는 동안 [Inspector](inspector.md)를 사용하세요

## 모범 사례

### 로깅 전략

1. **구조화된 로깅**
    - 일관된 형식 사용하기
    - 컨텍스트 포함하기
    - 타임스탬프 추가하기
    - 요청 ID 추적하기

2. **오류 처리**
    - 스택 트레이스 기록하기
    - 오류 컨텍스트 포함하기
    - 오류 패턴 추적하기
    - 복구 모니터링하기

3. **성능 추적**
    - 작업 소요 시간 기록하기
    - 리소스 사용량 모니터링하기
    - 메시지 크기 추적하기
    - 지연 시간 측정하기

### 보안 고려 사항

디버깅할 때는 다음에 유의하세요.

1. **민감한 데이터**
    - 로그 정제하기
    - 자격 증명 보호하기
    - 개인 정보 가리기

2. **접근 제어**
    - 권한 확인하기
    - 인증 확인하기
    - 접근 패턴 모니터링하기

MCP 공격 벡터와 완화 방법을 모두 다룬 내용은 [보안 모범 사례](../tutorials/security/security_best_practices.md)를 참고하세요.

## 도움 받기

문제가 생기면 다음과 같이 하세요.

1. **첫 단계**
    - 서버 로그 확인하기
    - [Inspector](inspector.md)로 테스트하기
    - 설정 검토하기
    - 환경 확인하기

2. **지원 채널**
    - [GitHub 이슈](https://github.com/modelcontextprotocol/modelcontextprotocol/issues)
    - [GitHub 토론](https://github.com/modelcontextprotocol/modelcontextprotocol/discussions)

3. **정보 제공하기**
    - 로그 발췌
    - 설정 파일
    - 재현 단계
    - 환경 세부 정보

## 다음 단계

- **[MCP Inspector](inspector.md)**: MCP Inspector 사용 방법 알아보기
- **[MCP 서버 만들기](../develop/build-server.md)**: 처음부터 서버를 만드는 과정 살펴보기
- **[로컬 서버 연결하기](../develop/connect-local-servers.md)**: claude_desktop_config.json 전체 레퍼런스와 문제 해결
