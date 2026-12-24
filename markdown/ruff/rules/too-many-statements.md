<!-- 원문: https://docs.astral.sh/ruff/rules/too-many-statements/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# too-many-statements (PLR0915)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.240">v0.0.240</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27too-many-statements%27%20OR%20PLR0915)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Ftoo_many_statements.rs#L52" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

문이 너무 많은 함수나 메서드를 검사합니다.

기본적으로 이 규칙은 [`lint.pylint.max-statements`][lint.pylint.max-statements] 옵션의 구성에 따라 문을 최대 50개까지 허용합니다.

## 왜 나쁜가요?

문이 많은 함수나 메서드는 이해하고 유지 관리하기 어렵습니다.

대신 함수나 메서드를 더 작은 함수나 메서드로 리팩터링하거나, 일반화할 수 있는 패턴을 찾아 제네릭 로직이나 추상화로 바꾸는 것을 고려하세요.

## 예제

```python
def is_even(number: int) -> bool:
    if number == 0:
        return True
    elif number == 1:
        return False
    elif number == 2:
        return True
    elif number == 3:
        return False
    elif number == 4:
        return True
    elif number == 5:
        return False
    else:
        ...
```

다음과 같이 고칩니다.

```python
def is_even(number: int) -> bool:
    return number % 2 == 0
```

## 옵션

- [`lint.pylint.max-statements`][lint.pylint.max-statements]

[lint.pylint.max-statements]: ../settings.md#lint_pylint_max-statements
