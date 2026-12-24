<!-- 원문: https://openai.github.io/openai-agents-python/ref/tracing/setup/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Setup`

<a id="agents.tracing.setup"></a>

### `set_trace_provider` {#agents.tracing.setup.set_trace_provider}

```python
set_trace_provider(provider: TraceProvider) -> None
```

추적 유틸리티가 사용하는 전역 트레이스 제공자를 설정합니다.

소스 코드: [`agents/tracing/setup.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/setup.py#L27-L36)

### `get_trace_provider` {#agents.tracing.setup.get_trace_provider}

```python
get_trace_provider() -> TraceProvider
```

추적 유틸리티가 사용하는 전역 트레이스 제공자를 가져옵니다.

기본 제공자와 프로세서는 처음 접근할 때 지연 초기화되므로, SDK를 임포트해도 네트워크 클라이언트나 스레딩 기본 요소가 만들어지지 않습니다.

소스 코드: [`agents/tracing/setup.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/setup.py#L39-L66)

