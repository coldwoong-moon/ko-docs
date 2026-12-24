<!-- 원문: https://docs.astral.sh/ruff/rules/manual-list-comprehension/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# manual-list-comprehension (PERF401)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.276">v0.0.276</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27manual-list-comprehension%27%20OR%20PERF401)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fperflint%2Frules%2Fmanual_list_comprehension.rs#L53" target="_blank">소스 보기</a>
</small>

**[Perflint](../rules.md#perflint-perf)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

리스트 컴프리헨션으로 바꿀 수 있는 `for` 루프를 검사합니다.

## 왜 나쁜가요?

for 루프를 사용하여 기존 리스트에서 변환된 리스트를 만들 때는 리스트 컴프리헨션을 사용하세요. 리스트 컴프리헨션이 더 읽기 쉽고 성능도 더 좋습니다.

아래 예에서 리스트 컴프리헨션은 Python 3.11에서 약 10%, Python 3.10에서 약 25% 더 빠릅니다.

모든 `perflint` 규칙과 마찬가지로 이는 미세 최적화만을 목적으로 하며, 대부분의 경우 성능에 미치는 영향은 무시할 만한 수준이라는 점에 유의하세요.

## 예제

```python
original = list(range(10000))
filtered = []
for i in original:
    if i % 2:
        filtered.append(i)
```

다음과 같이 고칩니다.

```python
original = list(range(10000))
filtered = [x for x in original if x % 2]
```

기존 리스트에 추가하는 경우에는 대신 `extend` 메서드를 사용하세요.

```python
original = list(range(10000))
filtered.extend(x for x in original if x % 2)
```
