<!-- 원문: https://openai.github.io/openai-agents-python/ref/run_error_handlers/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Run Error Handlers`

<a id="agents.run_error_handlers"></a>

### `RunErrorData` {#agents.run_error_handlers.RunErrorData}

`dataclass`

오류 핸들러에 전달되는 실행 데이터의 스냅샷입니다.

소스 코드: [`agents/run_error_handlers.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/run_error_handlers.py#L16-L25)

### `RunErrorHandlerResult` {#agents.run_error_handlers.RunErrorHandlerResult}

`dataclass`

오류 핸들러가 반환하는 결과입니다.

소스 코드: [`agents/run_error_handlers.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/run_error_handlers.py#L35-L40)

### `RunErrorHandlers` {#agents.run_error_handlers.RunErrorHandlers}

기반 클래스: `TypedDict`, `Generic[TContext]`

오류 종류를 키로 하는 오류 핸들러입니다.

소스 코드: [`agents/run_error_handlers.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/run_error_handlers.py#L50-L55)

