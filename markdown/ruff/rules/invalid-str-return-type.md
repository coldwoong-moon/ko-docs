<!-- 원문: https://docs.astral.sh/ruff/rules/invalid-str-return-type/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# invalid-str-return-type (PLE0307)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.271">v0.0.271</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27invalid-str-return-type%27%20OR%20PLE0307)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Finvalid_str_return.rs#L38" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

`str`이 아닌 타입을 반환하는 `__str__` 구현을 검사합니다.

## 왜 나쁜가요?

`__str__` 메서드는 `str` 객체를 반환해야 합니다. 다른 타입을 반환하면 예상치 못한 동작이 발생할 수 있습니다.

## 예제

```python
class Foo:
    def __str__(self):
        return True
```

다음과 같이 고칩니다.

```python
class Foo:
    def __str__(self):
        return "Foo"
```

## 참고 자료

- [Python 문서: `__str__` 메서드](https://docs.python.org/3/reference/datamodel.html#object.__str__)
