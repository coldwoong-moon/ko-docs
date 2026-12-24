<!-- 원문: https://docs.astral.sh/ruff/rules/dict-iter-missing-items/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# dict-iter-missing-items (PLE1141)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.3.0">v0.3.0</a>부터) ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27dict-iter-missing-items%27%20OR%20PLE1141)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fdict_iter_missing_items.rs#L54" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

for 루프에서 `.items()`를 호출하지 않고 딕셔너리를 언패킹하는지 검사합니다.

## 왜 나쁜가요?

for 루프에서 딕셔너리를 순회할 때 `.items()`를 호출하지 않고 딕셔너리를 언패킹하면, 키가 요소 두 개짜리 튜플이 아닌 경우 런타임 오류가 발생할 수 있습니다.

아마도 (키, 값) 쌍에 대한 순회를 의도했을 것이며, 이는 `.items()`를 호출해야만 가능합니다.

## 예제

```python
data = {"Paris": 2_165_423, "New York City": 8_804_190, "Tokyo": 13_988_129}

for city, population in data:
    print(f"{city} has population {population}.")
```

다음과 같이 고칩니다.

```python
data = {"Paris": 2_165_423, "New York City": 8_804_190, "Tokyo": 13_988_129}

for city, population in data.items():
    print(f"{city} has population {population}.")
```

## 알려진 문제

딕셔너리 키가 튜플인 경우, 예를 들면 다음과 같습니다.

```python
d = {(1, 2): 3, (3, 4): 5}
for x, y in d:
    print(x, y)
```

키와 값 대신 튜플 키가 `x`와 `y`로 언패킹됩니다. 따라서 제안된 수정대로 `d.items()`를 사용하면 런타임 동작이 달라집니다. Ruff는 딕셔너리 키의 타입을 일관되게 추론할 수 없습니다.

## 수정 안전성

튜플 키와 관련된 알려진 문제로 인해 이 수정은 안전하지 않습니다.
