<!-- 원문: https://openai.github.io/openai-agents-python/ref/strict_schema/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Strict Schema`

<a id="agents.strict_schema"></a>

### `ensure_strict_json_schema` {#agents.strict_schema.ensure_strict_json_schema}

```python
ensure_strict_json_schema(
    schema: dict[str, Any],
    *,
    _reject_open_objects: bool = False,
) -> dict[str, Any]
```

주어진 JSON 스키마를 OpenAI API가 기대하는 `strict` 표준에 맞도록 변경합니다.

소스 코드: [`agents/strict_schema.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/strict_schema.py#L119-L132)

