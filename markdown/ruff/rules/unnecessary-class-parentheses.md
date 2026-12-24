<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-class-parentheses/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-class-parentheses (UP039)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.273">v0.0.273</a>에서 추가 ·
분류: [formatting](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-class-parentheses%27%20OR%20UP039)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Funnecessary_class_parentheses.rs#L33" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

클래스 이름 뒤에 불필요한 괄호가 있는 클래스 정의를 검사합니다.

## 왜 나쁜가요?

클래스 정의에 기반 클래스가 없으면 괄호가 필요하지 않습니다.

## 예제

```python
class Foo():
    ...
```

다음과 같이 고칩니다.

```python
class Foo:
    ...
```

## 수정 안전성

괄호 범위 안의 주석을 삭제하게 되는 경우 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.
