<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-list-index-lookup/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-list-index-lookup (PLR1736)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.5.0">0.5.0</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-list-index-lookup%27%20OR%20PLR1736)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Funnecessary_list_index_lookup.rs#L35" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

`enumerate` 순회 중 인덱스를 기반으로 리스트에 접근하는지 검사합니다.

## 왜 나쁜가요?

`enumerate`로 리스트를 순회하면 현재 항목을 인덱스와 함께 이미 사용할 수 있습니다. 인덱스를 사용하여 항목을 조회하는 것은 불필요합니다.

## 예제

```python
letters = ["a", "b", "c"]

for index, letter in enumerate(letters):
    print(letters[index])
```

다음과 같이 고칩니다.

```python
letters = ["a", "b", "c"]

for index, letter in enumerate(letters):
    print(letter)
```
