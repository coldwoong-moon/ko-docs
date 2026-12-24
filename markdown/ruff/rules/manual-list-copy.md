<!-- 원문: https://docs.astral.sh/ruff/rules/manual-list-copy/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# manual-list-copy (PERF402)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.276">v0.0.276</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27manual-list-copy%27%20OR%20PERF402)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fperflint%2Frules%2Fmanual_list_copy.rs#L40" target="_blank">소스 보기</a>
</small>

**[Perflint](../rules.md#perflint-perf)** 린터에서 가져온 규칙입니다.

## 하는 일

이터러블의 모든 항목을 리스트에 추가하는 `for` 루프 중 `list` 호출로 바꿀 수 있는 것을 검사합니다.

## 왜 나쁜가요?

`for` 루프로 이터러블에서 리스트를 채울 때는 대신 `list`를 사용하세요. `list` 호출이 더 읽기 쉽고 성능도 더 좋습니다. 기존 리스트의 경우 `list` 대신 `list.copy`를 사용할 수도 있습니다.

아래 예에서 `list` 기반 복사는 Python 3.11에서 약 2배 더 빠릅니다.

모든 `perflint` 규칙과 마찬가지로 이는 미세 최적화만을 목적으로 하며, 대부분의 경우 성능에 미치는 영향은 무시할 만한 수준이라는 점에 유의하세요.

## 예제

```python
original = list(range(10000))
filtered = []
for i in original:
    filtered.append(i)
```

다음과 같이 고칩니다.

```python
original = list(range(10000))
filtered = list(original)
```
