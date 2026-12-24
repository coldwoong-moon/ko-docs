<!-- 원문: https://docs.astral.sh/ruff/rules/incorrect-dict-iterator/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# incorrect-dict-iterator (PERF102)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.273">v0.0.273</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27incorrect-dict-iterator%27%20OR%20PERF102)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fperflint%2Frules%2Fincorrect_dict_iterator.rs#L53" target="_blank">소스 보기</a>
</small>

**[Perflint](../rules.md#perflint-perf)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

딕셔너리를 순회할 때 키나 값 중 하나를 버리는 `dict.items()` 사용을 검사합니다.

## 왜 나쁜가요?

딕셔너리의 키나 값만 필요하다면 `dict.items()` 대신 각각 `dict.keys()` 또는 `dict.values()`를 사용해야 합니다. 이 전용 메서드들은 딕셔너리의 모든 항목마다 튜플을 할당하지 않으므로 `dict.items()`보다 효율적입니다. 또한 코드의 의도를 더 명확하게 전달합니다.

모든 `perflint` 규칙과 마찬가지로 이는 미세 최적화만을 목적으로 하며, 대부분의 경우 성능에 미치는 영향은 무시할 만한 수준이라는 점에 유의하세요.

## 예제

```python
obj = {"a": 1, "b": 2}
for key, _value in obj.items():
    print(key)

for _key, value in obj.items():
    print(value)
```

다음과 같이 고칩니다.

```python
obj = {"a": 1, "b": 2}
for key in obj.keys():
    print(key)

for value in obj.values():
    print(value)
```

## 수정 안전성

이 수정은 타입 분석을 전혀 수행하지 않습니다. 따라서 해당 객체가 덕 타이핑으로 매핑에 해당하지 않으면(예: `.keys()` 또는 `.values()` 메서드가 없거나, 이 메서드들이 표준 매핑 타입과 다르게 동작하는 경우) 잘못된 수정을 제안할 수 있습니다.
