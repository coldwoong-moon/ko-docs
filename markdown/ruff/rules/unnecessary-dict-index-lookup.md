<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-dict-index-lookup/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-dict-index-lookup (PLR1733)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.12.0">0.12.0</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-dict-index-lookup%27%20OR%20PLR1733)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Funnecessary_dict_index_lookup.rs#L34" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

`.items()` 순회 중 키를 기반으로 딕셔너리에 접근하는지 검사합니다.

## 왜 나쁜가요?

`.items()`로 딕셔너리를 순회하면 현재 값을 키와 함께 이미 사용할 수 있습니다. 키를 사용하여 값을 조회하는 것은 불필요합니다.

## 예제

```python
FRUITS = {"apple": 1, "orange": 10, "berry": 22}

for fruit_name, fruit_count in FRUITS.items():
    print(FRUITS[fruit_name])
```

다음과 같이 고칩니다.

```python
FRUITS = {"apple": 1, "orange": 10, "berry": 22}

for fruit_name, fruit_count in FRUITS.items():
    print(fruit_count)
```
