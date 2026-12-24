<!-- 원문: https://docs.langchain.com/oss/python/releases/changelog | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 변경 이력

Python 패키지의 업데이트와 개선 사항 기록

!!! info

    **구독**: 변경 이력에는 [Slack](https://slack.com/help/articles/218688467-Add-RSS-feeds-to-Slack), [이메일](https://zapier.com/apps/email/integrations/rss/1441/send-new-rss-feed-entries-via-email), [Readybot](https://readybot.io/)이나 [RSS Feeds to Discord Bot](https://rss.app/en/bots/rssfeeds-discord-bot) 같은 Discord 봇, 기타 구독 도구와 통합할 수 있는 [RSS 피드](https://docs.langchain.com/oss/python/releases/changelog/rss.xml)가 있습니다.

### 2026년 12월 15일

## `langchain` v1.7.0

- **[스트리밍 전 PIIMiddleware 출력 가리기](../middleware/built-in.md#pii-detection)**: `apply_to_output=True`를 사용하면 `PIIMiddleware`가 모델 응답을 상태에 쓰거나 `stream()`으로 내보내기 전에 가립니다. 토큰은 더 이상 스트리밍되지 않으며 응답이 하나의 메시지로 도착합니다. 트레이스와 `astream_events` v1/v2에서는 여전히 원본 응답이 보입니다. 이전 버전은 모델 호출 후 에이전트 상태를 가렸지만 `stream()` 출력은 그대로 두었습니다.
- **[에이전트 v3 이벤트 스트리밍 훅 사용 중단](../migrate/event-streaming.md)**: `create_agent`의 `transformers` 매개변수와 `AgentMiddleware.transformers`는 사용 중단되었으며 2.0.0에서 제거됩니다. `internal_call_metadata()`와 `InternalCallTransformer`는 사용 중단되었으며 1.8.0에서 제거됩니다. 이 API들은 그 자체로 사용 중단된 `stream_events(version="v3")`에만 적용됩니다. 대신 `get_stream_writer()`로 사용자 지정 데이터를 쓰고 `stream_mode="custom"`으로 읽으세요.
- **미들웨어 트레이스 입력 성능**: 미들웨어 트레이스 정책이 입력을 생략하면(`omit_payload`) 에이전트가 스팬을 위해 그 입력을 준비하는 과정을 건너뛰므로, 미들웨어를 많이 사용하는 에이전트의 오버헤드가 줄어듭니다.

### 2026년 12월 10일

## `langchain` v1.6.0

- **[도구 검색(베타)](../middleware/built-in.md#tool-search)**: `ToolSearchMiddleware`를 사용하면 모든 도구 스키마를 처음부터 보내는 대신 에이전트가 필요할 때 도구를 발견할 수 있습니다. 클라이언트에서 키워드 검색이나 임베딩 검색을 사용하거나, 지원되는 Anthropic 및 OpenAI 모델에서 네이티브 검색을 사용하세요.
- **[선택적 모델 폴백](../middleware/built-in.md#model-fallback)**: `ModelFallbackMiddleware`의 `fallback_on`을 예외 타입이나 조건 함수로 설정합니다. 일치하지 않는 예외는 다른 모델을 시도하지 않고 전파됩니다.
- **[MCP 타임아웃과 복구](../mcp/tools.md#errors)**: `MCPAdapter`가 만든 클라이언트는 요청마다 5분 타임아웃을 사용합니다. 도구 호출 타임아웃과 끊어진 연결은 실행을 종료하지 않고 오류 `ToolMessage`로 모델에 전달됩니다.

### 2026년 12월 8일

## `langgraph` v1.3.0

- **Python 3.11 이상 필요**: `langgraph` 1.3은 `langchain-core` 1.8과 마찬가지로 Python 3.10 지원을 중단합니다. 이 패키지를 업그레이드하기 전에 Python을 업그레이드하세요. ([#9977](https://github.com/langchain-ai/langgraph/pull/9977))
- **ID가 없는 입력 메시지의 안정적인 ID**: `configurable["run_id"]`가 UUID이면, ID가 없는(또는 `""`인) 루트 그래프 입력 메시지는 그 실행 ID, 채널, 인덱스에서 파생된 결정적 `uuid5`를 받습니다. 서버는 체크포인트를 읽지 않고도 이러한 메시지를 찾을 수 있습니다. 설정의 트레이스 `run_id`는 사용되지 않습니다. UUID인 `configurable["run_id"]`가 없거나 파생된 ID가 이미 스레드에 있으면 ID는 계속 무작위입니다. ([#9991](https://github.com/langchain-ai/langgraph/pull/9991))

### 2026년 11월 11일

## `langchain` v1.5.0

LangChain 1.5는 결정 모델(decision model)과 결정 기반 미들웨어를 추가합니다. 이 항목에서는 LangChain 1.4.0 이후 코어 패키지와 통합 패키지 전반의 최근 개선 사항도 소개합니다.

- **Python 3.11 이상 필요**: `langchain` 1.5와 `langchain-core` 1.8은 Python 3.10 지원을 중단합니다. 이 패키지들을 업그레이드하기 전에 Python을 업그레이드하세요.
- **Decisions API**: `langchain_core.decisions`는 텍스트, 메시지, 구조화된 상태에 대한 타입이 지정된 확률적 답변을 위한 `BaseDecisionModel`을 도입합니다. 질문은 이진 판단(`Noul`), 범주형 선택(`Choice`), 순서형 점수(`Score`), 경계 상자(`Box`)를 지원합니다. ([langchain#41765](https://github.com/langchain-ai/langchain/pull/41765))
- **결정 기반 미들웨어(베타)**: `ModelRouterMiddleware`는 설정한 선택지와 지시에서 실행마다 모델을 선택합니다. `AutoModeMiddleware`는 설정된 도구 호출을 분류하고 위험하다고 판단한 것을 차단합니다. 이 미들웨어의 이전 버전은 `langchain-typesafe`에서 릴리스되었습니다. 이제는 `classifier=`를 통한 명시적인 결정 모델이 필요합니다. ([langchain#41766](https://github.com/langchain-ai/langchain/pull/41766))
- **TypeSafe 0.1**: `TypeSafeClassifier`는 Decisions API를 구현하고 이미지 입력과 `Box` 답변을 추가합니다. 실험적 미들웨어 임포트는 사용 중단되었으므로 `classifier=TypeSafeClassifier()`와 함께 `langchain.agents.middleware`를 사용하세요. 사용법과 마이그레이션에 대한 자세한 내용은 [TypeSafe 통합 안내서](https://docs.langchain.com/oss/python/integrations/providers/typesafe)를 참고하세요.
- **일관된 거부 처리**: OpenAI와 Anthropic의 거부는 표준 `refusal` 콘텐츠 블록을 사용합니다. [모델 거부 처리하기](../models.md#handle-a-model-refusal)를 참고하세요.
- **요약 개선**: `SummarizationMiddleware`는 `summarizer=`를 통해 별도의 모델이나 사용자 지정 콜러블을 받습니다.
- **대화 중 업데이트**: 지원되는 모델은 대화를 다시 시작하지 않고 [Anthropic 시스템 및 도구 업데이트](https://docs.langchain.com/oss/python/integrations/chat/anthropic#mid-conversation-system-messages), [OpenAI Responses 도구 추가](https://docs.langchain.com/oss/python/integrations/chat/openai#add-tools-mid-conversation), [OpenAI 추론 강도 변경](https://docs.langchain.com/oss/python/integrations/chat/openai#changing-reasoning-effort-mid-conversation)을 받습니다.

### 2026년 10월 22일

## `langchain-core` v1.7.0

[이벤트 스트리밍](https://docs.langchain.com/oss/python/langchain/event-streaming)에서 이제 도구 호출 인수가 `tool-call-delta` 이벤트로 스트리밍됩니다. 텍스트의 `text-delta`처럼 각 이벤트는 인수의 새로운 부분만 담습니다. 이전 버전은 그때까지의 모든 인수를 반복하는 `block-delta` 이벤트를 보냈습니다.

### 서버보다 클라이언트를 먼저 업그레이드하기

아래 버전보다 오래된 클라이언트는 `tool-call-delta`를 처리하지 못합니다. 예를 들어 이전 버전의 `@langchain/react`에서는 `useMessages` 뷰의 업데이트가 멈출 수 있습니다. [Agent Server](https://docs.langchain.com/langsmith/agent-server)는 이벤트를 변경 없이 전달하므로, 클라이언트가 어떤 이벤트를 받을지는 서버의 `langchain-core` 버전이 결정합니다.

1. 스트림을 읽는 모든 클라이언트를 업그레이드합니다.

    - JavaScript에서는 `@langchain/react`, `@langchain/vue`, `@langchain/svelte`, `@langchain/angular`를 1.2.6 이상으로 업그레이드합니다.
    - Python에서는 `langchain-core`를 1.6.13 이상으로 업그레이드합니다. `langgraph-sdk`가 스트림을 읽을 때 이를 사용합니다.

2. 서버의 `langchain-core`를 1.7.0 이상으로, `langchain`을 1.4.7 이상으로 함께 업그레이드합니다.

`langchain`과 `deepagents`는 모든 `langchain-core` 1.x를 받으므로, 둘 중 하나를 업그레이드하면 1.7.0이 설치될 수 있습니다. 모든 클라이언트를 업그레이드할 때까지 서버를 그대로 두려면 `langchain-core<1.7.0`으로 고정하세요.

### 호환되지 않는 변경

`langchain-core` 1.6.13부터 `message.tool_calls`를 순회하면 각 도구 호출 인수의 새로운 부분만 호출의 `id` 및 `name`과 함께 나옵니다. 이전 버전은 그때까지의 모든 인수를 내보냈습니다. 호출의 청크를 이어 붙이면 전체 인수가 되며, `message.tool_calls.get()`은 여전히 파싱된 도구 호출을 반환합니다.

### 2026년 10월 14일

## `langchain` v1.4.6

이제 `HumanInTheLoopMiddleware`가 도구 호출마다 한 번씩 일시 정지할 수 있습니다. `interrupt_mode="per_call"`을 설정하면 통제되는 각 호출이 자체 인터럽트를 발생시키며, 인터럽트 ID로 응답합니다. 여전히 일괄 모드가 기본값입니다.

```python
HumanInTheLoopMiddleware(interrupt_on={...}, interrupt_mode="per_call")
```

### 기능

- **타입이 지정된 답변**: 각 인터럽트에는 해당 호출이 허용하는 결정을 나열하는 `response_schema`가 있으므로, 클라이언트가 스키마에서 양식을 만들 수 있습니다. [응답 스키마 읽기](../human-in-the-loop.md#read-the-response-schema)를 참고하세요.
- **저장 전 확인**: LangGraph는 유효하지 않은 답변을 저장하기 전에 거부하므로, 답변을 수정해 같은 인터럽트에 다시 응답할 수 있습니다. [유효하지 않은 답변 수정하기](../human-in-the-loop.md#correct-an-invalid-answer)를 참고하세요.
- **호출된 도구를 벗어나지 않는 편집**: `edit`은 도구를 바꿀 수 없으며, 인수는 도구 자체의 스키마로 확인됩니다.

새 에이전트에는 호출별 모드를 사용하세요. LangChain은 다음 메이저 릴리스에서 이를 기본값으로 만들 계획입니다. [도구 호출마다 한 번씩 일시 정지하기](../human-in-the-loop.md#pause-once-per-tool-call)와 [휴먼 인 더 루프 개요](../concepts/human-in-the-loop.md)를 참고하세요.

### 2026년 9월 1일

## `langchain` v1.4.0

이제 MCP 지원이 [FastMCP](https://gofastmcp.com)를 기반으로 한 `langchain.mcp` 네임스페이스로 LangChain 안에 포함됩니다. 이는 독립형 `langchain-mcp-adapters` 패키지를 대체합니다. `mcp` 추가 구성 요소로 설치합니다.

=== "pip"

    ```bash
    pip install "langchain[mcp]"
    ```

=== "uv"

    ```bash
    uv add "langchain[mcp]"
    ```

!!! note

    `langchain.mcp` 네임스페이스는 베타입니다. 여기서 임포트하면 `LangChainBetaWarning`이 발생합니다.

### 기능

- **어댑터 하나로 모든 전송 방식 지원**: `MCPAdapter`는 대상에서 전송 방식을 추론합니다. 대상은 URL, stdio를 통한 로컬 스크립트, 인프로세스 서버, [여러 서버](../mcp/connections.md#multiple-servers)를 위한 `MCPConfig` 딕셔너리, 미리 만든 `fastmcp.Client`일 수 있습니다. `await adapter.list_tools()`는 `create_agent`에 바로 사용할 수 있는 LangChain 도구를 반환합니다. [MCP 개요](../mcp/index.md)를 참고하세요.
- **인터럽트 기반 입력 요청**: 서버가 호출 도중 입력을 요청하면 `MCPAdapter`가 질문을 LangGraph `interrupt()`로 노출하므로, 사람이 답하고 실행이 재개됩니다. [입력 요청](../mcp/tools.md#elicitation)을 참고하세요.
- **FastMCP를 통한 인증**: 베어러 토큰, 동적 클라이언트 등록이 있는 완전한 OAuth 2.1, 모든 `httpx.Auth`를 지원하며, 배포에서의 [사용자별 인증](../mcp/auth.md#per-user-authentication)도 포함됩니다. [인증](../mcp/auth.md)을 참고하세요.
- **더 풍부한 도구 메타데이터**: 각 도구는 메타데이터의 `mcp` 네임스페이스에 MCP 출처를 담으며, 여기에는 [파괴적인 도구를 승인으로 통제](../mcp/tools.md#human-in-the-loop)하는 데 쓰는 `destructive_hint` 같은 어노테이션이 포함됩니다. [도구 메타데이터](../mcp/tools.md#tool-metadata)를 참고하세요.

### 마이그레이션하기

`langchain-mcp-adapters`에서 옮겨 오나요? `MultiServerMCPClient`는 `MCPAdapter`로 대체되었고, 여러 기능이 변경되거나 제거되었습니다. [마이그레이션 안내서](../migrate/langchain-mcp-adapters.md)를 참고하세요.

### 2026년 7월 24일

## `deepagents` v0.7.0

기본적으로 더 가볍고 더 많이 설정할 수 있는 하네스입니다. 기본 에이전트 턴에서 입력 토큰이 **65%** 감소하며(5,395 → 1,895), [개편된 평가 모음](https://www.langchain.com/blog/how-we-benchmark-deep-agents)으로 검증한 결과 품질 저하는 없었습니다.

### 최적화

- **기본적으로 가벼운 프롬프트**: 작성된 기본 프롬프트가 빈 상태로 시작하고, 도구 스키마와 중복되던 도구 사용 설명이 정리되었습니다. 기본 에이전트의 도구 스키마만 따로 보면 전체 설명 토큰이 **43%** 감소합니다(4,005 → 2,302). 빈 기본 프롬프트와 선택적으로 켜는 할 일 목록까지 합치면 기본 에이전트 턴의 입력 토큰이 **65%** 감소합니다(5,395 → 1,895). 도구 동작은 바뀌지 않습니다. ([#4859](https://github.com/langchain-ai/deepagents/pull/4859), [#4979](https://github.com/langchain-ai/deepagents/pull/4979), [#5009](https://github.com/langchain-ai/deepagents/pull/5009))

### 기능

- **[기본 미들웨어 인스턴스 재정의하기](https://docs.langchain.com/oss/python/deepagents/customization#middleware)**: `.name`이 내장 미들웨어와 일치하는 `middleware=`(또는 서브에이전트 `middleware`) 인스턴스는 이제 중복 오류를 내는 대신 그 기본값을 제자리에서 대체합니다. 예를 들어 내장 기본값을 비활성화하지 않고 토큰 트리거나 요약 모델을 변경하려면 직접 만든 `SummarizationMiddleware(...)`를 전달하세요. ([#4251](https://github.com/langchain-ai/deepagents/pull/4251))
- **파일 시스템 도구**: 새로운 [`delete`](https://docs.langchain.com/oss/python/deepagents/tools#built-in-harness-tools) 도구는 파일을 제거하거나 디렉터리를 재귀적으로 제거합니다([#3659](https://github.com/langchain-ai/deepagents/pull/3659), [#3851](https://github.com/langchain-ai/deepagents/pull/3851)). `write_file`은 이제 오류를 내는 대신 기존 파일을 덮어씁니다([#4109](https://github.com/langchain-ai/deepagents/pull/4109)). `FilesystemMiddleware`는 선택한 내장 도구만 노출하는 [도구 허용 목록](https://docs.langchain.com/oss/python/deepagents/overview#virtual-filesystem-access)을 받습니다([#4325](https://github.com/langchain-ai/deepagents/pull/4325), [#4698](https://github.com/langchain-ai/deepagents/pull/4698)). 읽기와 검색은 오픈 모델에 맞게 조정되었습니다. 페이지로 나뉜 `read_file`은 전체 줄 수와 남은 줄 수, 다음 `offset`을 보고하고([#4540](https://github.com/langchain-ai/deepagents/pull/4540)), `grep`/`glob`은 큰 트리에서 멈추는 대신 `truncated` 플래그와 함께 부분 결과를 반환하며([#4063](https://github.com/langchain-ai/deepagents/pull/4063)), `grep`에는 스트리밍 출력과 선택적 컨텍스트 줄이 있는 1,000개 일치 상한이 생겼습니다([#4570](https://github.com/langchain-ai/deepagents/pull/4570), [#4706](https://github.com/langchain-ai/deepagents/pull/4706)).
- **프롬프트 캐싱 지원 확대**: `deepagents[aws]` 추가 구성 요소를 통한 Bedrock 프롬프트 캐싱([#4108](https://github.com/langchain-ai/deepagents/issues/4108))과 자동 Fireworks 프롬프트 캐시 세션 어피니티([#4598](https://github.com/langchain-ai/deepagents/pull/4598)).
- **NVIDIA 지원**: 내장 Nemotron 3 Ultra 하네스 프로필과 NIM 앱 출처 표시. ([#4192](https://github.com/langchain-ai/deepagents/pull/4192), [#4455](https://github.com/langchain-ai/deepagents/pull/4455))

### 호환되지 않는 변경

- **계획용 할 일 목록은 선택 사항**: `create_deep_agent`는 더 이상 기본으로 `TodoListMiddleware`를 포함하지 않으므로, `middleware=[TodoListMiddleware()]`로 복원하지 않으면 `write_todos` 도구, `todos` 상태 채널, 할 일 계획 프롬프트가 없습니다. (OpenAI Codex 하네스 프로필은 여전히 자동으로 포함합니다.) ([#4929](https://github.com/langchain-ai/deepagents/pull/4929))
- **백엔드 호환성 심(shim) 제거**: 팩토리 대신 구체적인 `BackendProtocol` 인스턴스를 전달하고, 명시적인 `namespace`로 `StoreBackend`를 설정하고, 현재의 `ls` / `glob` / `grep` / `ReadResult` API를 사용하세요. 제거된 심벌에는 `BackendFactory`, `BACKEND_TYPES`, `FileFormat`, `Unset`이 있습니다. 새 파일은 문자열 `FileData.content`를 저장합니다. 이전의 `list[str]` 콘텐츠는 계속 읽을 수 있으며 다음에 쓸 때 변환됩니다. ([#4541](https://github.com/langchain-ai/deepagents/pull/4541))
- **출력 형식 변경**: 빈 `ls` / `glob` 출력은 이제 `[]` 대신 `No files found`이며, `read_file`은 더 이상 고정 너비의 `cat -n` 방식 여백을 렌더링하지 않습니다. 원본 도구 출력을 파싱하는 코드를 모두 업데이트하세요. ([#4561](https://github.com/langchain-ai/deepagents/pull/4561))

이러한 호환되지 않는 변경에 맞춰 코드베이스를 마이그레이션하려면 다음 프롬프트를 AI 코딩 어시스턴트에 복사하세요.

??? note "deepagents 코드베이스를 v0.6.x에서 v0.7로 마이그레이션합니다."

    다음의 호환되지 않는 변경에 대응하도록 이 코드베이스를 `deepagents` v0.6.x에서 v0.7로 마이그레이션해.

    1. `create_deep_agent`는 더 이상 기본으로 `TodoListMiddleware`를 포함하지 않는다. 이 코드베이스가 `write_todos` 도구, `todos` 상태 채널, 할 일 계획 프롬프트에 의존한다면, `deepagents`가 아니라 `langchain.agents.middleware`에서 `TodoListMiddleware`를 임포트해 `create_deep_agent`에 전달하여 복원해.

        ```python
        from langchain.agents.middleware import TodoListMiddleware
        from deepagents import create_deep_agent

        agent = create_deep_agent(middleware=[TodoListMiddleware()])
        ```

    2. 백엔드 호환성 심이 제거되었다. `BackendFactory`, `BACKEND_TYPES`, `FileFormat`, `Unset`은 더 이상 존재하지 않는다. 모든 백엔드 팩토리를 구체적인 `BackendProtocol` 인스턴스로 바꾸고, 모든 `StoreBackend` 설정에 명시적인 `namespace`를 추가해.

        ```python hl_lines="5 8"
        from deepagents import create_deep_agent
        from deepagents.backends import StoreBackend

        # Before (v0.6.x): factory callable, and StoreBackend with no explicit namespace
        agent = create_deep_agent(backend=lambda rt: StoreBackend())

        # After (v0.7): concrete backend instance with an explicit namespace
        agent = create_deep_agent(backend=StoreBackend(namespace=lambda rt: (rt.server_info.user.identity,)))
        ```

        현재의 `ls`, `glob`, `grep`, `ReadResult` API를 사용하도록 호출도 업데이트해.

    3. 도구 출력 형식이 변경되었다. 빈 `ls` / `glob` 출력은 이제 `[]` 대신 문자열 `No files found`이고, `read_file`은 더 이상 고정 너비의 `cat -n` 방식 줄 번호 여백을 렌더링하지 않는다. 이러한 도구 출력을 파싱하는 모든 코드를 업데이트해.

    코드베이스에서 제거된 심벌을 사용하는 곳과 이전 출력 형식에 의존하는 파싱 로직을 검색해 필요한 변경을 적용하고, 수동 검토가 필요한 것은 모두 표시해.

### 2026년 5월 12일

## `deepagents` v0.6.0

- **[`CodeInterpreterMiddleware`](https://docs.langchain.com/oss/python/deepagents/interpreters)**: (실험적) 이제 `deepagents`는 범위가 제한된 QuickJS 런타임을 통한 코드 실행과 프로그래밍 방식의 도구 호출을 지원합니다.
- `stream_events` / `astream_events`에서 `version="v3"`를 지원합니다. 자세한 내용은 [이벤트 스트리밍](https://docs.langchain.com/oss/python/deepagents/event-streaming) 안내서를 참고하세요.
- **[`DeltaChannel`](https://docs.langchain.com/oss/python/langgraph/pregel#deltachannel)(베타)**([블로그](https://www.langchain.com/blog/delta-channels-evolving-agent-runtime)): 이제 Deep Agents는 메시지 이력과 에이전트 파일에 `DeltaChannel`을 사용합니다. 누적된 전체 값을 모든 체크포인트에 다시 직렬화하는 대신 각 단계에서 쓴 증분 델타만 저장하므로, 스레드가 길어져도 체크포인트 크기가 작게 유지됩니다.

!!! warning

    **스레드가 저장된 뒤에는 v0.6.0에서 롤백하는 것이 지원되지 않습니다.** Deep Agents v0.6.0은 저장되는 메시지 이력과 에이전트 파일을 `DeltaChannel`로 변경하며, 이는 이전 버전이 읽을 수 없는 새 형식으로 체크포인트를 씁니다. 이전 Deep Agents 버전으로 다운그레이드하면 이러한 채널이 다시 비델타 채널로 전환되어, 기존 델타 체크포인트를 읽을 수 없게 되고 상태가 불완전하거나 잘못 재구성됩니다. 롤백해야 하면 다운그레이드하기 전에 [delta-channel-dump 복구 스크립트](https://github.com/langchain-ai/langgraph/tree/main/examples/delta-channel-dump)를 사용해 영향을 받는 스레드를 마이그레이션하거나 폐기하세요. 더 일반적으로는 저장된 채널을 델타 표현과 비델타 표현 사이에서 전환하지 마세요. [버전 호환성과 채널 변경](https://docs.langchain.com/oss/python/langgraph/pregel#version-compatibility-and-rollbacks)을 참고하세요.

- **[하네스 프로필](https://docs.langchain.com/oss/python/deepagents/profiles)**: 모델이 선택될 때 `create_deep_agent`가 자동으로 적용하는 제공자별 또는 모델별 설정 묶음(`HarnessProfile`)을 등록합니다. 호출 위치를 수정하지 않고 시스템 프롬프트 조정, 도구 재정의, 미들웨어 변경, 서브에이전트 기본값을 적용할 수 있습니다.
- **[`ContextHubBackend`](https://docs.langchain.com/oss/python/deepagents/backends#contexthubbackend)**([블로그](https://www.langchain.com/blog/introducing-context-hub)): LangSmith Hub를 기반으로 하는 새 파일 시스템 백엔드입니다. 스킬, 메모리, 기타 저장된 컨텍스트 같은 에이전트 파일이 Hub 커밋으로 저장되므로, 별도의 LangGraph 스토어를 프로비저닝하지 않고도 모든 쓰기에 대한 버전 이력과 LangSmith 네이티브 지속성을 얻습니다.

### 2026년 5월 12일

## `langchain` v1.3.0

이 릴리스는 `langchain` 에이전트의 `stream_events` / `astream_events`에 `version="v3"` 지원을 추가합니다. 자세한 내용은 [이벤트 스트리밍](https://docs.langchain.com/oss/python/langchain/event-streaming) 안내서를 참고하세요.

### 2026년 5월 12일

## `langgraph` v1.2.0

이 릴리스는 노드 실행에 대한 더 세밀한 제어(타임아웃, 오류 복구, 정상 종료), 오래 실행되는 스레드의 체크포인트 오버헤드를 줄이는 새 채널 타입, 타입이 지정된 채널별 프로젝션을 갖춘 콘텐츠 블록 중심의 새 스트리밍 API(v3)를 추가합니다.

- **[`DeltaChannel`](https://docs.langchain.com/oss/python/langgraph/pregel#deltachannel)(베타)**: 누적된 전체 값을 다시 직렬화하는 대신 각 단계의 증분 델타만 저장하는 새 채널 타입입니다. 오래 실행되는 스레드의 메시지 리스트처럼 시간이 지나면서 커지는 채널에 가장 유용합니다. K단계마다 전체 스냅샷을 써서 읽기 지연 시간을 제한하려면 `snapshot_frequency=K`를 사용하세요.

- **[노드별 타임아웃](https://docs.langchain.com/oss/python/langgraph/fault-tolerance#timeouts)**: [`add_node`](https://reference.langchain.com/python/langgraph/graph/state/StateGraph/add_node)에 `timeout=`을 전달해 한 번의 시도가 실행될 수 있는 시간을 제한합니다. 절대적인 실제 경과 시간 한도(`run_timeout`), 진행이 있으면 초기화되는 유휴 한도(`idle_timeout`), 또는 [`TimeoutPolicy`](https://reference.langchain.com/python/langgraph/types/TimeoutPolicy)를 통해 둘 다 설정하세요. 한도에 도달하면 LangGraph는 [`NodeTimeoutError`](https://reference.langchain.com/python/langgraph/errors/NodeTimeoutError)를 발생시키고, 그 시도의 쓰기를 지우고, 재시도 정책에 넘깁니다. 비동기 노드에만 해당합니다.

- **[노드 수준 오류 처리기](https://docs.langchain.com/oss/python/langgraph/fault-tolerance#error-handling)**: [`add_node`](https://reference.langchain.com/python/langgraph/graph/state/StateGraph/add_node)에 `error_handler=`를 전달해 재시도를 모두 소진한 뒤 복구 함수를 실행합니다. 처리기는 타입이 지정된 [`NodeError`](https://reference.langchain.com/python/langgraph/errors/NodeError)를 받으며, 상태를 업데이트하고 다른 노드로 라우팅하는 [`Command`](https://reference.langchain.com/python/langgraph/types/Command)를 반환할 수 있어 사가/보상 패턴에 유용합니다.

- **[정상 종료](https://docs.langchain.com/oss/python/langgraph/fault-tolerance#graceful-shutdown)**: 현재 슈퍼스텝이 완료된 뒤 진행 중인 실행을 협조적으로 중지하고 재개할 수 있는 체크포인트를 저장합니다. [`RunControl`](https://reference.langchain.com/python/langgraph/runtime/RunControl)을 만들고 아무 스레드에서나 `request_drain()`을 호출하세요. 실행은 `GraphDrained`를 발생시키며 나중에 같은 설정으로 재개할 수 있습니다.

- **새 이벤트 스트리밍 API(베타)**: `stream_events()` / `astream_events()`에 `version="v3"`를 전달하면 타입이 지정된 채널별 프로젝션(`run.values`, `run.messages`, `run.lifecycle`, `run.subgraphs`)과, 업데이트, 사용자 지정 이벤트, 체크포인트, 태스크, 디버그를 위해 선택적으로 켜는 트랜스포머를 갖춘 콘텐츠 블록 중심 프로토콜을 사용할 수 있습니다. `run.messages`는 LLM 호출마다 텍스트, 추론, 도구 호출, 사용량에 대한 타입이 지정된 하위 프로젝션이 있는 `ChatModelStream`을 하나씩 내보냅니다. `version="v1"`과 `version="v2"`는 바뀌지 않습니다.

타임아웃과 오류 처리기는 Python 전용입니다. 재시도 정책은 Python과 TypeScript 모두에서 계속 작동합니다.

### 2026년 4월 7일

## `deepagents` v0.5.0

- **[비동기 서브에이전트](https://docs.langchain.com/oss/python/deepagents/async-subagents)**: Deep Agents가 비차단 백그라운드 작업을 시작할 수 있으므로, 서브에이전트가 동시에 작업하는 동안 사용자는 에이전트와 계속 상호작용할 수 있습니다. 서브에이전트에는 [LangSmith Deployment](https://docs.langchain.com/langsmith/deploy-overview)가 필요합니다.

- **멀티모달 지원**: 이제 `read_file` 도구가 이미지 외에 PDF, 오디오, 비디오 파일도 지원합니다.

- **백엔드 변경**: Deep Agents [백엔드 프로토콜](https://github.com/langchain-ai/deepagents/blob/main/libs/deepagents/deepagents/backends/protocol.py)에 하위 호환되는 변경을 했습니다.

    - 바이너리 파일을 지원하도록 [State 및 Store 백엔드](https://docs.langchain.com/oss/python/deepagents/backends)에 저장되는 파일 형식을 업데이트했습니다.
    - 백엔드에서 도구로의 오류 전파를 개선했습니다.
    - 이제 `StateBackend()`와 `StoreBackend()`를 직접 인스턴스화할 수 있습니다. 팩토리로 지정하는 방식(예: `backend=(lambda rt: StateBackend(rt))`)은 사용 중단되었습니다.

- **Anthropic 프롬프트 캐싱 개선**: Anthropic 모델의 프롬프트 캐싱 성능을 높이기 위해 몇 가지를 개선했습니다.

### 2026년 3월 10일

## `langgraph` v1.1.0

- **타입 안전 스트리밍(`version="v2"`)**: `stream()` / `astream()`에 `version="v2"`를 전달하면 모든 청크에 `type`, `ns`, `data` 키가 있는 통합된 `StreamPart` 출력을 얻습니다. 각 모드에는 자체 `TypedDict`가 있으며 모두 `langgraph.types`에서 임포트할 수 있습니다. [스트리밍 문서](https://docs.langchain.com/oss/python/langgraph/streaming#stream-output-format-v2)를 참고하세요.

- **타입 안전 invoke(`version="v2"`)**: `invoke()` / `ainvoke()`에 `version="v2"`를 전달하면 `.value`와 `.interrupts` 어트리뷰트가 있는 `GraphOutput` 객체를 얻습니다. [invoke 문서](https://docs.langchain.com/oss/python/langgraph/streaming#v2-invoke-format)를 참고하세요.

- **Pydantic 및 데이터클래스 강제 변환**: `version="v2"`를 사용하면 `invoke()`와 `values` 모드 스트림 출력이 선언한 Pydantic 모델이나 데이터클래스 타입으로 자동 변환됩니다.

- **인터럽트 및 서브그래프가 있는 시간 여행 수정**: 재생할 때 오래된 `RESUME` 값을 더 이상 재사용하지 않으며, 서브그래프가 상위 그래프의 과거 상태에 맞는 체크포인트를 올바르게 복원합니다.

- **완전한 하위 호환**: `version="v2"`는 선택 사항입니다. `GraphOutput`은 점진적으로 마이그레이션할 수 있도록 사용 중단된 딕셔너리 방식 접근을 지원합니다.

### 2026년 2월 10일

## `deepagents` v0.4.0

* 플러그인 방식의 샌드박스를 위한 새 통합 패키지: [`langchain-modal`](https://pypi.org/project/langchain-modal/), [`langchain-daytona`](https://pypi.org/project/langchain-daytona/), [`langchain-runloop`](https://pypi.org/project/langchain-runloop/). [샌드박스 안내서](https://docs.langchain.com/oss/python/deepagents/sandboxes)와 예제 [데이터 분석 튜토리얼](https://docs.langchain.com/oss/python/deepagents/data-analysis)을 참고하세요.
* [대화 이력 요약](https://docs.langchain.com/oss/python/deepagents/context-engineering#summarization) 변경 사항은 다음과 같습니다.

    * 이제 요약은 `wrap_model_call` 이벤트를 통해 모델 노드에서 일어납니다. 이에 따라 그래프 상태에 전체 메시지 이력을 유지합니다.
    * 토큰 계산이 더 정확해졌습니다.
    * 이제 채팅 모델이 [`ContextOverflowError`](https://reference.langchain.com/python/langchain-core/exceptions/ContextOverflowError)(`langchain-core`에 정의됨)를 발생시키면 요약이 자동으로 실행됩니다. 현재 `langchain-anthropic`과 `langchain-openai`가 이를 지원합니다.

* 이제 `"openai:"` 접두사가 붙은 모델 문자열에는 기본적으로 Responses API를 사용합니다.

    ??? note "Responses API에서 데이터 보존 비활성화하기"

        ```python
        from langchain.chat_models import init_chat_model

        agent = create_deep_agent(
            model=init_chat_model(
                "openai:...",
                use_responses_api=True,
                store=False,
                include=["reasoning.encrypted_content"],
            )
        )
        ```

### 2025년 12월 15일

## `langchain` v1.2.0

* [`create_agent`](../agents.md): [도구](../tools.md)의 새 [`extras`](https://reference.langchain.com/python/langchain/tools) 어트리뷰트를 통해 제공자별 도구 매개변수와 정의를 더 간단하게 지원합니다. 예는 다음과 같습니다.

    * Anthropic의 [프로그래밍 방식 도구 호출](https://docs.langchain.com/oss/python/integrations/chat/anthropic#programmatic-tool-calling)과 [도구 검색](https://docs.langchain.com/oss/python/integrations/chat/anthropic#tool-search) 같은 제공자별 설정.
    * [Anthropic](https://docs.langchain.com/oss/python/integrations/chat/anthropic#built-in-tools), [OpenAI](https://docs.langchain.com/oss/python/integrations/chat/openai#responses-api) 및 기타 제공자가 지원하는, 클라이언트 측에서 실행되는 내장 도구.

* 에이전트 `response_format`에서 엄격한 스키마 준수 지원([`ProviderStrategy`](../structured-output.md#provider-strategy) 문서 참고).

### 2025년 12월 8일

## `langchain-google-genai` v4.0.0

Gemini API와 Gemini Enterprise Agent Platform에 같은 인터페이스로 접근할 수 있게 하는 Google의 통합된 Generative AI SDK를 사용하도록 Google GenAI 통합을 다시 작성했습니다. 여기에는 최소한의 호환되지 않는 변경과 `langchain-google-vertexai`의 사용 중단된 패키지가 포함됩니다.

자세한 내용은 전체 [릴리스 노트와 마이그레이션 안내서](https://github.com/langchain-ai/langchain-google/discussions/1422)를 참고하세요.

### 2025년 11월 25일

## `langchain` v1.1.0

* [모델 프로필](../models.md#model-profiles): 이제 채팅 모델이 지원하는 기능과 역량을 `.profile` 어트리뷰트로 노출합니다. 이 데이터는 모델 역량 데이터를 제공하는 오픈 소스 프로젝트인 [models.dev](https://models.dev)에서 가져옵니다.
* [요약 미들웨어](../middleware/built-in.md#summarization): 컨텍스트를 인식하는 요약을 위해 모델 프로필을 사용한 유연한 트리거 지점을 지원하도록 업데이트했습니다.
* [구조화된 출력](../structured-output.md): 이제 `ProviderStrategy` 지원(네이티브 구조화된 출력)을 모델 프로필에서 추론할 수 있습니다.
* [`create_agent`용 `SystemMessage`](../middleware/custom.md#dynamic-prompt): `create_agent`의 `system_prompt` 매개변수에 `SystemMessage` 인스턴스를 직접 전달할 수 있어, 캐시 제어와 구조화된 콘텐츠 블록 같은 고급 기능을 사용할 수 있습니다.
* [모델 재시도 미들웨어](../middleware/built-in.md#model-retry): 설정할 수 있는 지수 백오프로 실패한 모델 호출을 자동으로 재시도하는 새 미들웨어입니다.
* [콘텐츠 조정 미들웨어](https://docs.langchain.com/oss/python/integrations/middleware/openai#content-moderation): 에이전트 상호작용에서 안전하지 않은 콘텐츠를 감지하고 처리하는 OpenAI 콘텐츠 조정 미들웨어입니다. 사용자 입력, 모델 출력, 도구 결과 확인을 지원합니다.

### 2025년 10월 20일

## v1.0.0

### `langchain`

* [릴리스 노트](langchain-v1.md)
* [마이그레이션 안내서](../migrate/langchain-v1.md)

### `langgraph`

* [릴리스 노트](https://docs.langchain.com/oss/python/releases/langgraph-v1)
* [마이그레이션 안내서](https://docs.langchain.com/oss/python/migrate/langgraph-v1)

!!! info

    문제가 있거나 의견이 있으면 개선할 수 있도록 [이슈를 열어](https://github.com/langchain-ai/docs/issues/new?template=01-langchain.yml) 주세요. v0.x 문서를 보려면 [보관된 콘텐츠](https://github.com/langchain-ai/langchain/tree/v0.3/docs/docs)와 [API 레퍼런스](https://reference.langchain.com/v0.3/python/)로 이동하세요.
