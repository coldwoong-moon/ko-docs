<!-- 원문: https://docs.astral.sh/ruff/rules/ellipsis-in-non-empty-class-body/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# ellipsis-in-non-empty-class-body (PYI013)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.270">v0.0.270</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27ellipsis-in-non-empty-class-body%27%20OR%20PYI013)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Fellipsis_in_non_empty_class_body.rs#L31" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

그 밖의 내용이 있어 비어 있지 않은 클래스 본문에서 줄임표(`...`)를 제거합니다.

## 왜 나쁜가요?

클래스 본문의 줄임표는 클래스 본문이 달리 비어 있는 경우에만 필요합니다. 클래스 본문이 비어 있지 않으면 줄임표는 불필요합니다.

## 예제

```pyi
class Foo:
    ...
    value: int
```

다음과 같이 고칩니다.

```pyi
class Foo:
    value: int
```
