<!-- 원문: https://docs.astral.sh/ruff/rules/invalid-all-format/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# invalid-all-format (PLE0605)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.237">v0.0.237</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27invalid-all-format%27%20OR%20PLE0605)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Finvalid_all_format.rs#L30" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

`__all__`에 대한 유효하지 않은 할당을 검사합니다.

## 왜 나쁜가요?

Python에서 `__all__`은 모듈이 내보내는 모든 "공개" 심볼의 이름을 나타내는 문자열의 시퀀스를 담아야 합니다.

문자열의 `tuple`이나 `list`가 아닌 것을 `__all__`에 할당하는 것은 유효하지 않습니다.

## 예제

```python
__all__ = "Foo"
```

다음과 같이 고칩니다.

```python
__all__ = ("Foo",)
```

## 참고 자료

- [Python 문서: `import` 문](https://docs.python.org/3/reference/simple_stmts.html#the-import-statement)
