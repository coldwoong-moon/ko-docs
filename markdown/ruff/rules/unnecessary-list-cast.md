<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-list-cast/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-list-cast (PERF101)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.276">v0.0.276</a>에서 추가 ·
분류: [performance](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-list-cast%27%20OR%20PERF101)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fperflint%2Frules%2Funnecessary_list_cast.rs#L54" target="_blank">소스 보기</a>
</small>

**[Perflint](../rules.md#perflint-perf)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

for 루프의 이터러블을 `list`로 명시적으로 변환하는지 검사합니다.

## 왜 나쁜가요?

이미 이터러블인 타입(튜플, 리스트, 집합 등)을 즉시 순회하기 위해 `list()` 호출을 사용하면 Python이 불필요하게 새 리스트를 만들어야 하므로 비효율적입니다.

`list()` 호출을 제거해도 코드의 동작은 바뀌지 않지만 성능이 향상될 수 있습니다.

모든 `perflint` 규칙과 마찬가지로 이는 미세 최적화만을 목적으로 하며, 대부분의 경우 성능에 미치는 영향은 무시할 만한 수준이라는 점에 유의하세요.

## 예제

```python
items = (1, 2, 3)
for i in list(items):
    print(i)
```

다음과 같이 고칩니다.

```python
items = (1, 2, 3)
for i in items:
    print(i)
```

## 수정 안전성

`list()` 호출에 주석이 있으면 주석이 제거될 수 있으므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.

예를 들어 다음과 같은 경우 수정이 안전하지 않은 것으로 표시됩니다.

```python
items = (1, 2, 3)
for i in list(  # comment
    items
):
    print(i)
```
