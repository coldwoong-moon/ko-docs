<!-- 원문: https://docs.docker.com/ai/docker-agent/guides/go-sdk/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Go SDK

_Docker Agent를 Go 라이브러리로 사용하여 애플리케이션에 AI 에이전트를 임베드합니다._

## 개요

Docker Agent는 Go 라이브러리로 사용할 수 있어 Go 애플리케이션에 AI 에이전트를 직접 빌드해 넣을 수 있습니다. 이를 통해 에이전트 생성, 도구 통합, 실행을 프로그래밍 방식으로 완전히 제어할 수 있습니다.

!!! note "Note"

    **임포트 경로**

    ```go
    import "github.com/docker/docker-agent/pkg/..."
    ```

## 핵심 패키지

| 패키지                | 용도                                  |
| ---------------------- | ---------------------------------------- |
| `pkg/agent`            | 에이전트 생성 및 구성         |
| `pkg/runtime`          | 에이전트 실행 및 이벤트 스트리밍      |
| `pkg/session`          | 대화 상태 관리            |
| `pkg/team`             | 다중 에이전트 팀 구성             |
| `pkg/tools`            | 도구 인터페이스 및 유틸리티             |
| `pkg/tools/builtin`    | 내장 도구(셸, 파일 시스템 등) |
| `pkg/model/provider/*` | 모델 제공자 클라이언트                   |
| `pkg/config/latest`    | 구성 유형                      |
| `pkg/environment`      | 환경 및 시크릿                  |
| `pkg/embeddedchat`     | 사용자 지정 UI에 에이전트 런타임을 임베드하기 위한 헤드리스 채팅 세션 |
| `pkg/tui/components/toolconfirm` | 도구 확인 정책: `Decision` 열거형, `BuildPermissionPattern`, 키 바인딩, 거부 이유 프리셋. 권한 패턴 로직을 복사하지 말고 이를 공유하세요. |
| `pkg/tui/service`      | `StaticSessionState`: 전체 TUI 앱 밖에서 메시지/도구 뷰를 렌더링하기 위해 보수적인 고정값을 가진 `SessionStateReader`. 직접 작성한 메서드 9개짜리 스텁을 대체합니다. |
| `pkg/tui/animation`    | `Stopper` / `StopView`: 애니메이션 수명 주기 계약. 틱 구독 누수를 방지하려면 UI에서 제거된 뷰에 `StopAnimation`을 호출하세요. |
| `pkg/tui/components/transcript` | 호스트 테스트와 영속성 레이어에서 대화 구조를 관찰하기 위한 읽기 전용 `Messages()` 접근자를 갖춘 임베드형 대화 기록 뷰. |

## TUI 컴포넌트 임베드하기

Docker Agent의 TUI 기본 요소 위에 사용자 지정 UI를 빌드할 때, 네 개의 패키지가 런타임과 UI를 동기화된 상태로 유지하는 계약을 정의합니다.

- **`pkg/tui/components/toolconfirm`**: 패턴 생성 로직을 복사하지 말고 권한 결정 정책을 위해 이 패키지를 임포트하세요. `Decision` 열거형, `BuildPermissionPattern` 헬퍼, 거부 이유 프리셋이 표준이 되는 단일 정보 출처입니다. 확인 대화 상자에서 사용자에게 표시되는 패턴이 런타임에 부여되는 패턴과 정확히 같습니다.
- **`pkg/tui/service`**: 전체 TUI 앱 밖에서 개별 메시지나 도구 뷰를 렌더링할 때 `StaticSessionState`를 `SessionStateReader` 스텁으로 사용하세요. 인터페이스 메서드 9개 모두에 보수적인 고정값을 반환하므로 스텁을 직접 작성할 필요가 없습니다.
- **`pkg/tui/animation`**: 틱 기반 애니메이션을 소유하는 모든 뷰에 `animation.Stopper`를 구현하세요. 누수된 `time.Tick` 구독이 죽은 뷰에 대해 실행되지 않도록, UI 계층 구조에서 뷰가 제거될 때마다 `StopAnimation`을 호출하세요.
- **`pkg/tui/components/transcript`**: 대화 기록을 표시하려면 대화 기록 뷰를 임베드하세요. `Messages()` 메서드를 사용하여 현재 대화 기록 메시지 슬라이스를 읽습니다(읽기 전용으로 취급하세요. 변경하면 렌더링이 어긋납니다). 채팅 기록을 단언하는 호스트 측 테스트와, 대화 상태의 스냅숏을 만들어야 하는 영속성 레이어에 유용합니다.

### 의존성이 가벼운 편집기, 대화 상자 및 도구 렌더링

- 명령 항목과 슬래시 파싱에는 `pkg/tui/commands`를, 자동 완성에는 `components/editor/completions.NewCommandCompletion`을 사용하세요. 애플리케이션 빌더는 `pkg/tui/commands/defaults.BuildCommandCategories`로 이동했으며, 임베드하는 쪽에서는 자체 카테고리를 제공해야 합니다. 인수 제공자는 지연 방식으로 유지됩니다.
- 대화 상자 인터페이스, 열기/닫기 메시지, 다중 선택 결과에는 `pkg/tui/dialog/common`을 사용하세요. 확인, 거부, `RuntimeResumeMsg`에는 `pkg/tui/dialog/toolconfirmation`을 사용하세요. 상위 `dialog` 패키지는 애플리케이션용 호환성 래퍼를 유지하지만 애플리케이션 대화 상자를 임포트합니다.
- `components/messages`, `components/transcript`, `components/reasoningblock`은 기본적으로 일반/API 도구 뷰를 사용합니다. 각각의 `WithToolRenderers` 옵션으로 인스턴스 레지스트리를 제공하세요. 풍부한 내장 뷰를 사용하려면 대신 `pkg/tui/components/tool/defaults`를 명시적으로 임포트하고 `defaults.NewRegistry()`를 사용하세요.

```go
registry := tool.NewRegistry() // generic fallback, fetch, and category:api
registry.Register("my_tool", myRenderer)
list := messages.New(ar, state, messages.WithToolRenderers(registry))
confirmation := toolconfirmation.NewToolConfirmationDialog(
    ar, event, state, messages.WithToolRenderers(registry),
)
```

`Registry.Register`는 프로세스 전역의 `tool.Register`를 대체합니다. 해석 순서는 정확한 이름, `category:<name>`, 일반 폴백 순이며, 각 단계에서 사용자 지정 렌더러가 대응하는 내장 렌더러보다 우선합니다. `tui.WithToolRenderers`는 여전히 빌더 맵을 받지만 이제 해당 TUI로 범위가 한정됩니다. Docker Agent의 일반 TUI는 추론 블록과 확인 내부를 포함하여 모든 내장 렌더러를 명시적으로 사용합니다. 공유 도구 이름, 와이어 인수, 결과 메타데이터는 `pkg/tools/builtin/<tool>/types`에 있으며, 이를 임포트해도 실행 부분은 임포트되지 않습니다.

Gordon 스타일 호스트에서는 상위 `dialog` 임포트를 `common`과 `toolconfirmation`으로 바꾸고 기존 메시지 어댑터와 세션 수명 주기를 유지하세요. 닫기/열기/결과 명령의 순서를 유지하세요. 거부 선택기를 취소하면 실행을 재개하지 않고 확인으로 돌아가야 합니다. 승인 모드 상태 변경은 여전히 `Update` 중에 동기적으로 일어납니다. 호스트 수명 주기의 같은 지점에서 계속 `Init`을 호출하고 반환된 명령을 실행하세요. 공유 캐시 렌더러와 함께 `transcript.Rebuild`를 사용하는 호스트는 테마가 변경되면 다시 빌드하기 전에 `registry.InvalidateCaches()`를 호출할 수 있습니다. 레지스트리 격리는 등록에 적용되며 렌더러 자체의 캐시에는 적용되지 않습니다.

