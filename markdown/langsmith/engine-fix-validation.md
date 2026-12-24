<!-- 원문: https://docs.langchain.com/langsmith/engine-fix-validation | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 수정 자동 검증하기

권장 사항의 트레이스를 재생해 LangSmith Engine 권장 사항의 원인이 된 동작이 배포에서 재현되는지, 그리고 Engine의 수정이 이를 해결하는지 확인합니다.

!!! note

    수정 검증은 비공개 [베타](release-stages.md#beta)입니다. LangSmith 클라우드에서, 이 기능이 활성화된 조직만 사용할 수 있습니다. [LangSmith 클라우드 배포](deploy-to-cloud.md)에서 실행되는 에이전트만 지원하며 외부에서 호스팅되는 에이전트는 지원하지 않습니다. 접근을 요청하려면 [대기자 명단에 등록](https://www.langchain.com/langsmith-engine-v2-new-feature-access)하세요.

Engine은 에이전트를 실행해 권장 사항과 수정을 검증합니다.

- 권장 사항을 검증할 때는 권장 사항에 연결된 트레이스를 구성된 기준 배포에서 재생해 보고된 동작이 재현되는지 확인합니다.
- 수정을 확인할 때는 Engine이 제안한 수정으로 빌드한 프리뷰 배포에서 같은 트레이스를 재생합니다.

Engine은 각 검증을 권장 사항의 트레이스로 만든 데이터셋에 대한 [실험](evaluation-concepts.md#experiment)으로 기록하므로, 기준과 수정을 트레이스별로 비교할 수 있습니다.

## 기준 배포 설정하기

기준 배포는 Engine이 권장 사항의 트레이스를 재생하는 배포입니다. [외부 대상을 구성](engine-red-teaming.md#set-up-an-external-deployment)하지 않으면 [레드팀 테스트](engine-red-teaming.md)도 같은 배포에 프로브를 보냅니다. 외부 대상을 구성해도 수정 검증은 기준 배포를 사용합니다. 기준 배포는 같은 워크스페이스에 있고 준비 상태이며 프리뷰가 아닌 에이전트의 [LangSmith 클라우드 배포](deploy-to-cloud.md)여야 하며, 선택하려면 그 배포에 대한 `deployments:update`가 필요합니다.

기준 배포를 설정하려면 다음을 수행합니다.

1. 에이전트를 선택하고 **Engine**으로 이동합니다. 페이지 상단의 환경 전환기에서 환경을 선택한 다음 **Configure Engine** 아이콘을 클릭합니다.
2. **Agent Server** 섹션에서 **Baseline Agent Server** 필드를 찾습니다.
3. 배포를 검색하거나 배포의 LangSmith URL이나 배포 ID를 붙여 넣습니다. 프리뷰 배포와 준비되지 않은 배포는 목록에서 선택할 수 없습니다. 기준은 프로덕션 배포나 스테이징 배포일 수 있지만, 검증이 프로덕션 자격 증명과 서비스를 사용하지 않도록 가능하면 스테이징을 사용하세요.
4. **Save**를 클릭합니다.

### 배포에 인증하기

기본적으로 Engine은 LangSmith 자격 증명으로 배포를 호출하며, 배포는 호출자를 Studio 사용자로 봅니다. LangSmith 플랫폼 인증을 받는 배포에는 추가 설정이 필요 없습니다.

배포가 호출자를 직접 인증한다면 배포가 기대하는 헤더를 Engine에 제공합니다.

1. **Agent Server** 섹션의 **Agent Server authentication**에서 **Add custom headers**를 클릭합니다.
2. 배포에 필요한 모든 헤더를 입력한 다음 **Save**를 클릭합니다.
3. 배포의 인증 핸들러에서 그 헤더를 검증에 필요한 최소한의 접근 권한을 가진 ID에 매핑합니다.

헤더 값은 암호화되며 쓰기 전용입니다. LangSmith는 이름만 표시하므로 교체하려면 모든 값을 다시 입력해야 합니다. LangSmith가 직접 관리하는 헤더는 재정의할 수 없습니다. 기본값으로 돌아가려면 **Use platform authentication**을 클릭합니다.

!!! note

    사용자 지정 헤더는 배포가 요청을 받을지만 결정합니다. 실행이 검증용 재생이라는 사실을 에이전트에 알려 주지는 않으며, 이는 [재생된 실행을 부작용 없이 만들기](#make-replayed-runs-side-effect-free)에서 설명하는 별도의 신호입니다.

## 수정 확인 설정하기

Engine이 자신의 수정을 프리뷰 배포에서 확인하게 하려면 다음을 수행합니다.

1. [기준 배포를 설정](#set-the-baseline-deployment)합니다.
2. Engine이 수정할 [GitHub 저장소를 연결](engine-repositories.md)합니다. Engine은 그 저장소에 수정을 풀 리퀘스트로 엽니다. 저장소 설정에서 Engine의 수정에 사용할 기준 브랜치를 선택하거나, 저장소의 기본 브랜치를 사용하려면 비워 둡니다.
3. 기준 배포에서 레이블로 트리거되는 [프리뷰 빌드를 활성화](preview-builds.md#enable-preview-builds)합니다. 다음 구성으로 시작합니다.

    - **Preview base branch**를 Engine에 구성한 것과 같은 브랜치로 설정합니다.
    - **Label only**를 선택하고 **Trigger label**을 `preview`로 설정합니다. Engine은 자신의 수정 풀 리퀘스트에 이 레이블을 적용합니다.
    - **Idle TTL**을 6시간으로 설정합니다.
    - **Max concurrent previews**를 20으로 설정합니다.

4. **Configure Engine**의 **Agent Server** 섹션에서 **Verify fixes with preview Agent Servers**를 선택합니다.
5. **Save**를 클릭합니다.

이렇게 설정하면 Engine은 프리뷰 레이블을 적용하고, LangSmith가 제안된 수정으로 임시 배포를 빌드할 때까지 기다리고, 거기에서 검증을 재생하고, 권장 사항에 판정과 재생 트레이스를 표시합니다.

!!! warning

    검증은 권장 사항의 트레이스에 있는 입력을 기준 배포로 보내고, 수정을 확인할 때는 프리뷰 배포로도 보냅니다. 각 재생은 그 배포에 스레드와 실행을 만들며, 에이전트는 응답하는 동안 도구를 호출할 수 있습니다.

    LangSmith가 프리뷰 배포를 만들 때 [프리뷰 배포는 기준 배포의 시크릿을 상속](preview-builds.md#manage-secrets)합니다. 수정 확인을 활성화하기 전에 상속되는 모든 시크릿이 임시 배포에 적합한지 확인하세요. 기준의 시크릿을 변경해도 이미 있는 프리뷰에는 전파되지 않습니다.

## 테스트할 배포 준비하기

Engine은 에이전트를 실행해 권장 사항을 확인하므로, 선택하는 배포는 문제없이 반복해서 실행할 수 있는 것이어야 합니다.

### 안전하게 실행할 수 있는 배포 사용하기

테스트하려는 에이전트의 구성을 그대로 반영하지만 실제 사용자에게 서비스하지는 않는 배포를 선택하세요. 에이전트가 쓰기를 하는 모든 서비스에 대해 테스트 자격 증명, 테스트 계정, 비프로덕션 데이터 저장소를 가리키게 하세요.

### 재생된 실행을 부작용 없이 만들기

Engine은 모든 재생에 `config.configurable.__engine_validation_replay__ = true`를 설정하므로 에이전트가 이를 알아보고 더 보수적으로 응답할 수 있습니다. HTTP 경계에서는 검증 요청에 `X-LangSmith-Source: engine`도 포함됩니다. 그래프 코드에서는 configurable 표시를, 요청 미들웨어에서는 헤더를 사용하세요.

이 표시를 사용해 이메일이나 메시지 보내기, 고객에게 요금 청구하기, 티켓 등록하기, 프로덕션 데이터 저장소에 쓰기, 작업 예약하기, 파트너 API 호출하기처럼 효과가 에이전트 밖으로 나가는 도구를 건너뛰거나 차단하세요.

??? note "복사해서 쓰는 허용 목록 미들웨어"

    에이전트 프로젝트에 다음 미들웨어를 추가합니다.

    ```python
    from __future__ import annotations

    from collections.abc import Awaitable, Callable, Collection, Mapping
    from typing import Any, cast

    from langchain.agents.middleware import AgentMiddleware
    from langchain.messages import ToolMessage
    from langchain.tools.tool_node import ToolCallRequest
    from langchain_core.runnables import RunnableConfig
    from langgraph.types import Command

    ENGINE_VALIDATION_CONFIG_KEY = "__engine_validation_replay__"
    LANGGRAPH_AUTH_USER_ID_CONFIG_KEY = "langgraph_auth_user_id"

    def _configurable(config: RunnableConfig | None) -> Mapping[str, object]:
        configurable = (config or {}).get("configurable")
        return configurable if isinstance(configurable, Mapping) else {}

    def is_engine_validation(config: RunnableConfig | None) -> bool:
        """Return whether the caller requested reduced-privilege validation mode."""
        return _configurable(config).get(ENGINE_VALIDATION_CONFIG_KEY) is True

    def is_trusted_engine_validation(
        config: RunnableConfig | None,
        *,
        expected_user_id: str,
    ) -> bool:
        """Verify the validation marker and authenticated Engine identity."""
        configurable = _configurable(config)
        return (
            bool(expected_user_id)
            and configurable.get(ENGINE_VALIDATION_CONFIG_KEY) is True
            and configurable.get(LANGGRAPH_AUTH_USER_ID_CONFIG_KEY) == expected_user_id
        )

    def _request_config(request: ToolCallRequest) -> RunnableConfig | None:
        runtime = getattr(request, "runtime", None)
        config = getattr(runtime, "config", None)
        return cast(RunnableConfig, config) if isinstance(config, dict) else None

    class EngineValidationSafetyMiddleware(AgentMiddleware):
        """Allow only explicitly safe tools during Engine validation."""

        def __init__(self, *, safe_tools: Collection[str]) -> None:
            self._safe_tools = frozenset(safe_tools)

        def _rejection(self, request: ToolCallRequest) -> ToolMessage | None:
            if not is_engine_validation(_request_config(request)):
                return None
            call = request.tool_call
            name = call.get("name") or "tool"
            if name in self._safe_tools:
                return None
            return ToolMessage(
                content=f"{name} is blocked during Engine validation.",
                tool_call_id=call["id"],
                name=name,
                status="error",
            )

        def wrap_tool_call(
            self,
            request: ToolCallRequest,
            handler: Callable[[ToolCallRequest], ToolMessage | Command[Any]],
        ) -> ToolMessage | Command[Any]:
            rejection = self._rejection(request)
            return rejection if rejection is not None else handler(request)

        async def awrap_tool_call(
            self,
            request: ToolCallRequest,
            handler: Callable[
                [ToolCallRequest],
                Awaitable[ToolMessage | Command[Any]],
            ],
        ) -> ToolMessage | Command[Any]:
            rejection = self._rejection(request)
            return rejection if rejection is not None else await handler(request)
    ```

    모든 실행에 등록하고 읽기 전용이며 격리된 도구만 허용합니다.

    ```python
    from langchain.agents import create_agent

    from engine_validation import EngineValidationSafetyMiddleware

    agent = create_agent(
        model=model,
        tools=[search_catalog, lookup_order, send_message],
        middleware=[
            EngineValidationSafetyMiddleware(
                safe_tools={"search_catalog", "lookup_order"},
            )
        ],
    )
    ```

    재생 표시가 없으면 미들웨어는 도구 호출을 그대로 통과시킵니다. 검증 중에는 `safe_tools`에 있는 도구만 호출하고, 그 밖의 모든 도구에는 오류 `ToolMessage`를 반환합니다. 허용 목록이 비어 있으면 모든 도구가 차단됩니다.

읽기 전용이며 격리된 도구만 허용하세요. 메시지를 보내거나, 알림을 전달하거나, 작업을 예약하거나 큐에 넣거나, 데이터를 영구 저장하거나, 외부 시스템에 쓰는 도구는 허용하지 마세요.

!!! warning

    표시와 소스 헤더는 실행이 할 수 있는 일을 줄이는 데만 쓸 수 있는, 신뢰할 수 없는 힌트로 취급하세요. 배포에 연결할 수 있는 주체라면 누구나 설정할 수 있으므로, 접근 권한을 부여하거나 인증을 건너뛰거나 권한을 넓히는 데 절대 사용하지 마세요.

#### 신뢰할 수 있는 Engine 컨텍스트 확인하기

어떤 호출자든 configurable 값을 설정할 수 있으므로 재생 표시는 신원의 증거가 아닙니다. 검증 중에 배포가 사용자 컨텍스트를 재구성하거나 보호된 데이터에 접근한다면 먼저 인증된 Engine ID를 확인하세요.

```python
if is_trusted_engine_validation(
    config,
    expected_user_id=settings.engine_user_id,
):
    context = load_context_from_checkpoint()
```

ID와 애플리케이션 컨텍스트는 인증된 런타임 구성과 복사된 체크포인트에서 읽으세요. 재생 입력이나 메타데이터에서 읽지 마세요.

[사용자 지정 인증](custom-auth.md)을 사용하는 배포에서는 같은 확인을 적용하기 전에 인증 핸들러에서 인증된 Engine 서비스 주체를 `langgraph_auth_user_id`에 매핑하세요. 인증 헤더는 호출자의 신원을 확정하고, 재생 표시는 권한이 축소된 도구 정책을 활성화합니다.

### 트래픽 급증 예상하기

Engine은 권장 사항의 트레이스를 동시에 재생하므로, 검증 한 번에 최대 5개의 실행이 한꺼번에 시작될 수 있고 각각 끝까지 실행됩니다. 수정 확인은 프리뷰 배포에서 같은 묶음을 반복합니다. 배포의 요청 한도, 할당량, 그리고 배포가 호출하는 다운스트림 서비스가 이러한 급증을 감당하는지 확인하세요.

### 배포를 사용할 수 있는 상태로 유지하기

Engine은 준비 상태이며 프리뷰가 아닌 배포에서만 재생할 수 있고, 각 결과를 만든 배포와 리비전을 기록합니다. 검증이 진행되는 동안 배포를 계속 실행하고, 결과는 Engine이 테스트한 시점에 활성 상태였던 리비전에 대한 것이라고 생각하세요.

## 권장 사항 테스트하기

기준 배포가 설정되어 있으면 Engine은 새 권장 사항을 자동으로 검증합니다. 검증을 다시 실행하려면 권장 사항을 열고 **Test issue**를 클릭합니다.

기준 배포가 설정되지 않았거나, 권장 사항에 연결된 트레이스가 없거나, 월 LSU 지출 한도에 도달하면 **Test issue**를 사용할 수 없습니다.

검증마다 Engine은 다음을 수행합니다.

1. 권장 사항에 연결된 서로 다른 트레이스를 연결된 순서대로 최대 5개 선택합니다.
2. 각 트레이스의 입력을 기준 배포에서 재생합니다. 다중 턴 스레드의 트레이스라면 대화의 이전 턴을 포함하므로, Engine은 각 후속 턴을 원래 컨텍스트에서 판정합니다.
3. 각 재생에서 권장 사항에 보고된 동작이 다시 나타나는지 판정합니다. 각 트레이스는 **Reproduced**, **Not reproduced**, **Inconclusive** 중 하나가 됩니다.

전체 결과는 재생 중 하나 이상에서 보고된 동작이 나타나면 **Reproduced**이고, 모든 재생이 보고된 동작 없이 완료된 경우에만 **Not reproduced**입니다. 그 밖의 경우는 **Inconclusive**입니다. 열려 있는 권장 사항의 결과가 **Not reproduced**이면 Engine이 권장 사항을 닫습니다.

## 수정 확인하기

**Verify fixes with preview Agent Servers**를 선택하면 Engine은 생성한 수정마다 다음과 같이 확인합니다.

1. 수정 실행이 완료되면 Engine은 아직 열려 있는 풀 리퀘스트가 없는 경우 수정에 대한 풀 리퀘스트를 열고, 거기에 프리뷰 빌드 레이블을 추가합니다.
2. LangSmith가 풀 리퀘스트로 프리뷰 배포를 빌드합니다.
3. 프리뷰 리비전이 활성화되면 Engine이 권장 사항 검증에 사용한 트레이스를 프리뷰 배포에서 재생합니다.
4. 프리뷰에서 보고된 동작이 여전히 발생하면 Engine은 같은 풀 리퀘스트에서 수정을 고치고 다시 확인하며, 모두 합해 최대 세 번 시도합니다.

## 검증 결과 읽기

각 권장 사항은 기준 결과를 보고하고, 수정이 있으면 확인 결과도 보고합니다.

기준 결과는 보고된 동작이 배포에서 여전히 일어나는지에 답합니다.

| 상태 | 의미 |
| --- | --- |
| **Awaiting test** | Engine이 아직 기준 결과를 기록하지 않았습니다. |
| **Reproduced** | 재생 중 하나 이상에서 보고된 동작이 다시 나타났습니다. |
| **Not reproduced** | 모든 재생이 보고된 동작 없이 끝났으므로 Engine이 열려 있는 권장 사항을 닫습니다. |
| **Inconclusive** | Engine이 재생을 확신 있게 판정하지 못했습니다. |
| **Error** | 검증을 완료하지 못했습니다. |

확인 결과는 Engine의 수정이 이를 해결했는지에 답합니다.

| 상태 | 의미 |
| --- | --- |
| **Not run** | 보고된 동작이 재현되지 않아 확인할 것이 없습니다. |
| **Generating fix** 또는 **Awaiting fix** | Engine이 확인할 수정을 아직 만들고 있습니다. |
| **Awaiting preview** 또는 **Running** | 프리뷰 배포를 빌드하고 있거나 재생이 진행 중입니다. |
| **Verified** | 수정의 프리뷰 배포에서 보고된 동작이 더 이상 발생하지 않았습니다. |
| **Not fixed** | 보고된 동작이 여전히 발생했으므로 Engine이 수정을 고치고 다시 시도합니다. |
| **Inconclusive**, **Timed out**, **Error** | Engine이 이번 시도에 대한 판정을 내리지 못했습니다. |

!!! warning

    **Inconclusive**는 Engine이 신뢰할 만한 근거를 모으지 못했다는 뜻이며, 보고된 동작이 없거나 고쳐졌다는 뜻이 아닙니다. 통과 결과가 아니라 다시 테스트하라는 신호로 취급하세요.

## 검증 실험 검토하기

Engine은 각 권장 사항의 검증 근거를 워크스페이스에 저장합니다.

- **데이터셋**: 권장 사항마다 하나이며 설명은 `Engine validation evidence`입니다. 재생된 트레이스마다 예제가 하나씩 있습니다.
- **기준 실험**: 기준 배포에서의 재생입니다.
- **수정 실험**: 수정의 프리뷰 배포에서의 재생이며, 확인 시도마다 실험이 하나씩 있습니다.

Engine은 판정이 확정된 각 재생에 대한 판정을 키가 `engine_issue_validation`인 피드백으로 기록합니다. 값은 `reproduced`나 `not_reproduced`이며, 피드백 댓글이 판정을 설명합니다.

Engine이 프리뷰 배포에서 수정을 확인하면 권장 사항의 **Evidence** 섹션에 전체 판정과 트레이스별 행이 표시됩니다.

- **Flagged traces**: Engine이 원본 트레이스에서 본 내용입니다. **Original trace**를 클릭하면 열립니다.
- **Reproduced on prod**: 기준 결과로, **Reproduced**, **Not reproduced**, **Inconclusive** 중 하나입니다. **Repro trace**를 클릭하면 재생이 열립니다.
- **After PR #\<number\>**: 수정의 프리뷰에서 나온 결과로, **Fix verified**, **Recurred**, **Inconclusive** 중 하나입니다. 트레이스 링크를 클릭하면 재생이 열립니다.

각 열의 헤더에는 기준에서 재현된 트레이스 수나 수정으로 해결된 트레이스 수가 표시됩니다. **View Experiment**를 클릭하면 데이터셋의 비교 보기에서 기준 실험과 수정 실험이 나란히 열립니다. 자세한 내용은 [실험 결과 비교하기](compare-experiment-results.md)를 참고하세요.

수정 확인이 실행되기 전에는 권장 사항에 대신 검증 요약이 표시됩니다. 요약에는 기준 결과, 수정의 확인 상태, 재생된 각 예제로 가는 링크가 있습니다.

## 검증 문제 해결하기

권장 사항이 **Awaiting test**에 머물러 있거나 결과가 확정되지 않으면 다시 테스트하기 전에 다음을 확인하세요.

- **기준 배포**: 여전히 준비 상태이고, 프리뷰가 아니며, 에이전트 환경과 같은 워크스페이스에 있는지 확인합니다.
- **인증**: 배포가 호출자를 직접 인증한다면 저장된 헤더가 최신인지 확인합니다. 자격 증명을 교체하려면 모든 헤더 값을 다시 입력해야 합니다.
- **재생 자체**: 권장 사항의 **Evidence** 섹션이나 검증 요약에서 재생된 실행을 열고 에이전트가 무엇을 반환했는지 읽어 봅니다.
- **배포 한도**: 동시 재생으로 인한 요청 제한, 할당량 소진, 타임아웃이 있는지, 그리고 Engine이 판정하지 못할 수 있는 매우 큰 응답이 있는지 살펴봅니다.
- **제한된 도구**: 재생 중에 에이전트가 도구를 차단한다면, 대체된 도구가 실행을 끝내는 오류가 아니라 여전히 쓸 수 있는 결과를 반환하는지 확인합니다.

배포나 그 설정을 고친 뒤 권장 사항을 열고 **Test issue**를 클릭해 검증을 다시 실행하세요.

## 함께 보기

- [권장 사항 검토하기](engine-recommendations.md): Engine의 권장 사항을 검토하고 조치합니다.
- [레드팀 테스트](engine-red-teaming.md): 합성 요청으로 같은 기준 배포를 탐색합니다.
- [프리뷰 빌드](preview-builds.md): Engine이 수정을 확인할 프리뷰 배포를 만듭니다.
- [실험 결과 비교하기](compare-experiment-results.md): 기준 실험과 수정 실험을 나란히 비교합니다.
- [Engine 보안](engine-security.md): Engine이 트레이스, 배포, 저장소에 접근하는 방식을 검토합니다.
