<!-- 원문: https://docs.astral.sh/ruff/rules/duplicate-class-field-definition/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# duplicate-class-field-definition (PIE794)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.208">v0.0.208</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27duplicate-class-field-definition%27%20OR%20PIE794)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pie%2Frules%2Fduplicate_class_field_definition.rs#L38" target="_blank">소스 보기</a>
</small>

**[flake8-pie](../rules.md#flake8-pie-pie)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

클래스에서 중복된 필드 정의를 검사합니다.

## 왜 나쁜가요?

클래스 본문에서 필드를 여러 번 정의하는 것은 불필요하며 실수일 가능성이 높습니다.

## 예제

```python
class Person:
    name = Tom
    ...
    name = Ben
```

다음과 같이 고칩니다.

```python
class Person:
    name = Tom
    ...
```

## 수정 안전성

어떤 할당이 의도된 것인지 확실히 알 수 없으므로 이 수정은 항상 안전하지 않은 것으로 표시됩니다.
