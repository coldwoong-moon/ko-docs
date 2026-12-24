<!-- 원문: https://docs.astral.sh/ruff/rules/property-docstring-starts-with-verb/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# property-docstring-starts-with-verb (D421)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.15.18">0.15.18</a>부터) ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27property-docstring-starts-with-verb%27%20OR%20D421)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpydocstyle%2Frules%2Fproperty_docstring_starts_with_verb.rs#L49" target="_blank">소스 보기</a>
</small>

**[pydocstyle](../rules.md#pydocstyle-d)** 린터에서 가져온 규칙입니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

알려진 동사(예: "returns", "gets" 등)로 시작하는 `@property` 메서드의 docstring을 검사합니다.

## 왜 나쁜가요?

[Google Python 스타일 가이드][Google Python style guide]는 `@property` 데이터 디스크립터의 docstring에 함수 스타일의 docstring(예: `"""Returns the Bigtable path."""`) 대신 어트리뷰트나 함수 인수의 docstring과 같은 스타일(예: `"""The Bigtable path."""`)을 사용하도록 권장합니다.

## 예제

```python
class Foo:
    @property
    def bar(self) -> str:
        """Returns the bar."""
        return self._bar
```

다음과 같이 고칩니다.

```python
class Foo:
    @property
    def bar(self) -> str:
        """The bar."""
        return self._bar
```

## 옵션

- [`lint.pydocstyle.property-decorators`][lint.pydocstyle.property-decorators]

## 참고 자료

- [Google Python 스타일 가이드 – Properties](https://google.github.io/styleguide/pyguide.html#383-functions-and-methods)

[google python style guide]: https://google.github.io/styleguide/pyguide.html#383-functions-and-methods
[lint.pydocstyle.property-decorators]: ../settings.md#lint_pydocstyle_property-decorators
