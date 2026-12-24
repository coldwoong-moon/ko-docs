<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-dunder-call/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-dunder-call (PLC2801)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.1.12">v0.1.12</a>부터) ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-dunder-call%27%20OR%20PLC2801)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Funnecessary_dunder_call.rs#L67" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

`__str__`과 `__add__` 같은 던더 메서드를 명시적으로 사용하는지 검사합니다.

## 왜 나쁜가요?

던더 이름은 명시적으로 호출하기 위한 것이 아니며, 대부분의 경우 내장 함수나 연산자로 바꿀 수 있습니다.

## 수정 안전성

이 수정은 항상 안전하지 않습니다. 던더 메서드 호출을 연산자나 내장 함수로 바꾸면 동작이 다음과 같이 달라질 수 있습니다.

1. 타입은 관련된 던더 메서드 중 일부만 구현할 수 있습니다. 없는 던더 메서드를 직접 호출하면 `NotImplemented`를 반환하지만, 동등한 연산자를 사용하면 `TypeError`가 발생합니다.

    ```python
    class C: pass
    c = C()
    c.__gt__(1)  # before fix: NotImplemented
    c > 1        # after fix: raises TypeError
    ```

1. 연산자와 내장 함수는 인스턴스에 대입된 던더 메서드를 무시합니다.

    ```python
    class C: pass
    c = C()
    c.__bool__ = lambda: False
    c.__bool__() # before fix: False
    bool(c)      # after fix: True
    ```

1. 내장 타입에서도 동작이 다를 수 있습니다.

    ```python
    (1).__gt__(1.0)  # before fix: NotImplemented
    1 > 1.0          # after fix: False
    ```

## 예제

```python
three = (3.0).__str__()
twelve = "1".__add__("2")


def is_greater_than_two(x: int) -> bool:
    return x.__gt__(2)
```

다음과 같이 고칩니다.

```python
three = str(3.0)
twelve = "1" + "2"


def is_greater_than_two(x: int) -> bool:
    return x > 2
```