이러한 진입점에는 애플리케이션, CLI, MCP 도구 세트 구현, JavaScript 엔진이 포함되지 않습니다. 런타임 이벤트 유형은 여전히 MCP 프로토콜 지원과 런타임 자체의 내장 도구를 유지합니다. 이는 런타임이나 원격 세션의 리팩터링이 아닙니다.

## 명시적 로더 기본값

`pkg/teamloader/defaults.LoaderOpts()`는 런타임 팩토리를 등록하지 않고 전체 제공자, 도구 세트, 소스 레지스트리를 제공합니다. 선택적 실행 기능은 각 런타임에서 `runtime.WithHarnessFactory(codingharness.Factory)`와 `runtime.WithCommandEvaluatorFactory(jscommands.Factory)`로 활성화하세요.

기존 `loaderdefaults.Opts()`는 호환성 헬퍼로 남아 있습니다. 이 함수는 해당 로더 옵션을 반환하고 하네스 및 JavaScript 팩토리도 전역으로 등록합니다. 두 헬퍼 모두 전체 기본값을 링크하므로, 의존성을 가볍게 유지하려는 경우에는 계속 자체 레지스트리를 제공해야 합니다.

## 불러온 구성을 런타임으로 변환하기

`pkg/bootstrap.RuntimeOpts(loaded, runConfig)`는 `teamloader.LoadResult`를 모델 전환 및 예산 옵션으로 변환합니다. 공유 모델 카탈로그와 불러오는 동안 해석된 암호화된 구성을 재사용합니다. 팀을 불러오거나, 세션을 만들거나, 팩토리를 등록하거나, 리소스를 소유하지는 않습니다.

```go
opts := bootstrap.RuntimeOpts(loaded, runConfig)
opts = append(opts,
    runtime.WithSessionStore(store),
    runtime.WithCurrentAgent(agentName),
    runtime.WithWorkingDir(workingDir),
    runtime.WithHarnessFactory(codingharness.Factory),
    runtime.WithCommandEvaluatorFactory(jscommands.Factory),
)
rt, err := runtime.New(ctx, loaded.Team, opts...)
```

환경 및 카탈로그 초기화는 `RuntimeOpts`를 호출할 때 일어납니다. 카탈로그 초기화에 실패하면 런타임의 지연 폴백이 유지됩니다. 이후의 옵션은 조립 기본값을 재정의할 수 있으며, 상호 작용 정책, 추적, 저장소, 정리는 여전히 호출자가 선택합니다. 특히 제공된 세션 저장소는 호출자가 소유하며, 공유 팀의 도구 세트는 그 팀의 모든 런타임보다 오래 유지되어야 합니다.

CLI는 초기 런타임과 TUI가 생성한 런타임 모두에 이 헬퍼를 사용합니다. HTTP API는 같은 매니페스트 예산을 네이티브 런타임에 연결하며, 다른 서빙 어댑터는 기존 연결과 예산 동작을 유지합니다.

## 실행 기능 검사

