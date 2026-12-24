<!-- 원문: https://docs.astral.sh/ruff/rules/missing-type-cls/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# missing-type-cls (ANN102)

<small>
제거됨(<a href="https://github.com/astral-sh/ruff/releases/tag/0.8.0">0.8.0</a>부터) ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27missing-type-cls%27%20OR%20ANN102)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_annotations%2Frules%2Fdefinition.rs#L199" target="_blank">소스 보기</a>
</small>

**[flake8-annotations](../rules.md#flake8-annotations-ann)** 린터에서 가져온 규칙입니다.

**경고: 이 규칙은 제거되었으며 문서는 기록 목적으로만 제공됩니다.**

## 제거됨

타입 검사기가 어노테이션 없이도 이 타입을 추론할 수 있으므로 이 규칙은 제거되었습니다.

## 하는 일

클래스 메서드의 `cls` 인수에 타입 어노테이션이 있는지 검사합니다.

## 왜 나쁜가요?

타입 어노테이션은 함수 인수의 타입을 문서화하는 좋은 방법입니다. 또한 타입 검사기와 함께 사용하면 제공된 인수의 타입이 기대와 일치하는지 확인하여 버그를 잡는 데도 도움이 됩니다.

많은 타입 검사기가 `cls`의 타입을 자동으로 추론하므로 이 어노테이션이 반드시 필요한 것은 아닙니다.

## 예제

```python
class Foo:
    @classmethod
    def bar(cls): ...
```

다음과 같이 고칩니다.

```python
class Foo:
    @classmethod
    def bar(cls: Type["Foo"]): ...
```
