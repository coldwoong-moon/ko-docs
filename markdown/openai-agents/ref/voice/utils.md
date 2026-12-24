<!-- 원문: https://openai.github.io/openai-agents-python/ref/voice/utils/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Utils`

<a id="agents.voice.utils"></a>

### `get_sentence_based_splitter` {#agents.voice.utils.get_sentence_based_splitter}

```python
get_sentence_based_splitter(
    min_sentence_length: int = 20,
) -> Callable[[str], tuple[str, str]]
```

문장 경계를 기준으로 텍스트를 청크로 나누는 함수를 반환합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `min_sentence_length` | `int` | 청크에 포함될 문장의 최소 길이입니다. | `20` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `Callable[[str], tuple[str, str]]` | 문장 경계를 기준으로 텍스트를 청크로 나누는 함수입니다. |

소스 코드: [`agents/voice/utils.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/utils.py#L10-L53)