`(*runtime.LocalRuntime).AgentExecutionCapabilities(name)`은 도구를 시작하거나, 드라이버를 생성하거나, 예산 카운터를 초기화하지 않고 정적인 네이티브/하네스 프로필을 반환합니다. 알 수 없는 에이전트에는 nil을 반환합니다. 같은 선택적 프로필을 `runtime.AgentConfigInfo`, `team_info`의 `runtime.AgentDetails`, 로컬 시작/새로 고침의 `runtime.AgentInfoEvent` 값에서도 사용할 수 있습니다. 필드의 의미와 알 수 없는/원격 동작은 [실행 기능](../../features/api-server/index.md#execution-capabilities)을 참고하세요.

`runtime.Runtime`과 기존 함수 시그니처는 변경되지 않았습니다. 내보낸 검사/이벤트 구조체에는 새로운 선택적 필드가 있습니다. 이러한 구조체에 **키가 없는** 복합 리터럴을 사용하는 다운스트림 코드는 키가 있는 리터럴로 전환해야 합니다. 기존의 키가 있는 리터럴과 추가 필드를 허용하는 JSON 소비자는 계속 호환됩니다. 기능을 지원한다는 사실이 어댑터가 구성을 설치했다거나 정책이 승인을 요구한다는 증거는 아닙니다.

## 헤드리스 임베드 채팅(`pkg/embeddedchat`)

`pkg/embeddedchat`은 Docker Agent의 Bubble Tea 애플리케이션을 실행하는 대신 자체 UI에서 에이전트를 구동할 수 있게 하는, Docker Agent 런타임을 감싼 얇은 래퍼입니다. 런타임 생성, 이벤트 프로젝션, 대화 상태를 처리하며 간단한 `Send` / `Confirm` / `Restart` / `Close` API를 제공합니다.

### 세션 만들기

```go
import (
    "context"
    "fmt"
    "strings"

    dagentcfg "github.com/docker/docker-agent/pkg/config"
    dagentruntime "github.com/docker/docker-agent/pkg/runtime"
    "github.com/docker/docker-agent/pkg/embeddedchat"
    "github.com/docker/docker-agent/pkg/embeddedchat/defaults"
)

chat, err := embeddedchat.New(ctx, embeddedchat.Config{
    // AgentSource can be a file path, raw YAML bytes, or an OCI reference.
    AgentSource: dagentcfg.NewBytesSource("agent", []byte(agentYAML)),
    LoadOpts: defaults.Opts(),
})
if err != nil {
    return err
}
defer chat.Close()
```

### 메시지 보내기 및 이벤트 읽기

`Send`는 사용자 메시지를 대화에 추가하고 `Event` 값의 채널을 반환합니다. 채널이 닫힐 때까지 모두 읽어 내세요.

```go
events, err := chat.Send(ctx, "Hello! What can you do?")
if err != nil {
    return err
}

var response strings.Builder
for ev := range events {
    switch {
    case ev.Text != "":
        response.WriteString(ev.Text)
    case ev.Tool != nil && ev.Tool.NeedsConfirmation:
        // Approve the pending tool call (use ResumeApproveSession to allow all).
        if err := chat.Confirm(ctx, dagentruntime.ResumeApprove()); err != nil {
            return err
        }
    case ev.Tool != nil && ev.Tool.Finished:
        fmt.Printf("[tool %s finished]\n", ev.Tool.Def.Name)
    case ev.Err != nil:
        fmt.Printf("error: %v\n", ev.Err)
    case ev.Done:
        fmt.Println("\n[turn complete]")
    }
}
fmt.Print(response.String())
```

### 대화 다시 시작하기

런타임을 다시 만들지 않고 새 대화를 시작하려면 다음과 같이 합니다.

```go
if err := chat.Restart(); err != nil {
    return err
}
```

### 이벤트 유형

| 필드          | 설정되는 시점                                                                 |
| -------------- | ------------------------------------------------------------------------ |
| `Text`         | 어시스턴트 텍스트 델타. 전체 응답을 얻으려면 문자열에 누적하세요.       |
| `Tool`         | 도구 호출이 시작되었거나, 확인이 필요하거나, 완료됨.                    |
| `Tool.NeedsConfirmation` | `Confirm`이 호출될 때까지 런타임이 차단됨.              |
| `Tool.Finished` | 도구 호출이 완료됨. 오류가 발생했으면 `Tool.IsError`가 true.             |
| `Err`          | 사용자에게 표시되는 런타임 오류. 이후 콘텐츠 이벤트가 없음.           |
| `Done`         | 턴이 정상적으로 종료됨. 더 이상 이벤트가 없음.                                       |
| `Elicitation`  | 대기 중인 MCP elicitation 요청(`Config.ForwardElicitation`만 해당). `RespondToElicitation`으로 응답하세요. |
| `RuntimeEvent` | 전체 스트림이 필요한 호출자를 위한 원본 `runtime.Event`.      |

### 직접 켜는 동작

기본값은 일반 채팅 UI에 적합합니다. 더 풍부한 호스트(JS 브리지, 브라우저 빌드)에서는 추가 동작을 켤 수 있습니다.

```go
chat, err := embeddedchat.New(ctx, embeddedchat.Config{
    Team: myTeam,
    // Do not record the process working directory as workspace provenance
    // (wasm hosts, servers). Conversations get a WorkingDir only if
    // SessionOptions set one.
    NonLocal: true,
    // Surface MCP elicitation requests instead of declining them.
    ForwardElicitation: true,
    // Also deliver events the compact projection drops (reasoning, handoffs,
    // model fallback, token usage, ...) with only RuntimeEvent set.
    ForwardAllEvents: true,
})
```

`ForwardElicitation`을 사용하면 응답할 때까지 런타임이 차단된 상태로 유지됩니다. 실행에서 오류가 발생했거나 실행이 취소되면 요청이 자동으로 거절됩니다.

```go
case ev.Elicitation != nil:
    err := chat.RespondToElicitation(ctx, tools.ElicitationActionAccept,
        map[string]any{"token": token}, ev.Elicitation.ElicitationID)
```

그 이상의 기능이 필요하면 `chat.Runtime()`을 호출하여 기반 `runtime.Runtime`에 직접 액세스하세요.

!!! warning "Warning"

    **호환성을 깨는 변경: `Runtime.ResumeElicitation`(#3584)**

    응답을 특정 동시 elicitation 요청과 연관 지을 수 있도록 `Runtime.ResumeElicitation`에 `elicitationID` 매개변수가 추가되었습니다(여러 백그라운드 작업이 동시에 입력을 요청할 수 있게 되면서 필요해졌습니다). 이 매개변수는 인수 3개 형식의 기존 *호출자*가 변경 없이 계속 컴파일되도록 의도적으로 **가변 인수**(`elicitationID ...string`)로 선언되었습니다. `rt.ResumeElicitation(ctx, action, content)`는 여전히 작동하며, 대기 중인 유일한 요청을 처리하는 방식으로 폴백합니다.

    `runtime.LocalRuntime`/`runtime.RemoteRuntime`을 임베드하지 않고 자체 `runtime.Runtime`을 구현한다면, 메서드 시그니처를 이에 맞게 업데이트하고 `OnElicitationRequest(handler func(runtime.Event))` 메서드도 추가해야 합니다(런타임이 elicitation을 발생시키지 않는다면 아무 동작도 하지 않아도 됩니다). 둘 다 필수 인터페이스 메서드이며, `OnToolsChanged`/`OnBackgroundEvent`에서 이미 사용하는, 아무 동작도 하지 않게 둘 수 있는 기존 패턴과 일치합니다.

### 직접 런타임 elicitation 핸들러

`runtime.WithElicitationHandler(tools.ElicitationHandler)`는 요청 컨텍스트를 인식하는 동기 핸들러를 로컬 런타임에 설치합니다. 이 옵션을 사용하면 elicitation 이벤트를 내보내거나 `ResumeElicitation`을 기다리지 않고 요청을 직접 처리합니다. 핸들러는 취소를 준수하고 응답을 반환하기 전에 유효성을 검사해야 합니다. 백그라운드 요청은 자체 작업 수명을 유지합니다. `WithNonInteractive(true)`는 여전히 우선하며 핸들러를 호출하지 않고 요청을 거절합니다. 이 옵션이 없는 런타임은 기존 이벤트/대기자 동작을 유지합니다.

## RAG 도구 세트(제외 가능)

RAG 도구 세트(`type: rag`)는 `NewDefaultToolsetRegistry()`(`pkg/teamloader/toolsets`)와 `loaderdefaults.Opts()`(`pkg/teamloader/defaults`, 관례적인 임포트 별칭 `loaderdefaults` 사용)에 포함되어 있습니다.

기반이 되는 tree-sitter 코드 파서는 cgo를 사용하지만, `pkg/rag/treesitter`의 빌드 태그 가드 덕분에 `CGO_ENABLED` 값과 관계없이 패키지를 안전하게 임포트할 수 있습니다. `CGO_ENABLED=0`이면 파서 스텁이 컴파일되어 들어가며, 컴파일 시점에 실패하는 대신 처음 사용할 때 런타임 오류를 반환합니다.

런타임에 RAG 도구 세트를 비활성화하여 `!cgo` 스텁의 지연된 오류 대신 로드 시점 경고가 표시되게 하려면, `teamloader.Load`에 전달하기 전에 레지스트리에서 제거하세요. 이렇게 해도 패키지 의존성은 제거되지 않습니다. 의존성까지 제거하려면 전체 기본값을 임포트하지 말고 직접 선별한 레지스트리를 사용하세요.

```go
import (
    "github.com/docker/docker-agent/pkg/teamloader"
    loadertoolsets "github.com/docker/docker-agent/pkg/teamloader/toolsets"
)

// Opt out of the RAG toolset; a config that declares type: rag attaches
// a load-time warning to the agent instead of failing at document processing.
creators := loadertoolsets.DefaultToolsetCreators()
delete(creators, "rag")
registry := teamloader.NewToolsetRegistry(creators)
```

`teamloader.Load`를 호출할 때 `teamloader.WithToolsetRegistry(registry)`로 사용자 지정 레지스트리를 전달하세요. `teamloader.WithStrict`를 설정하지 않으면 `teamloader.Load()`는 알 수 없는 도구 세트 유형에 대해 오류를 반환하지 않습니다. 실패는 로드 시점 경고로 기록되며 `agent.DrainWarnings()`로 가져올 수 있고, 로깅과 TUI 알림을 통해서도 표시됩니다.

### 메모리 내 문서에 대한 RAG

파일 시스템이 없는 호스트(브라우저, 업로드를 메모리에 보관하는 서버)는 문서를 `pkg/rag`에 직접 전달할 수 있습니다. 논리 경로를 키로 하는 `rag.Documents` 맵인 `ManagersBuildConfig.Documents`를 설정하면 관리자가 파일을 읽는 대신 이 문서를 인덱싱합니다. RAG의 `docs`는 경로 중에서 선택하고(정확한 경로, 디렉터리 접두사 또는 glob), 각 전략은 선택된 항목을 일반 파이프라인(`bm25`, `chunked-embeddings`, `semantic-embeddings`, 퓨전, 리랭킹)으로 인덱싱하며, `return_full_content`는 제공된 문서를 읽고, 변경 확인과 파일 감시자는 아무 동작도 하지 않게 됩니다. `docs` 항목이 문서를 하나도 선택하지 않으면 `NewManager`가 실패하며, `Documents`가 nil이면 파일 시스템 동작이 유지됩니다.

```go
mgr, err := rag.NewManager(ctx, "handbook", ragCfg, rag.ManagersBuildConfig{
    ParentDir:     "/",
    Env:           runConfig.EnvProvider(),
    RuntimeConfig: runConfig,
    Documents:     rag.Documents{"handbook/leave.md": leave, "handbook/expenses.md": expenses},
})
if err != nil {
    return err
}
ts := ragtool.New(mgr, mgr.ToolName(), ragtool.WithIndexingTimeout(ragCfg.GetIndexingTimeout()))
```

`cmd/wasm/toolsets.go`는 바로 이것을 브라우저의 `type: rag` 생성자로 등록하며, `createSession`의 `documents` 옵션에서 문서를 공급받습니다.

## 직접 선별한 레지스트리로 YAML 불러오기(경량 임베드)

`loaderdefaults.Opts()`는 모든 제공자 SDK, 모든 내장 도구 세트, 모든 에이전트 소스 유형을 링크합니다. docker-agent를 임베드하고 YAML(바이너리에 포함된 파일 또는 OCI 아티팩트)에서 에이전트를 불러올 때는, 대신 바이너리가 지원하는 항목을 정확히 선언하고 모델이나 도구 세트를 빌드하기 **전에** docker-agent가 그 밖의 모든 항목을 거부하게 할 수 있습니다.

```go
import (
    "github.com/docker/docker-agent/pkg/config"
    "github.com/docker/docker-agent/pkg/config/ocisource"
    "github.com/docker/docker-agent/pkg/model/provider"
    "github.com/docker/docker-agent/pkg/model/provider/anthropic"
    "github.com/docker/docker-agent/pkg/teamloader"
    "github.com/docker/docker-agent/pkg/tools/builtin/api/client"
    "github.com/docker/docker-agent/pkg/tools/builtin/think"
)

team, err := teamloader.Load(ctx, ocisource.New("myorg/agent:v1"), runConfig,
    teamloader.WithProviderRegistry(provider.NewRegistry(map[string]provider.Factory{
        "anthropic": provider.Adapt(anthropic.NewClient),
    })),
    teamloader.WithToolsetRegistry(teamloader.NewToolsetRegistry(map[string]teamloader.ToolsetCreator{
        "api":   client.Creator(teamloader.NewEnvExpander),
        "think": teamloader.Creator(think.CreateToolSet),
    })),
    // Deny every optional feature; pass e.g. config.FeatureSkills to allow one.
    teamloader.WithStrict(),
)
```

- **제공자**: 모든 제공자 패키지의 `NewClient`는 `provider.Adapt`를 통해 `provider.Factory`가 됩니다. 제공자는 레지스트리가 해석한 유형을 기준으로 일치 여부를 판단하므로, 사용자 지정 `providers:` 항목이나 `mistral` 같은 별칭은 `openai`로 간주됩니다. 복사해서 줄여 쓰는 편을 선호한다면 전체 표인 `providers.DefaultFactories()`(`pkg/model/provider/providers`)를 이용하세요.
- **도구 세트**: 생성자에 런타임 구성이 필요한 내장 도구 세트 패키지(그리고 `pkg/tools/mcp`와 `pkg/tools/a2a`)는 `teamloader.ToolsetCreator`에 맞는 `Creator`를 내보냅니다. 구성이 필요 없는 패키지(`think`, `todo`, `plan` 등)는 `teamloader.Creator(think.CreateToolSet)` 또는 `teamloader.CreatorFromToolset(todo.CreateToolSet)`로 래핑합니다. 이렇게 하면 해당 패키지가 `pkg/config`에 의존하지 않아 여전히 wasm/plan9로 크로스 컴파일됩니다. 전체 표는 `toolsets.DefaultToolsetCreators()`(`pkg/teamloader/toolsets`)입니다.
- **에이전트 소스**: `config.NewFileSource` / `config.NewBytesSource` / `config.NewURLSource`는 `pkg/config`에 있고, OCI 소스는 `pkg/config/ocisource`에 있으며, HCL 지원은 `pkg/config/hcl`에 있는 소스 데코레이터 `hcl.NewSource(inner)`입니다. `pkg/config/sources`는 모든 참조(파일, 디렉터리, URL, OCI, 사용자 별칭, 내장 에이전트)를 해석하지만, 그 대가로 이들을 모두 링크합니다. 외부 에이전트를 참조하는 하위 에이전트(`sub_agents: [myorg/reviewer]`)에는 (`loaderdefaults.Opts()`처럼) `sources.Resolve`를 래핑하는 `teamloader.WithSourceResolver` 또는 자체 리졸버가 필요합니다.
- **선택적 로더 기능**: 로더가 무조건 링크하던 모든 것이 이제 옵션이므로 `pkg/teamloader`는 `pkg/runtime` 외에 모듈을 추가하지 않습니다. 구성에서 사용하는 항목을 활성화하세요. 지시문/명령의 `${...}` JavaScript에는 `teamloader.WithExpander(js.NewJsExpander)`를(기본값은 `${env.NAME}`만 해석하며, 슬래시 명령에는 `jscommands.Register()`도 호출), `code_mode_tools`에는 `teamloader.WithCodeMode(codemode.Wrap)`를, `toon` 필드에는 `teamloader.WithToon(toon.Wrap)`를, `defer`에는 `teamloader.WithDeferredTools(deferred.New)`를, `harness:` 에이전트에는 `runtime.RegisterHarness(codingharness.Factory)`를 사용합니다. 활성화하지 않은 기능을 사용하는 구성은 해당 옵션의 이름을 알려 주는 오류와 함께 로드에 실패합니다.
- **엄격 모드**: `teamloader.WithStrict(features...)`는 구성이 의존하지만 활성화하지 않은 **모든** 제공자 유형, 도구 세트 유형, 선택적 기능을 이를 필요로 하는 구성 위치와 함께 나열한 `*config.UnsupportedError`로 로드를 실패시킵니다. 선택적 기능은 `config.FeatureHooks`, `config.FeatureHarness`, `config.FeatureAgentRouting`, `config.FeatureSkills`, `config.FeatureExternalAgents`, `config.FeatureCodeMode`, `config.FeatureToon`, `config.FeatureDeferredTools`이며, 나열하지 않으면 어느 것도 활성화되지 않습니다. `auto` 모델을 사용하는 에이전트는 즉시 해석되므로 최종적으로 선택된 제공자도 검사됩니다. `WithStrict`가 없으면 알 수 없는 도구 세트 유형은 로드 시점 경고로 남고, 알 수 없는 제공자는 해당 모델을 빌드할 때 실패합니다.

`config.Requires(cfg)`는 자체 검사에 사용할 수 있도록 같은 감사 기능을 제공합니다. `pkg/embeddedchat`은 `Config.LoadOpts`를 통해 이 모든 것을 받습니다. 완전한 예시는 [examples/golibrary/yamlstrict](https://github.com/docker/docker-agent/tree/main/examples/golibrary/yamlstrict)에 있습니다.

!!! warning "Warning"

    **호환성을 깨는 변경: 에이전트 소스가 `pkg/config` 밖으로 이동함**

    `config.Resolve`, `config.ResolveSources`, `config.ResolveAlias`, `config.BuiltinAgentNames`는 이제 `pkg/config/sources`에 있습니다. `config.NewOCISource`는 `pkg/config/ocisource`의 `ocisource.New`가 되었습니다. `config.Load`는 더 이상 HCL을 자동 감지하지 않으므로 `hcl.NewSource`로 소스를 래핑하세요(`sources.Resolve`는 이를 대신 처리합니다). `teamloader.ToolsetRegistry`에는 `Has(toolsetType string) bool` 메서드가 추가되었습니다.

    `loaderdefaults.Opts()` 없이 `teamloader.Load`를 호출하면 이제 JavaScript 확장, 코드 모드, TOON, 지연된 도구, 하네스 에이전트는 활성화할 때까지 꺼져 있습니다(위의 *선택적 로더 기능* 참고). `harness:` 에이전트를 사용하는 코드로 빌드한 팀은 `runtime.RegisterHarness(codingharness.Factory)`를 호출해야 합니다. `codingharness.Label`은 런타임으로 이동했습니다.

### 런타임별 기능 구성

프로세스 전체에 영향을 주는 `runtime.RegisterHarness`와 `runtime.RegisterCommandEvaluator`보다 인스턴스 옵션을 사용하는 것이 좋습니다.

```go
rt, err := runtime.New(ctx, team,
    runtime.WithProviderRegistry(providers),
    runtime.WithHarnessFactory(codingharness.Factory),
    runtime.WithCommandEvaluatorFactory(jscommands.Factory),
)
```

`pkg/codingharness` 또는 `pkg/runtime/jscommands`는 필요할 때만 임포트하세요. 팩토리 옵션 중 하나에 `nil`을 전달하면 다른 호출자가 전역 기본값을 등록했더라도 이 런타임에서 해당 기능이 명시적으로 비활성화됩니다. 옵션을 생략하면 런타임 생성 후에 이루어진 등록을 포함하여 기존의 전역 폴백이 유지됩니다. 팩토리는 여전히 실행 시점에 지연 호출됩니다. `ResolveCommand`와 함께 사용하는 런타임 데코레이터는 이 선택을 유지하기 위해 `CommandEvaluatorFactory() runtime.CommandEvaluatorFactory`를 전달해야 합니다. `runtime.Runtime` 인터페이스 자체는 변경되지 않았습니다.

이러한 옵션은 `embeddedchat.Config.RuntimeOptions`를 통해서도 작동합니다. 로더 정책은 별개로 유지됩니다. `teamloader.WithStrict(config.FeatureHarness)`는 하네스 선언을 허용하지만 드라이버를 설치하지는 않습니다. 마찬가지로 구현을 제공한다고 해서 엄격 모드에서 기능이 자동으로 허가되지는 않습니다.

### JavaScript 없는 HTTP 도구

`pkg/tools/builtin/api/client` 패키지는 JavaScript를 임포트하는 대신 확장기를 받습니다. 자리표시자 전용 HTTP 도구는 다음과 같이 등록합니다.

```go
"api": client.Creator(teamloader.NewEnvExpander),
```

이는 `${env.NAME}`과 바인딩된 `${argument}` 자리표시자를 지원하며 요청할 때마다 자격 증명을 해석합니다. 알 수 없는 자리표시자와 JavaScript 표현식은 변경되지 않습니다. `api.Creator`와 `api.New`는 기존 호출자를 위해 전체 JavaScript 및 업스트림 헤더 동작을 유지합니다. 이 리프 패키지는 `${headers.NAME}`을 자동으로 확장하지 **않으므로**, 해당 정책을 제공하려면 `client.WithHeaderResolver`를 사용하세요. `upstream.ResolveHeaders`를 전달하면 기존 동작이 복원되지만 JavaScript도 임포트됩니다.

자리표시자 전용의 완전한 예시는 [examples/golibrary/leanapi](https://github.com/docker/docker-agent/tree/main/examples/golibrary/leanapi)에 있습니다. 이전의 `yamlstrict` 예시는 JavaScript를 사용할 수 있는 API 및 페치 도구를 의도적으로 유지합니다.

리프 패키지를 선택하면 HTTP 도구의 임포트 클로저에서 Goja, regexp2, go-sourcemap, pprof라는 네 개의 외부 모듈이 제거됩니다. 전체 기본값을 임포트한 다음 레지스트리 항목을 삭제해도 이러한 패키지 의존성은 제거되지 **않습니다**.

Go 패키지 의존성과 모듈 요구 사항은 서로 다릅니다. 이러한 변경은 컴파일되는 패키지와 그에 필요한 소스 모듈을 줄입니다. Docker Agent에는 여전히 하나의 `go.mod`가 있으므로, `go list -m all` 그래프가 똑같이 작아지거나 `go mod download all`이 작아진다고 보장하지는 않습니다. 독립적으로 버전이 관리되는 선택적 모듈은 별도의 패키징 변경이 될 것입니다.

## 사용자 지정 내장 테마 등록하기

Docker Agent를 임베드할 때 `styles.RegisterBuiltinThemes`를 통해 자체 내장 테마를 추가할 수 있습니다. 등록된 테마는 기존 테마 선택기, `/theme` 명령, `settings.theme` 구성 키와 매끄럽게 통합되며, Docker Agent에 번들된 자체 테마와 똑같이 동작합니다.

```go
import (
    "embed"

    "github.com/docker/docker-agent/pkg/tui/styles"
)

//go:embed themes/*.yaml
var brandThemes embed.FS

// Call at startup, before applying any persisted theme:
if err := styles.RegisterBuiltinThemes(brandThemes); err != nil {
    return err
}
```

각 테마 파일은 임베드된 파일 시스템의 `themes/<name>.yaml`에 있으며 **부분 재정의**입니다. 변경하려는 색상만 필요하고 나머지는 모두 `DefaultTheme()`으로 폴백합니다.

```yaml
# themes/brand.yaml
name: Brand
colors:
  accent: "#FF6A00"
  background: "#1A0F0A"
```

`name:`을 생략하면 Docker Agent는 확장자를 뺀 파일 이름을 테마 선택기의 표시 이름으로 사용합니다(예: `themes/brand.yaml`이면 `brand`).

Docker Agent의 기본 테마를 완전히 교체하려면 파일을 `themes/default.yaml`로 제공하세요. 이 파일은 번들된 기본값을 가리면서, 설정하지 않은 색상은 상속합니다.

**의미 체계:**

- 등록된 소스는 번들된 테마보다 우선합니다. 등록된 참조는 같은 이름의 번들 테마를 재정의합니다.
- 등록된 여러 소스가 충돌하면 마지막에 등록된 것이 우선합니다.
- `RegisterBuiltinThemes`는 즉시 유효성을 검사하므로(nil fs, 누락된 `themes/` 디렉터리) 오류가 선택기를 열 때가 아니라 등록 시점에 드러납니다.

## MCP OAuth 토큰 영속성

기본적으로 MCP OAuth 토큰은 메모리에만 저장되며 프로세스를 다시 시작하면 유지되지 않습니다. CLI는 시작할 때 키링 기반 저장소를 자동으로 등록합니다. Docker Agent를 라이브러리로 임베드할 때 재시작 후에도 토큰을 유지하려면 직접 등록해야 합니다.

OS 키링 기반 토큰 저장소를 활성화하려면 MCP 도구 세트가 초기화되기 **전에** `keyringstore.Register()`를 호출하세요.

```go
import "github.com/docker/docker-agent/pkg/tools/mcp/keyringstore"

func main() {
    // Must be called before teamloader.Load() on configs with remote MCP
    // toolsets; calling it after the store is created panics.
    keyringstore.Register()
    // ... rest of your startup code
}
```

!!! warning "Warning"

    **호출 순서가 중요함**

    기본 토큰 저장소가 이미 지연 초기화된 후에 `keyringstore.Register()`를 호출하면 Docker Agent에서 패닉이 발생합니다. 저장소는 원격 MCP 도구 세트가 생성될 때 초기화되며, 이는 `teamloader.Load()` 안에서 일어납니다. 원격 MCP 도구 세트가 포함된 구성에 `teamloader.Load()`를 호출하기 전에 항상 `keyringstore.Register()`를 호출하세요.

영속적인 OAuth 토큰이 필요하지 않으면(예: 수명이 짧은 배치 작업이나 테스트) 호출을 생략하세요. 그러면 토큰은 프로세스가 끝날 때까지 메모리에 유지됩니다.

### 세션 범위 토큰 저장소

프로세스 전체 저장소(키링 기반 또는 메모리 내)는 프로세스의 모든 원격 MCP 도구 세트가 공유합니다. 하나의 프로세스에 여러 격리된 세션을 유지하는 호스트(서버, wasm 브리지)는 대신 `mcp.WithOAuthTokenStore`를 사용하여 한 세션의 도구 세트에 비공개 저장소를 제공하므로, 세션이 서로의 토큰을 볼 수 없습니다.

```go
import "github.com/docker/docker-agent/pkg/tools/mcp"

ctx := mcp.WithOAuthTokenStore(ctx, mcp.NewInMemoryTokenStore())
team, err := teamloader.Load(ctx, source, runConfig, opts...)
```

이 재정의는 `mcp.CreateToolSet` / `mcp.Creator`가 읽으므로 해당 컨텍스트에서 빌드된 원격 MCP 도구 세트에만 적용됩니다. 저장소가 nil이거나 재정의가 없으면 프로세스 전체 기본값으로 폴백합니다. 여러 `teamloader.Load` 호출에 같은 컨텍스트를 전달하면 호출 간에 하나의 저장소를 공유하며, 이는 단일 세션에서 프로세스 전체 기본값의 동작과 같습니다.

## JavaScript 명령 표현식(직접 활성화)

슬래시 명령 지시문에는 `${...}` JavaScript 표현식(`${args[0]}`, `${args.join(" ")}`, `${tool({...})}`)을 포함할 수 있습니다. 이를 평가하려면 goja JavaScript 엔진이 필요합니다. 코드로 빌드하는 임베더가 기본적으로 이 엔진을 링크하지 않도록, 엔진은 의도적으로 `pkg/runtime`의 임포트 그래프에서 제외되어 있습니다.

CLI, `loaderdefaults.Opts()`, `pkg/cli.Run()`, `embeddedchat/defaults`는 이를 자동으로 활성화합니다. 코드에서 팀을 빌드하고, `runtime.ResolveCommand`(또는 `cli.PrepareUserMessage`)를 직접 호출하며, **동시에** 명령에 `${...}` 표현식을 사용한다면 평가기를 직접 등록하세요.

```go
import "github.com/docker/docker-agent/pkg/runtime/jscommands"

func main() {
    jscommands.Register()
    // ... rest of your startup code
}
```

등록하지 않으면 `${...}` 표현식은 확장되지 않은 채로 남고 해결 방법을 알려 주는 경고가 로그에 기록됩니다. 명령 해석의 나머지 부분(기존 `!tool(...)` 구문 포함)은 모두 평소처럼 작동합니다.

## 기본 예시

간단한 에이전트를 만들고 실행합니다.

```go
package main

import (
    "context"
    "fmt"
    "log"
    "os/signal"
    "syscall"

    "github.com/docker/docker-agent/pkg/agent"
    "github.com/docker/docker-agent/pkg/config/latest"
    "github.com/docker/docker-agent/pkg/environment"
    "github.com/docker/docker-agent/pkg/model/provider/openai"
    "github.com/docker/docker-agent/pkg/runtime"
    "github.com/docker/docker-agent/pkg/session"
    "github.com/docker/docker-agent/pkg/team"
)

func main() {
    ctx, cancel := signal.NotifyContext(context.Background(),
        syscall.SIGINT, syscall.SIGTERM)
    defer cancel()

    if err := run(ctx); err != nil {
        log.Fatal(err)
    }
}

func run(ctx context.Context) error {
    // Create model provider
    llm, err := openai.NewClient(
        ctx,
        &latest.ModelConfig{
            Provider: "openai",
            Model:    "gpt-4o",
        },
        environment.NewDefaultProvider(),
    )
    if err != nil {
        return err
    }

    // Create agent
    assistant := agent.New(
        "root",
        "You are a helpful assistant.",
        agent.WithModel(llm),
        agent.WithDescription("A helpful assistant"),
    )

    // Create team and runtime
    t := team.New(team.WithAgents(assistant))
    rt, err := runtime.New(ctx, t)
    if err != nil {
        return err
    }

    // Run with a user message
    sess := session.New(
        session.WithUserMessage("What is 2 + 2?"),
    )

    messages, err := rt.Run(ctx, sess)
    if err != nil {
        return err
    }

    // Print the response
    fmt.Println(messages[len(messages)-1].Message.Content)
    return nil
}
```

## 사용자 지정 도구

에이전트에 사용할 사용자 지정 도구를 정의합니다.

```go
package main

import (
    "context"
    "fmt"

    "github.com/docker/docker-agent/pkg/agent"
    "github.com/docker/docker-agent/pkg/model/provider"
    "github.com/docker/docker-agent/pkg/tools"
)

// Define the tool's input schema
type AddNumbersArgs struct {
    A int `json:"a"`
    B int `json:"b"`
}

// Implement the tool handler
func addNumbers(ctx context.Context, toolCall tools.ToolCall, _ tools.Runtime) (*tools.ToolCallResult, error) {
    var args AddNumbersArgs
    // Use tools.UnmarshalToolArguments instead of encoding/json directly so
    // aijson repairs (and repair telemetry) apply to tool-call arguments.
    if err := tools.UnmarshalToolArguments(ctx, toolCall, &args); err != nil {
        return nil, err
    }

    result := args.A + args.B
    return tools.ResultSuccess(fmt.Sprintf("%d", result)), nil
}

func createCalculator(llm provider.Provider) *agent.Agent {
    // Create the tool definition
    addTool := tools.Tool{
        Name:        "add",
        Category:    "math",
        Description: "Add two numbers together",
        Parameters:  tools.MustSchemaFor[AddNumbersArgs](),
        Handler:     addNumbers,
    }

    // Use with an agent
    return agent.New(
        "root",
        "You are a calculator. Use the add tool for arithmetic.",
        agent.WithModel(llm),
        agent.WithTools(addTool),
    )
}
```

## 스트리밍 응답

이벤트가 발생하는 대로 처리합니다.

```go
func runStreaming(ctx context.Context, rt runtime.Runtime, sess *session.Session) error {
    events := rt.RunStream(ctx, sess)

    for event := range events {
        switch e := event.(type) {
        case *runtime.StreamStartedEvent:
            fmt.Println("Stream started")

        case *runtime.AgentChoiceEvent:
            // Print response chunks as they arrive
            fmt.Print(e.Content)

        case *runtime.ToolCallEvent:
            fmt.Printf("\n[Tool call: %s]\n", e.ToolCall.Function.Name)

        case *runtime.ToolCallConfirmationEvent:
            // Auto-approve tool calls
            rt.Resume(ctx, runtime.ResumeRequest{
                Type: runtime.ResumeTypeApproveSession,
            })

        case *runtime.ToolCallResponseEvent:
            fmt.Printf("[Tool response: %s]\n", e.Response)

        case *runtime.StreamStoppedEvent:
            fmt.Println("\nStream stopped")

        case *runtime.ErrorEvent:
            return fmt.Errorf("error: %s", e.Error)
        }
    }

    return nil
}
```

## 다중 에이전트 팀

하위 에이전트에 위임하는 에이전트를 만듭니다.

```go
package main

import (
    "github.com/docker/docker-agent/pkg/agent"
    "github.com/docker/docker-agent/pkg/model/provider"
    "github.com/docker/docker-agent/pkg/team"
    "github.com/docker/docker-agent/pkg/tools/builtin/transfertask"
)

func createTeam(llm provider.Provider) *team.Team {
    // Create a child agent
    researcher := agent.New(
        "researcher",
        "You research topics thoroughly.",
        agent.WithModel(llm),
        agent.WithDescription("Research specialist"),
    )

    // Create root agent with sub-agents
    coordinator := agent.New(
        "root",
        "You coordinate research tasks.",
        agent.WithModel(llm),
        agent.WithDescription("Team coordinator"),
        agent.WithSubAgents(researcher),
        agent.WithToolSets(transfertask.New()),
    )

    return team.New(team.WithAgents(coordinator, researcher))
}
```

## 내장 도구

Docker Agent의 내장 도구를 사용합니다.

```go
import (
    "os"

    "github.com/docker/docker-agent/pkg/agent"
    "github.com/docker/docker-agent/pkg/config"
    "github.com/docker/docker-agent/pkg/model/provider"
    "github.com/docker/docker-agent/pkg/tools/builtin/filesystem"
    "github.com/docker/docker-agent/pkg/tools/builtin/shell"
    "github.com/docker/docker-agent/pkg/tools/builtin/think"
    "github.com/docker/docker-agent/pkg/tools/builtin/todo"
)

func createAgentWithBuiltinTools(llm provider.Provider) *agent.Agent {
    // Runtime config for tools that need it
    rtConfig := &config.RuntimeConfig{
        Config: config.Config{
            WorkingDir: "/path/to/workdir",
        },
    }

    return agent.New(
        "root",
        "You are a developer assistant.",
        agent.WithModel(llm),
        agent.WithToolSets(
            // Shell tool for running commands
            shell.New(os.Environ(), rtConfig),
            // Filesystem tools
            filesystem.New(rtConfig.Config.WorkingDir),
            // Think tool for reasoning
            think.New(),
            // Todo tool for task tracking
            todo.New(),
        ),
    )
}
```

## HTTP 미들웨어 / 전송 래퍼

`options.WithHTTPTransportWrapper`를 사용하면 Docker Agent가 빌드하는 모든 제공자 클라이언트의 전송 체인에 HTTP 미들웨어를 주입할 수 있습니다. 요청 추적, 사용자 지정 헤더 주입, 메트릭 수집 및 HTTP 레이어의 기타 공통 관심사에 유용합니다.

```go
import (
    "net/http"

    "github.com/docker/docker-agent/pkg/model/provider/options"
)

type headerTransport struct {
    base http.RoundTripper
}

func (t *headerTransport) RoundTrip(req *http.Request) (*http.Response, error) {
    req = req.Clone(req.Context())
    req.Header.Set("X-Request-Source", "my-app")
    return t.base.RoundTrip(req)
}

// Example: add a custom header to every outbound LLM request
wrapper := options.WithHTTPTransportWrapper(
    func(base http.RoundTripper) http.RoundTripper {
        return &headerTransport{base: base}
    },
)

client, err := openai.NewClient(ctx, &latest.ModelConfig{
    Provider: "openai",
    Model:    "gpt-4o",
}, env, wrapper)
```

래퍼는 이미 계측된 전송(OpenTelemetry, SSE 압축 해제, Desktop 프록시 지원)을 `base` 인수로 받으므로, 이를 래핑해도 모든 내장 동작이 유지됩니다.

**지원되는 제공자:** Anthropic, OpenAI, Gemini(GeminiAPI 백엔드), Bedrock. 직접 모드와 게이트웨이/프록시 모드에서 모두 작동합니다.

!!! warning "Warning"

    **Vertex AI 인증**

    Vertex AI의 Gemini는 `options.WithTokenSource`가 액세스 토큰을 제공할 때 전송 래퍼를 지원합니다. 명시적인 토큰 소스가 없으면 래퍼는 ADC가 관리하는 Vertex 클라이언트 대신 Gemini API 백엔드를 선택합니다. Model Garden에서 ADC를 우회하고 각 요청의 컨텍스트로 자격 증명을 해석하려면 `vertexai.NewClientWithTokenSource`(또는 `anthropic/vertex.NewClientWithTokenSource`)를 사용하세요.

**게이트웨이 모드**에서는 수명이 짧은 인증 토큰 때문에 게이트웨이 클라이언트가 호출마다 다시 빌드되므로 모든 LLM 요청에서 래퍼가 호출됩니다. **직접 모드**에서는 클라이언트를 생성할 때 한 번 호출됩니다. 속도 제한 응답(HTTP 429)은 런타임이 재시도할 수 없는 것으로 분류하여 모델 체인이 다음 폴백으로 건너뛰게 하므로, 요청별 결과를 추적하는 래퍼는 이를 재시도된 호출이 아니라 실패로 관찰합니다.

래퍼 함수에서 `nil`을 반환하는 것은 허용되지 않습니다. 이 경우 Docker Agent는 경고를 로그에 기록하고 원래 전송을 유지합니다.

## 요청 시점 토큰 인증

`options.WithTokenSource`를 사용하면 환경 변수에서 한 번만 읽는 대신 요청할 때마다 갱신되는 수명이 짧은 Bearer 토큰을 OpenAI 제공자 클라이언트에 제공할 수 있습니다.

```go
import (
    "context"

    "github.com/docker/docker-agent/pkg/model/provider/openai"
    "github.com/docker/docker-agent/pkg/model/provider/options"
)

tokenSource := options.TokenSource(func(ctx context.Context) (string, error) {
    // Resolve or refresh a bearer token, e.g. from an OAuth2 token source.
    return fetchAccessToken(ctx)
})

client, err := openai.NewClient(ctx, &latest.ModelConfig{
    Provider: "openai",
    Model:    "gpt-4o",
}, env, options.WithTokenSource(tokenSource))
```

OpenAI 클라이언트는 `token_key`로 폴백하기 전에 구성된 `TokenSource`가 있는지 확인하고, 이를 사용하여 HTTP 및 WebSocket 요청 모두에 `Authorization` 헤더를 설정합니다. 정적 API 키, ChatGPT, 게이트웨이 인증 경로는 영향을 받지 않습니다. `FromModelOptions`는 토큰 소스를 그대로 왕복 변환하므로 복제된 제공자 구성에도 토큰 소스가 유지됩니다. Vertex AI Model Garden의 기본 생성자는 `options.WithTokenSource`가 제공되지 않으면 ADC를 통해 GCP 액세스 토큰을 갱신합니다. 반면 `NewClientWithTokenSource` 생성자는 호스트가 관리하는 요청 시점 토큰 소스를 받으며, 이 경로에서는 호스트 자격 증명 파일과 인스턴스 메타데이터를 모두 조회하지 않습니다.

## 제공자 복제하기

보조 요청을 위해 제공자를 조정할 때는 오류를 검사하는 `provider.Clone` API를 사용하세요. 옵션은 순서대로 적용되며 나중의 재정의가 우선합니다.

```go
summaryModel, err := provider.Clone(ctx, model,
    options.WithStructuredOutput(nil),
    options.WithMaxTokens(4096),
    options.WithCompacting(),
)
if err != nil {
    return fmt.Errorf("creating summary model: %w", err)
}
```

`provider.Registry`를 통해 생성된 제공자는 재구성 함수, 환경, 라우팅 모델 참조를 유지합니다. 사용자 지정 구현은 테스트 더블을 포함하여 `contracts.Config.RebuildProvider`(또는 `SetProviderRebuilder`)를 제공해야 합니다. 재구성 지원이 없으면 `provider.ErrNoRebuilder`가 반환됩니다. 재구성 오류는 `*provider.CloneError`로 래핑되며 `errors.Is` / `errors.As`를 지원합니다.

복제본은 변경 가능한 모델 구성, 사용자 지정 제공자 정의, 구조화된 출력 스키마를 격리합니다. 전송 래퍼, 토큰 소스 콜백, models.dev 저장소는 공유 서비스로 유지됩니다. 공개 옵션 설정자는 참조 의미 체계를 유지하며, 격리는 복제할 때 일어납니다. 스칼라 유형과 정확한 숫자 값은 보존됩니다. `provider_opts`, 스키마, 사용자 지정 제공자의 값은 복사할 수 있는 스칼라, 맵, 슬라이스, 배열 또는 일반 구조체여야 합니다. 함수, 채널, unsafe 포인터, 순환 값, 참조를 담은 내보내지 않은 필드가 있는 구조체는 패닉을 일으키거나 변경 가능한 상태를 공유하는 대신 `provider.ErrUncopyableConfig`로 안전하게 실패합니다. 복사는 128단계와 방문 값 100,000개로 제한됩니다. 누적 복제본은 명시적인 구조화된 출력 제거, 게이트웨이 지우기, thinking 비활성화 재정의를 유지합니다. `Clone`에 제공한 0이 아닌 `WithMaxTokens` 상한은 기존 제공자 토큰 하한의 적용을 받으면서 직접, 일치한 경로, 폴백 제한을 재정의합니다. 누적 복제본은 상한이 생략되거나 0이면 이 상한을 유지하며, 한 번의 복제 호출 안에서도 0이 아닌 마지막 상한이 우선합니다. 일반적인 생성 시점의 `WithMaxTokens(0)` 재설정 의미 체계는 변경되지 않습니다. 이름 있는 라우팅 정의는 생성 시점에 캡처되어 각 자식에 복사되므로, 이후 입력 맵을 변경해도 복제본은 바뀌지 않습니다.

구성에 선언된 thinking 끄기(제공자 기본값을 포함한 `none` 또는 `0`)는 정규화 전에 옵션으로 보존됩니다. 재구성은 각 리프의 구성에도 이 옵션을 적용하므로 구성 기반 제공자와 옵션 기반 제공자의 동작이 일치합니다. 라우팅된 자식은 엄격한 끄기 재정의와 명시적인 복제 상한을 상속합니다. 일반적인 생성 시점의 라우터 제한은 여전히 각 자식의 토큰 기본값을 변경하지 않습니다.

`CloneWithOptions`는 공개 시그니처를 유지하지만 사용 중단되었습니다. 실패하면 스트림 생성 시 복제 오류를 반환하는 오류 전용 제공자를 반환합니다. 원래 제공자에서 추론을 수행하거나, 원래 제공자의 선택적 임베딩, 컨텍스트 검색, 압축 기능을 노출하는 일은 없습니다.

| 호출자 | 복제 실패 시 동작 |
| --- | --- |
| 세션 제목 | 구성된 다음 후보를 시도하며, 후보가 모두 소진되어도 채팅은 중단되지 않습니다. |
| MCP 샘플링(도구 유무와 관계없음) | 추론 전에 조치 가능한 복제 오류를 반환합니다. |
| LLM 압축 | 실패를 보고하고 세션 기록을 그대로 유지합니다. |
| 압축 윈도 결정 | 오류를 검사하는 리졸버는 0과 오류를 함께 반환하며, LLM 압축 경로가 이를 보고합니다. UI 게이지는 최선형(best-effort)으로 유지됩니다. |

훅이 제공하는 요약과 제공자 네이티브 압축은 복제 가능한 요약 모델이 없어도 계속 사용할 수 있습니다. Model Garden에서는 카탈로그 ID와 디스패치 ID가 분리되어 있습니다. `ModelConfig`는 기능 조회에 사용되고, `DispatchConfig` / `CloneSource()`는 재구성을 위해 원래 Google 구성을 보존합니다. ADC와 요청 컨텍스트 토큰 소스는 모두 네이티브 Vertex 전송, 프로젝트, 위치, 모델을 URL에 넣는 의미 체계를 유지합니다. Model Garden 토큰 소스의 우선순위는 명시적인 `NewClientWithTokenSource` 인수, 저장된 `options.WithTokenSource`, ADC 순입니다. 이 소스는 관련 없는 라우팅된 모델에 대한 프로세스 전체 옵션이 아니라, 의도한 Google 제공자에 대해서만 등록하세요.

이 API 변경으로 YAML 구성 표면이나 스키마 버전이 추가되지는 않습니다.

## 다양한 제공자 사용하기

```go
import (
    "github.com/docker/docker-agent/pkg/model/provider/anthropic"
    "github.com/docker/docker-agent/pkg/model/provider/gemini"
    "github.com/docker/docker-agent/pkg/model/provider/openai"
)

// OpenAI
openaiClient, _ := openai.NewClient(ctx, &latest.ModelConfig{
    Provider: "openai",
    Model:    "gpt-4o",
}, env)

// Anthropic
anthropicClient, _ := anthropic.NewClient(ctx, &latest.ModelConfig{
    Provider: "anthropic",
    Model:    "claude-sonnet-4-5",
}, env)

// Google Gemini
geminiClient, _ := gemini.NewClient(ctx, &latest.ModelConfig{
    Provider: "google",
    Model:    "gemini-3.5-flash",
}, env)
```

## 세션 옵션

```go
import "github.com/docker/docker-agent/pkg/session"

sess := session.New(
    // Set a title for the session
    session.WithTitle("Code Review Task"),

    // Add user message
    session.WithUserMessage("Review this code for bugs"),

    // Limit iterations
    session.WithMaxIterations(20),
)
```

## 오류 처리

```go
messages, err := rt.Run(ctx, sess)
if err != nil {
    if errors.Is(err, context.Canceled) {
        // User cancelled
        log.Println("Operation cancelled")
        return nil
    }
    if errors.Is(err, context.DeadlineExceeded) {
        // Timeout
        log.Println("Operation timed out")
        return nil
    }
    // Other error
    return fmt.Errorf("runtime error: %w", err)
}

// Check for errors in the event stream
for event := range rt.RunStream(ctx, sess) {
    if errEvent, ok := event.(*runtime.ErrorEvent); ok {
        return fmt.Errorf("stream error: %s", errEvent.Error)
    }
}
```

## 전체 예제

완전히 작동하는 예시는 [examples/golibrary](https://github.com/docker/docker-agent/tree/main/examples/golibrary) 디렉터리를 참고하세요.

- `simple/`: 도구가 없는 기본 에이전트
- `tool/`: 사용자 지정 도구 구현
- `stream/`: 스트리밍 이벤트 처리
- `multi/`: 하위 에이전트가 있는 다중 에이전트
- `builtintool/`: 내장 도구 사용
- `yamlstrict/`: 직접 선별한 제공자/도구 세트와 엄격 모드로 YAML(파일 또는 OCI) 불러오기
