<!-- 원문: https://docs.astral.sh/ruff/rules/property-with-parameters/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# property-with-parameters (PLR0206)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.153">v0.0.153</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27property-with-parameters%27%20OR%20PLR0206)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fproperty_with_parameters.rs#L42" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

함수 매개변수를 받는 프로퍼티 정의를 검사합니다.

## 왜 나쁜가요?

프로퍼티는 매개변수와 함께 호출할 수 없습니다.

프로퍼티에 매개변수를 전달해야 한다면, 원하는 매개변수를 받는 메서드를 만들고 대신 그 메서드를 호출하세요.

## 예제

```python
class Cat:
    @property
    def purr(self, volume): ...
```

다음과 같이 고칩니다.

```python
class Cat:
    @property
    def purr(self): ...

    def purr_volume(self, volume): ...
```

## 옵션

- [`lint.pydocstyle.property-decorators`][lint.pydocstyle.property-decorators]

## 참고 자료

- [Python 문서: `property`](https://docs.python.org/3/library/functions.html#property)

[lint.pydocstyle.property-decorators]: ../settings.md#lint_pydocstyle_property-decorators
