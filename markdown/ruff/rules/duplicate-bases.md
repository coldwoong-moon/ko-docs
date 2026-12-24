<!-- 원문: https://docs.astral.sh/ruff/rules/duplicate-bases/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# duplicate-bases (PLE0241)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.269">v0.0.269</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27duplicate-bases%27%20OR%20PLE0241)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fduplicate_bases.rs#L58" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

클래스 정의에서 중복된 기본 클래스를 검사합니다.

## 왜 나쁜가요?

중복된 기본 클래스를 포함하면 런타임에 `TypeError`가 발생합니다.

## 예제

```python
class Foo:
    pass


class Bar(Foo, Foo):
    pass
```

다음과 같이 고칩니다.

```python
class Foo:
    pass


class Bar(Foo):
    pass
```

## 수정 안전성

기본 클래스에 주석이 있으면 주석이 제거될 수 있으므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.

예를 들어 다음과 같은 경우 수정이 안전하지 않은 것으로 표시됩니다.

```python
class Foo:
    pass


class Bar(
    Foo,  # comment
    Foo,
):
    pass
```

## 참고 자료

- [Python 문서: 클래스 정의](https://docs.python.org/3/reference/compound_stmts.html#class-definitions)
