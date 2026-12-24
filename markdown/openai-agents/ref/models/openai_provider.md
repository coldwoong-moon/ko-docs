<!-- 원문: https://openai.github.io/openai-agents-python/ref/models/openai_provider/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `OpenAI Provider`

<a id="agents.models.openai_provider"></a>

### `OpenAIProvider` {#agents.models.openai_provider.OpenAIProvider}

기반 클래스: `ModelProvider`

소스 코드: [`agents/models/openai_provider.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/models/openai_provider.py#L45-L308)

<a id="agents.models.openai_provider.OpenAIProvider.__init__"></a>

#### `__init__`

```python
__init__(
    *,
    api_key: str | None = None,
    base_url: str | None = None,
    websocket_base_url: str | None = None,
    openai_client: AsyncOpenAI | None = None,
    organization: str | None = None,
    project: str | None = None,
    use_responses: bool | None = None,
    use_responses_websocket: bool | None = None,
    strict_feature_validation: bool = False,
    agent_registration: OpenAIAgentRegistrationConfig | dict[str, Any] | None = None,
    responses_websocket_options: OpenAIResponsesWebSocketOptions | None = None,
    buffer_streamed_tool_calls: bool = False,
)
```

새 OpenAI 제공자를 만듭니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `api_key` | `str \| None` | OpenAI 클라이언트에 사용할 API 키입니다. 제공하지 않으면 기본 API 키를 사용합니다. | `None` |
| `base_url` | `str \| None` | OpenAI 클라이언트에 사용할 기본 URL입니다. 제공하지 않으면 기본 base URL을 사용합니다. | `None` |
| `websocket_base_url` | `str \| None` | OpenAI 클라이언트에 사용할 WebSocket 기본 URL입니다. 제공하지 않으면 OPENAI_WEBSOCKET_BASE_URL 환경 변수가 설정된 경우 이를 사용합니다. | `None` |
| `openai_client` | `AsyncOpenAI \| None` | 사용할 선택적 OpenAI 클라이언트입니다. 제공하지 않으면 api_key와 base_url을 사용하여 새 OpenAI 클라이언트를 만듭니다. | `None` |
| `organization` | `str \| None` | OpenAI 클라이언트에 사용할 조직입니다. | `None` |
| `project` | `str \| None` | OpenAI 클라이언트에 사용할 프로젝트입니다. | `None` |
| `use_responses` | `bool \| None` | OpenAI responses API를 사용할지 여부입니다. | `None` |
| `use_responses_websocket` | `bool \| None` | OpenAI responses API에 WebSocket 전송을 사용할지 여부입니다. | `None` |
| `strict_feature_validation` | `bool` | 호출자가 previous_response_id, conversation_id, prompt 또는 텍스트 전용이 아닌 도구 출력 같은 지원되지 않는 기능을 전달할 때 Chat Completions 모델이 UserError를 발생시켜야 하는지 여부입니다. 기본값은 False이며, 기본 호환성 동작을 유지합니다. | `False` |
| `agent_registration` | `OpenAIAgentRegistrationConfig \| dict[str, Any] \| None` | 선택적 에이전트 등록 구성입니다. | `None` |
| `responses_websocket_options` | `OpenAIResponsesWebSocketOptions \| None` | OpenAI Responses WebSocket 전송을 위한 선택적 저수준 WebSocket keepalive 옵션입니다. | `None` |
| `buffer_streamed_tool_calls` | `bool` | Chat Completions 모델이 스트리밍된 함수 도구 호출 델타를 버퍼링하고 제공자 스트림이 끝난 후에만 SDK로 내보내야 하는지 여부입니다. 스트리밍된 도구 호출 청크의 의미 체계가 점진적 처리에 충분히 신뢰할 만하지 않은 OpenAI 호환 제공자에 유용합니다. | `False` |

소스 코드: [`agents/models/openai_provider.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/models/openai_provider.py#L46-L130)

#### `aclose` {#agents.models.openai_provider.OpenAIProvider.aclose}

`async`

```python
aclose() -> None
```

이 제공자가 보유한 캐시된 모델 리소스를 모두 닫습니다.

이는 주로 ``OpenAIResponsesWSModel`` 인스턴스가 연 지속 WebSocket 연결을 해제합니다. SDK가 여러 제공자 또는 프로세스 전체에서 HTTP 클라이언트를 공유할 수 있으므로, 기반 ``AsyncOpenAI`` 클라이언트는 의도적으로 닫지 않습니다.

소스 코드: [`agents/models/openai_provider.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/models/openai_provider.py#L293-L308)

