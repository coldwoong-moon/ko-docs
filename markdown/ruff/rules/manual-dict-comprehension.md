<!-- 원문: https://docs.astral.sh/ruff/rules/manual-dict-comprehension/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# manual-dict-comprehension (PERF403)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.5.0">0.5.0</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27manual-dict-comprehension%27%20OR%20PERF403)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fperflint%2Frules%2Fmanual_dict_comprehension.rs#L50" target="_blank">소스 보기</a>
</small>

**[Perflint](../rules.md#perflint-perf)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

딕셔너리 컴프리헨션으로 바꿀 수 있는 `for` 루프를 검사합니다.

## 왜 나쁜가요?

for 루프에서 딕셔너리를 만들거나 확장할 때는 딕셔너리 컴프리헨션을 사용하세요. 컴프리헨션이 더 읽기 쉽고 성능도 더 좋습니다.

예를 들어 `{x: x for x in list(range(1000))}`을 `for` 루프 버전과 비교하면, Python 3.11에서 컴프리헨션이 약 10% 더 빠릅니다.

모든 `perflint` 규칙과 마찬가지로 이는 미세 최적화만을 목적으로 하며, 대부분의 경우 성능에 미치는 영향은 무시할 만한 수준이라는 점에 유의하세요.

## 예제

```python
pairs = (("a", 1), ("b", 2))
result = {}
for x, y in pairs:
    if y % 2:
        result[x] = y
```

다음과 같이 고칩니다.

```python
pairs = (("a", 1), ("b", 2))
result = {x: y for x, y in pairs if y % 2}
```

기존 딕셔너리에 추가하는 경우에는 대신 `update` 메서드를 사용하세요.

```python
pairs = (("a", 1), ("b", 2))
result.update({x: y for x, y in pairs if y % 2})
```
