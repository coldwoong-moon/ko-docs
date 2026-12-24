<!-- 원문: https://docs.astral.sh/ruff/rules/duplicate-entry-in-dunder-all/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# duplicate-entry-in-dunder-all (RUF068)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.16.0">0.16.0</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27duplicate-entry-in-dunder-all%27%20OR%20RUF068)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fduplicate_entry_in_dunder_all.rs#L51" target="_blank">소스 보기</a>
</small>

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`__all__` 정의에서 중복된 요소를 감지합니다.

## 왜 나쁜가요?

`__all__`의 중복된 요소는 아무 쓸모가 없으며 복사해 붙여 넣기 오류나 불완전한 리팩터링을 나타낼 수 있습니다.

## 예제

```python
__all__ = [
    "DatabaseConnection",
    "Product",
    "User",
    "DatabaseConnection",  # Duplicate
]
```

다음과 같이 고칩니다.

```python
__all__ = [
    "DatabaseConnection",
    "Product",
    "User",
]
```

## 수정 안전성

대체로 인해 원래 표현식에 붙은 주석이 제거되어 중요한 맥락이나 문서가 손실될 수 있는 경우 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.

예를 들면 다음과 같습니다.

```python
__all__ = [
    "PublicAPI",
    # TODO: Remove this in v2.0
    "PublicAPI",  # Deprecated alias
]
```
