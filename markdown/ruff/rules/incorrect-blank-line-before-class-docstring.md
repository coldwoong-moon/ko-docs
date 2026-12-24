<!-- 원문: https://docs.astral.sh/ruff/rules/incorrect-blank-line-before-class-docstring/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# incorrect-blank-line-before-class-docstring (D203)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.70">v0.0.70</a>에서 추가 ·
분류: [formatting](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27incorrect-blank-line-before-class-docstring%27%20OR%20D203)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpydocstyle%2Frules%2Fblank_before_after_class.rs#L52" target="_blank">소스 보기</a>
</small>

**[pydocstyle](../rules.md#pydocstyle-d)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

앞에 빈 줄이 없는 클래스 정의의 docstring을 검사합니다.

## 왜 나쁜가요?

일관성을 위해 빈 줄을 사용하여 docstring을 클래스 정의와 분리하세요.

이 규칙은 모든 프로젝트에 적용되지는 않을 수 있으며, 적용 여부는 관례의 문제입니다. 기본적으로 이 규칙은 `google`, `numpy`, `pep257` 관례를 사용할 때 비활성화됩니다.

대안은 [D211]을 참고하세요.

## 예제

```python
class PhotoMetadata:
    """Metadata about a photo."""
```

다음과 같이 고칩니다.

```python
class PhotoMetadata:

    """Metadata about a photo."""
```

## 포매터 호환성

이 규칙을 [포매터][formatter]와 함께 사용하는 것은 권장하지 않습니다. 포매터는 클래스 docstring 앞의 빈 줄을 제거하므로, 빈 줄을 포함하도록 요구하는 이 규칙과 충돌합니다.

## 옵션

- [`lint.pydocstyle.convention`][lint.pydocstyle.convention]

[d211]: https://docs.astral.sh/ruff/rules/blank-line-before-class-docstring
[formatter]: https://docs.astral.sh/ruff/formatter
[lint.pydocstyle.convention]: ../settings.md#lint_pydocstyle_convention
