<!-- 원문: https://docs.astral.sh/ruff/rules/percent-format-unused-named-arguments/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# percent-format-unused-named-arguments (F504)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.142">v0.0.142</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27percent-format-unused-named-arguments%27%20OR%20F504)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyflakes%2Frules%2Fstrings.rs#L160" target="_blank">소스 보기</a>
</small>

**[Pyflakes](../rules.md#pyflakes-f)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

`printf` 스타일 서식 문자열에서 사용되지 않는 매핑 키를 검사합니다.

## 왜 나쁜가요?

`printf` 스타일 서식 문자열에서 사용되지 않는 이름 있는 자리표시자는 불필요하며 실수를 나타낼 가능성이 높습니다. 이를 제거해야 합니다.

## 예제

```python
"Hello, %(name)s" % {"greeting": "Hello", "name": "World"}
```

다음과 같이 고칩니다.

```python
"Hello, %(name)s" % {"name": "World"}
```

## 수정 안전성

부작용이 있을 수 있는 함수 호출이 포함된 매핑 키의 경우, 그런 인수를 제거하면 코드의 동작이 바뀔 수 있으므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.

예를 들어 다음과 같은 경우 수정이 안전하지 않은 것으로 표시됩니다.

```python
"Hello, %(name)s" % {"greeting": print(1), "name": "World"}
```

## 참고 자료

- [Python 문서: `printf` 스타일 문자열 서식화](https://docs.python.org/3/library/stdtypes.html#printf-style-string-formatting)
