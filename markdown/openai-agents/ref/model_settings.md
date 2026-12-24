<!-- 원문: https://openai.github.io/openai-agents-python/ref/model_settings/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Model settings`

<a id="agents.model_settings"></a>

### `ModelSettings` {#agents.model_settings.ModelSettings}

LLM을 호출할 때 사용할 설정입니다.

이 클래스는 선택적 모델 구성 매개변수(예: temperature, top_p, 페널티, 잘라내기 등)를 담습니다.

모든 모델/제공자가 이 매개변수를 모두 지원하는 것은 아니므로, 사용 중인 특정 모델과 제공자의 API 문서를 확인하세요.

소스 코드: [`agents/model_settings.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/model_settings.py#L88-L309)

#### `temperature` {#agents.model_settings.ModelSettings.temperature}

`class-attribute` `instance-attribute`

```python
temperature: float | None = None
```

모델을 호출할 때 사용할 temperature입니다.

#### `top_p` {#agents.model_settings.ModelSettings.top_p}

`class-attribute` `instance-attribute`

```python
top_p: float | None = None
```

모델을 호출할 때 사용할 top_p입니다.

#### `frequency_penalty` {#agents.model_settings.ModelSettings.frequency_penalty}

`class-attribute` `instance-attribute`

```python
frequency_penalty: float | None = None
```

모델을 호출할 때 사용할 frequency penalty입니다.

#### `presence_penalty` {#agents.model_settings.ModelSettings.presence_penalty}

`class-attribute` `instance-attribute`

```python
presence_penalty: float | None = None
```

모델을 호출할 때 사용할 presence penalty입니다.

#### `tool_choice` {#agents.model_settings.ModelSettings.tool_choice}

`class-attribute` `instance-attribute`

```python
tool_choice: ToolChoice | None = None
```

모델을 호출할 때 사용할 도구 선택입니다.

#### `parallel_tool_calls` {#agents.model_settings.ModelSettings.parallel_tool_calls}

`class-attribute` `instance-attribute`

```python
parallel_tool_calls: bool | None = None
```

모델이 한 턴에서 여러 병렬 도구 호출을 할 수 있는지 제어합니다. 제공하지 않으면(즉, None으로 설정하면) 이 동작은 기반 모델 제공자의 기본값을 따릅니다. 현재 대부분의 제공자(예: OpenAI)에서 이는 일반적으로 병렬 도구 호출이 활성화됨(True)을 의미합니다. 병렬 도구 호출을 명시적으로 활성화하려면 True로, 모델이 턴당 최대 한 번만 도구를 호출하도록 제한하려면 False로 설정하세요.

#### `truncation` {#agents.model_settings.ModelSettings.truncation}

`class-attribute` `instance-attribute`

```python
truncation: Literal['auto', 'disabled'] | None = None
```

모델을 호출할 때 사용할 잘라내기 전략입니다. 자세한 내용은 [Responses API 문서](https://platform.openai.com/docs/api-reference/responses/create#responses_create-truncation)를 참고하세요.

#### `max_tokens` {#agents.model_settings.ModelSettings.max_tokens}

`class-attribute` `instance-attribute`

```python
max_tokens: int | None = None
```

생성할 출력 토큰의 최대 개수입니다.

#### `reasoning` {#agents.model_settings.ModelSettings.reasoning}

`class-attribute` `instance-attribute`

```python
reasoning: Reasoning | None = None
```

[추론 모델](https://platform.openai.com/docs/guides/reasoning)의 구성 옵션입니다.

#### `verbosity` {#agents.model_settings.ModelSettings.verbosity}

`class-attribute` `instance-attribute`

```python
verbosity: Literal['low', 'medium', 'high'] | None = None
```

모델 응답의 상세도를 제한합니다.

#### `metadata` {#agents.model_settings.ModelSettings.metadata}

`class-attribute` `instance-attribute`

```python
metadata: dict[str, str] | None = None
```

모델 응답 호출에 포함할 메타데이터입니다.

#### `store` {#agents.model_settings.ModelSettings.store}

`class-attribute` `instance-attribute`

```python
store: bool | None = None
```

나중에 조회할 수 있도록 생성된 모델 응답을 저장할지 여부입니다. Responses API의 경우 지정하지 않으면 자동으로 활성화됩니다. Chat Completions API의 경우 공식 OpenAI API에서는 지정하지 않으면 활성화되고, 다른 제공자에서는 해당 제공자의 자체 기본값이 적용되도록 생략됩니다.

#### `prompt_cache_retention` {#agents.model_settings.ModelSettings.prompt_cache_retention}

`class-attribute` `instance-attribute`

```python
prompt_cache_retention: Literal['in_memory', '24h'] | None = None
```

프롬프트 캐시의 보존 정책입니다. 캐시된 접두사를 최대 24시간까지 더 오래 활성 상태로 유지하는 확장 프롬프트 캐싱을 활성화하려면 `24h`로 설정하세요. [자세히 알아보기](https://platform.openai.com/docs/guides/prompt-caching#prompt-cache-retention).

#### `include_usage` {#agents.model_settings.ModelSettings.include_usage}

`class-attribute` `instance-attribute`

```python
include_usage: bool | None = None
```

사용량 청크를 포함할지 여부입니다. Chat Completions API에서만 사용할 수 있습니다.

#### `response_include` {#agents.model_settings.ModelSettings.response_include}

`class-attribute` `instance-attribute`

```python
response_include: list[ResponseIncludable | str] | None = None
```

모델 응답에 포함할 추가 출력 데이터입니다. [include 매개변수](https://platform.openai.com/docs/api-reference/responses/create#responses-create-include)

#### `top_logprobs` {#agents.model_settings.ModelSettings.top_logprobs}

`class-attribute` `instance-attribute`

```python
top_logprobs: int | None = None
```

logprobs를 반환할 상위 토큰의 개수입니다. 이를 설정하면 응답에 ``"message.output_text.logprobs"``가 자동으로 포함됩니다.

#### `extra_query` {#agents.model_settings.ModelSettings.extra_query}

`class-attribute` `instance-attribute`

```python
extra_query: Query | None = None
```

요청에 제공할 추가 쿼리 필드입니다. 제공하지 않으면 기본값은 None입니다.

#### `extra_body` {#agents.model_settings.ModelSettings.extra_body}

`class-attribute` `instance-attribute`

```python
extra_body: Body | None = None
```

요청에 제공할 추가 본문 필드입니다. 제공하지 않으면 기본값은 None입니다.

#### `extra_headers` {#agents.model_settings.ModelSettings.extra_headers}

`class-attribute` `instance-attribute`

```python
extra_headers: Headers | None = None
```

요청에 제공할 추가 헤더입니다. 제공하지 않으면 기본값은 None입니다.

#### `extra_args` {#agents.model_settings.ModelSettings.extra_args}

`class-attribute` `instance-attribute`

```python
extra_args: dict[str, Any] | None = None
```

모델 API 호출에 전달할 임의의 키워드 인수입니다. 기반 모델 제공자의 API에 직접 전달됩니다. 모든 모델이 모든 매개변수를 지원하는 것은 아니므로 주의해서 사용하세요.

#### `retry` {#agents.model_settings.ModelSettings.retry}

`class-attribute` `instance-attribute`

```python
retry: ModelRetrySettings | None = None
```

모델 호출에 대해 옵트인 방식으로 사용하는, 러너가 관리하는 재시도 설정입니다.

#### `context_management` {#agents.model_settings.ModelSettings.context_management}

`class-attribute` `instance-attribute`

```python
context_management: list[ContextManagement] | None = None
```

OpenAI Responses API 요청의 컨텍스트 관리 항목입니다.

예를 들어 렌더링된 컨텍스트가 토큰 임계값을 넘을 때 서버 측 압축을 활성화하려면 ``[{"type": "compaction", "compact_threshold": 200000}]``을 사용하세요.

#### `prompt_cache_options` {#agents.model_settings.ModelSettings.prompt_cache_options}

`class-attribute` `instance-attribute`

```python
prompt_cache_options: PromptCacheOptions | None = None
```

OpenAI API 요청의 프롬프트 캐시 구성입니다.

어떤 프롬프트 접두사가 캐싱 대상이 되는지 제어하려면 콘텐츠 파트 캐시 중단점과 함께 ``{"mode": "explicit", "ttl": "30m"}``을 사용하세요.

#### `preserve_raw_usage` {#agents.model_settings.ModelSettings.preserve_raw_usage}

`class-attribute` `instance-attribute`

```python
preserve_raw_usage: bool | None = None
```

완료된 모델 응답에 제공자 사용량 페이로드를 보존할지 여부입니다.

활성화되어 있고 모델 어댑터에 정규화되지 않은 제공자 페이로드가 아직 있으면, ``ModelResponse.raw_usage``에는 Agents SDK가 누락된 사용량 필드를 정규화하기 전에 캡처한 JSON 호환 스냅샷이 들어 있습니다. 사용량이 없거나 상위 단계의 정규화에서 필드 존재 정보가 이미 버려진 경우에는 ``None``으로 남습니다. 이 설정은 제공자에게 사용량을 요청하지 않습니다. 스트리밍 제공자가 이를 요구하는 경우 ``include_usage``를 별도로 사용하세요.

#### `timeout` {#agents.model_settings.ModelSettings.timeout}

`class-attribute` `instance-attribute`

```python
timeout: Annotated[FiniteFloat, Field(gt=0)] | None = None
```

각 모델 호출 시도의 최대 지속 시간(초)입니다.

타임아웃은 일반적인 asyncio 취소를 통해 협력적으로 적용됩니다. 전송 대기를 포함한 전체 모델 시도의 시간을 제한하지만, 제공자별 단계 타임아웃 구성을 대체하거나 전체 실행, 도구 호출, 재시도 백오프의 시간을 제한하지는 않습니다.

#### `resolve` {#agents.model_settings.ModelSettings.resolve}

```python
resolve(override: ModelSettings | dict[str, Any] | None) -> ModelSettings
```

재정의에서 None이 아닌 값을 이 인스턴스 위에 덮어써 새 ModelSettings를 만듭니다.

소스 코드: [`agents/model_settings.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/model_settings.py#L261-L296)

#### `to_traceable_dict` {#agents.model_settings.ModelSettings.to_traceable_dict}

```python
to_traceable_dict() -> dict[str, Any]
```

제공자별 요청 추가 항목 없이 추적을 위해 설정을 직렬화합니다.

소스 코드: [`agents/model_settings.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/model_settings.py#L302-L309)

