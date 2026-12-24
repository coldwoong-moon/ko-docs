<!-- 원문: https://docs.astral.sh/ruff/rules/duplicate-value/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# duplicate-value (B033)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.271">v0.0.271</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27duplicate-value%27%20OR%20B033)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bugbear%2Frules%2Fduplicate_value.rs#L46" target="_blank">소스 보기</a>
</small>

**[flake8-bugbear](../rules.md#flake8-bugbear-b)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

중복된 항목이 포함된 집합 리터럴을 검사합니다.

## 왜 나쁜가요?

Python에서 집합은 고유한 요소의 순서 없는 컬렉션입니다. 집합 리터럴에 중복된 항목을 포함하면 런타임에 하나의 항목으로 대체되므로 불필요합니다.

## 예제

```python
{1, 2, 3, 1}
```

다음과 같이 고칩니다.

```python
{1, 2, 3}
```

## 수정 안전성

대체로 인해 원래 표현식에 붙은 주석이 제거되어 중요한 맥락이나 문서가 손실될 수 있는 경우 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.

예를 들면 다음과 같습니다.

```python
{
    1,
    2,
    # Comment
    1,
}
```
