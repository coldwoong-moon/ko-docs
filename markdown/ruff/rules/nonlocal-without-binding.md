<!-- 원문: https://docs.astral.sh/ruff/rules/nonlocal-without-binding/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# nonlocal-without-binding (PLE0117)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.174">v0.0.174</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27nonlocal-without-binding%27%20OR%20PLE0117)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fnonlocal_without_binding.rs#L34" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

바인딩이 없는 `nonlocal` 이름을 검사합니다.

## 왜 나쁜가요?

`nonlocal` 이름은 바깥 스코프의 이름에 바인딩되어 있어야 합니다. 이 규칙을 위반하면 런타임에 `SyntaxError`가 발생합니다.

## 예제

```python
def foo():
    def get_bar(self):
        nonlocal bar
        ...
```

다음과 같이 고칩니다.

```python
def foo():
    bar = 1

    def get_bar(self):
        nonlocal bar
        ...
```

## 참고 자료

- [Python 문서: `nonlocal` 문](https://docs.python.org/3/reference/simple_stmts.html#nonlocal)
- [PEP 3104 – Access to Names in Outer Scopes](https://peps.python.org/pep-3104/)
