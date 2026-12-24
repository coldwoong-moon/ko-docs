<!-- 원문: https://docs.astral.sh/ruff/rules/unannotated-kwargs/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unannotated-kwargs (ANN003)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.105">v0.0.105</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unannotated-kwargs%27%20OR%20ANN003)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_annotations%2Frules%2Fdefinition.rs#L113" target="_blank">소스 보기</a>
</small>

**[flake8-annotations](../rules.md#flake8-annotations-ann)** 린터에서 가져온 규칙입니다.

## 하는 일

가변 키워드 매개변수(`**kwargs`)에 타입 어노테이션이 있는지 검사합니다.

## 왜 나쁜가요?

타입 어노테이션은 함수 매개변수의 타입을 문서화하는 좋은 방법입니다. 타입 검사기와 함께 사용하면 제공된 인수의 타입이 예상과 일치하는지 보장하여 버그를 잡는 데도 도움이 됩니다.

## 예제

```python
def foo(**kwargs): ...
```

다음과 같이 고칩니다.

```python
def foo(**kwargs: int): ...
```

## 옵션

- [`lint.flake8-annotations.suppress-dummy-args`][lint.flake8-annotations.suppress-dummy-args]

[lint.flake8-annotations.suppress-dummy-args]: ../settings.md#lint_flake8-annotations_suppress-dummy-args
