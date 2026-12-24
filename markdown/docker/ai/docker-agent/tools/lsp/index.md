<!-- 원문: https://docs.docker.com/ai/docker-agent/tools/lsp/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# LSP 도구

_코드 인텔리전스를 위해 Language Server Protocol 서버에 연결합니다._

## 개요

LSP 도구는 에이전트를 모든 Language Server Protocol(LSP) 서버에 연결하여 정의로 이동, 참조 찾기, 진단 등 포괄적인 코드 인텔리전스 기능을 제공합니다.

!!! note "Note"

    **LSP란?**

    [Language Server Protocol](https://microsoft.github.io/language-server-protocol/)은 자동 완성, 정의로 이동, 진단과 같은 언어 기능을 제공하기 위한 표준입니다. 대부분의 프로그래밍 언어에 사용할 수 있는 LSP 서버가 있습니다.

## 사용 가능한 도구

LSP 도구 세트는 에이전트에 다음 도구를 제공합니다.

| 도구                    | 설명                                          | 읽기 전용 |
| ----------------------- | --------------------------------------------- | --------- |
| `lsp_workspace`         | 작업 공간 정보와 사용 가능한 기능 가져오기    | ✓         |
| `lsp_hover`             | 심볼의 타입 정보와 문서 가져오기              | ✓         |
| `lsp_definition`        | 심볼이 정의된 위치 찾기                       | ✓         |
| `lsp_references`        | 심볼의 모든 참조 찾기                         | ✓         |
| `lsp_document_symbols`  | 파일의 모든 심볼 나열                         | ✓         |
| `lsp_workspace_symbols` | 작업 공간 전체에서 심볼 검색                  | ✓         |
| `lsp_diagnostics`       | 파일의 오류와 경고 가져오기                   | ✓         |
| `lsp_code_actions`      | 사용 가능한 빠른 수정과 리팩터링 가져오기     | ✓         |
| `lsp_rename`            | 작업 공간 전체에서 심볼 이름 바꾸기           | ✗         |
| `lsp_format`            | 파일 서식 지정                                | ✗         |
| `lsp_call_hierarchy`    | 들어오는/나가는 호출 찾기                     | ✓         |
| `lsp_type_hierarchy`    | 상위 타입/하위 타입 찾기                      | ✓         |
| `lsp_implementations`   | 인터페이스 구현 찾기                          | ✓         |
| `lsp_signature_help`    | 호출 위치에서 함수 시그니처 가져오기          | ✓         |
| `lsp_inlay_hints`       | 타입 어노테이션과 매개변수 이름 가져오기      | ✓         |

## 구성

```yaml
agents:
  developer:
    model: anthropic/claude-sonnet-4-5
    description: Code developer with LSP support
    instruction: You are a software developer.
    toolsets:
      - type: lsp
        command: gopls
        args: []
        file_types: [".go"]
      - type: filesystem
      - type: shell
```

## 속성

| 속성          | 타입   | 필수     | 설명                                                                                                                         |
| ------------- | ------ | -------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `command`     | string | ✓        | LSP 서버 실행 명령                                                                                                           |
| `args`        | array  | ✗        | LSP 서버의 명령줄 인수                                                                                                       |
| `env`         | object | ✗        | LSP 프로세스의 환경 변수                                                                                                     |
| `file_types`  | array  | ✗        | 이 LSP가 처리하는 파일 확장자(예: `[".go", ".mod"]`)                                                                         |
| `working_dir` | string | ✗        | LSP 서버 프로세스의 작업 디렉터리입니다. 상대 경로는 에이전트의 작업 디렉터리를 기준으로 해석됩니다. 생략하면 에이전트의 작업 디렉터리가 기본값입니다. |
| `version`     | string | ✗        | 명령 바이너리를 [자동 설치](../../configuration/tools/index.md#auto-installing-tools)하기 위한 패키지 참조 |

## 일반적인 LSP 서버

다음은 널리 쓰이는 언어의 구성입니다.

### Go(gopls)

```yaml
toolsets:
  - type: lsp
    command: gopls
    version: "golang/tools@v0.21.0" # optional: auto-install if not in PATH
    file_types: [".go"]
```

Go 모듈이 하위 디렉터리에 있다면(예: `go.mod`가 `./backend` 아래에 있는 모노레포) 모듈 루트에서 `gopls`가 시작되도록 `working_dir`을 설정하세요.

```yaml
toolsets:
  - type: lsp
    command: gopls
    file_types: [".go"]
    working_dir: ./backend # gopls must be started from the module root
```

### TypeScript/JavaScript(typescript-language-server)

```yaml
toolsets:
  - type: lsp
    command: typescript-language-server
    args: ["--stdio"]
    file_types: [".ts", ".tsx", ".js", ".jsx"]
```

### Python(pylsp)

```yaml
toolsets:
  - type: lsp
    command: pylsp
    file_types: [".py"]
```

### Rust(rust-analyzer)

```yaml
toolsets:
  - type: lsp
    command: rust-analyzer
    file_types: [".rs"]
```

### C/C++(clangd)

```yaml
toolsets:
  - type: lsp
    command: clangd
    file_types: [".c", ".cpp", ".h", ".hpp"]
```

## 여러 LSP 서버

파일 유형별로 여러 LSP 서버를 구성할 수 있습니다.

```yaml
agents:
  polyglot:
    model: anthropic/claude-sonnet-4-5
    description: Multi-language developer
    instruction: You are a full-stack developer.
    toolsets:
      - type: lsp
        command: gopls
        file_types: [".go"]
      - type: lsp
        command: typescript-language-server
        args: ["--stdio"]
        file_types: [".ts", ".tsx", ".js", ".jsx"]
      - type: lsp
        command: pylsp
        file_types: [".py"]
      - type: filesystem
      - type: shell
```

## 워크플로 지침

LSP 도구에는 도구를 효과적으로 사용하는 방법을 에이전트에 안내하는 지침이 내장되어 있습니다. 에이전트는 다음을 배웁니다.

1. `lsp_workspace`로 시작하여 사용 가능한 기능을 파악합니다
2. `lsp_workspace_symbols`로 관련 코드를 찾습니다
3. 심볼을 수정하기 전에 `lsp_references`를 사용합니다
4. 코드를 변경할 때마다 `lsp_diagnostics`를 확인합니다
5. 편집을 마친 뒤 `lsp_format`을 적용합니다

!!! tip "Tip"

    **모범 사례**

    LSP와 함께 항상 `filesystem` 도구를 포함하세요. LSP는 코드에 대한 정보를 제공하지만, 에이전트가 코드 파일을 읽고 쓰려면 파일 시스템 접근이 필요합니다.

## 기능 감지

모든 LSP 서버가 모든 기능을 지원하지는 않습니다. Docker Agent는 `initialize` 핸드셰이크 중에 서버의 `ServerCapabilities`를 읽고 **서버가 알리지 않은 `lsp_*` 도구를 걸러 냅니다**. 예를 들어 `lsp_inlay_hints`를 지원하지 않는 서버라면 모델에 이 도구가 보이지 않으므로, 실패할 수밖에 없는 도구를 호출하느라 턴을 낭비하지 않습니다.

에이전트는 `lsp_workspace`를 사용해 무엇을 사용할 수 있는지 확인합니다.

```text
Workspace Information:
- Root: /path/to/project
- Server: gopls v0.14.0
- File types: .go

Available Capabilities:
- Hover: Yes
- Go to Definition: Yes
- Find References: Yes
- Rename: Yes
- Code Actions: Yes
- Formatting: Yes
- Call Hierarchy: Yes
- Type Hierarchy: Yes
...
```

## 자동 재시작과 수명 주기

LSP 도구 세트는 MCP 도구 세트와 같은 감독자가 관리하므로, 비정상 종료된 `gopls`(또는 다른 언어 서버)는 지수 백오프로 자동 재연결됩니다. 도구 세트별로 정책을 조정하려면 [`lifecycle`](../../configuration/tools/index.md#toolset-lifecycle) 블록을 사용하세요. 예를 들어 CI 흐름에 `gopls`가 반드시 필요하다면 `strict`로 표시하고, 서버가 멈췄을 때는 TUI에서 `/toolset-restart gopls`를 사용해 강제로 재연결하세요.

**시작 실패 시 동작:** 바이너리 누락과 잘못된 구성으로 인한 실패는 빠르게 실패하며, 매 턴마다 인위적인 지연 없이 즉시 재시도합니다. 비정상 종료를 반복하는 언어 서버(기본적으로 1분 안에 3회 비정상 종료)는 다르게 처리됩니다. 감독자는 자동 재시작을 멈추고 대신 반복 상태를 보고합니다. 다음에 도구 세트를 사용하려고 하면(턴 시작, 도구 호출, `/toolset-restart`) 서버를 다시 시작하는 대신 그 보고가 표시되고, 이후의 시도는 속도가 제한된 MCP 서버와 같은 방식으로 백오프 게이트가 조절합니다(15초에서 시작해 최대 5분까지 두 배씩 증가). 따라서 재시작할 때마다 바로 종료되는 서버가 더 이상 최고 속도로 다시 시작되지 않습니다. 이는 `profile`과 관계없이 적용됩니다. `strict` 도구 세트도 명시적인 `/toolset-restart`가 있을 때까지 중지된 상태로 남지 않고, 대기 시간이 지나면 다음 턴에 재시도됩니다.

```yaml
toolsets:
  - type: lsp
    command: gopls
    file_types: [".go"]
    lifecycle:
      profile: resilient # default: auto-restart on crash with exponential backoff
```

## 위치 형식

모든 LSP 도구는 **1부터 시작하는** 줄과 문자 위치를 사용합니다.

- 줄 1은 파일의 첫 번째 줄입니다
- 문자 1은 줄의 첫 번째 문자입니다

```json
{
  "file": "/path/to/file.go",
  "line": 42,
  "character": 15
}
```

!!! tip "Tip"

    **자동 설치**

    PATH에서 LSP 서버를 찾을 수 없으면 Docker Agent가 자동으로 다운로드하여 설치할 수 있습니다. `version` 속성으로 패키지를 지정하거나, Docker Agent가 명령 이름에서 자동으로 감지하게 하세요. 자세한 내용은 [도구 자동 설치](../../configuration/tools/index.md#auto-installing-tools)를 참고하세요.
