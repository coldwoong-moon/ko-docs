<!-- 원문: https://docs.astral.sh/ruff/rules/blank-line-before-class-docstring/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# blank-line-before-class-docstring (D211)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.70">v0.0.70</a>에서 추가 ·
분류: [formatting](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27blank-line-before-class-docstring%27%20OR%20D211)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpydocstyle%2Frules%2Fblank_before_after_class.rs#L153" target="_blank">소스 보기</a>
</small>

**[pydocstyle](../rules.md#pydocstyle-d)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

앞에 빈 줄이 있는 클래스 정의의 독스트링을 검사합니다.

## 왜 나쁜가요?

일관성을 위해 클래스 정의와 독스트링 사이에 빈 줄을 넣지 마세요.

이 규칙은 모든 프로젝트에 적용되지 않을 수 있으며, 적용 여부는 규약의 문제입니다. 기본적으로 이 규칙은 `google`, `numpy`, `pep257` 규약을 사용할 때 활성화됩니다.

대안은 [D203]을 참고하세요.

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

## 옵션

- [`lint.pydocstyle.convention`][lint.pydocstyle.convention]

[d203]: https://docs.astral.sh/ruff/rules/incorrect-blank-line-before-class-docstring
[lint.pydocstyle.convention]: ../settings.md#lint_pydocstyle_convention
