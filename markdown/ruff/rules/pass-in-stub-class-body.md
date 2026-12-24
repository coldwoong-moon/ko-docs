<!-- 원문: https://docs.astral.sh/ruff/rules/pass-in-stub-class-body/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pass-in-stub-class-body (PYI012)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.260">v0.0.260</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pass-in-stub-class-body%27%20OR%20PYI012)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Fpass_in_stub_class_body.rs#L30" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

`.pyi` 파일의 비어 있지 않은 클래스 본문에 `pass` 문이 있는지 검사합니다.

## 왜 나쁜가요?

스텁의 비어 있지 않은 클래스 본문에서 `pass` 문은 항상 불필요합니다.

## 예제

```pyi
class MyClass:
    x: int
    pass
```

다음과 같이 고칩니다.

```pyi
class MyClass:
    x: int
```
