<!-- 원문: https://docs.astral.sh/ruff/rules/missing-return-annotation-for-private-function/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# missing-return-annotation-for-private-function (ANN202)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.105">v0.0.105</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27missing-return-annotation-for-private-function%27%20OR%20ANN202)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_annotations%2Frules%2Fdefinition.rs#L298" target="_blank">소스 보기</a>
</small>

**[flake8-annotations](../rules.md#flake8-annotations-ann)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

비공개 함수와 메서드에 반환 타입 어노테이션이 있는지 검사합니다.

## 왜 나쁜가요?

타입 어노테이션은 함수의 반환 타입을 문서화하는 좋은 방법입니다. 또한 타입 검사기와 함께 사용하면 반환된 값의 타입과 호출자가 기대하는 타입이 기대와 일치하는지 확인하여 버그를 잡는 데도 도움이 됩니다.

## 예제

```python
def _add(a, b):
    return a + b
```

다음과 같이 고칩니다.

```python
def _add(a: int, b: int) -> int:
    return a + b
```

## 사용 가능 여부

이 규칙은 일부 Python 버전에서 서드파티 모듈 `typing_extensions`에 의존하므로, [`lint.typing-extensions`][lint.typing-extensions] 린터 옵션으로 `typing_extensions` 임포트를 비활성화한 경우에는 진단이 나오지 않으며 수정도 제공되지 않습니다.

## 옵션

- [`lint.typing-extensions`][lint.typing-extensions]

[lint.typing-extensions]: ../settings.md#lint_typing-extensions
