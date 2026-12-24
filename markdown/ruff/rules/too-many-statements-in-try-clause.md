<!-- 원문: https://docs.astral.sh/ruff/rules/too-many-statements-in-try-clause/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# too-many-statements-in-try-clause (PLW0717)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.15.14">0.15.14</a>부터) ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27too-many-statements-in-try-clause%27%20OR%20PLW0717)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Ftoo_many_try_statements.rs#L72" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

문이 너무 많은 try 절을 검사합니다.

기본적으로 이 규칙은 [`lint.pylint.max-statements-in-try`][lint.pylint.max-statements-in-try] 옵션의 구성에 따라 문을 최대 5개까지 허용합니다.

## 왜 나쁜가요?

문이 많은 try 절은 예기치 않은 예외를 감지하고 디버깅하기 어렵게 만듭니다.

대신 예상하거나 알 수 있는 예외를 일으킬 수 있는 코드만 포함하도록 try 절을 좁히고, 다른 모든 문은 try 절의 앞이나 뒤로 옮기거나 헬퍼 함수로 분리하는 것을 고려하세요.

## 예제

```python
from random import randint


def random_ratio() -> float:
    try:
        a = randint(-100, 100)
        b = randint(-100, 100)
        c = randint(-100, 100)
        d = randint(-100, 100)
        scale = randint(1, 5)
        res = scale * (a + b) / (c + d)
    except ZeroDivisionError:
        return random_ratio()
    else:
        return res
```

다음과 같이 고칩니다.

```python
from random import randint


def random_ratio() -> float:
    a = randint(-100, 100)
    b = randint(-100, 100)
    c = randint(-100, 100)
    d = randint(-100, 100)
    scale = randint(1, 5)
    try:
        # every statement that cannot raise was moved outside the try clause
        res = scale * (a + b) / (c + d)
    except ZeroDivisionError:
        return random_ratio()
    else:
        return res
```

## 옵션

- [`lint.pylint.max-statements-in-try`][lint.pylint.max-statements-in-try]

## 참고 자료

[Pylint의 참조 구현](https://pylint.pycqa.org/en/latest/user_guide/configuration/all-options.html#broad-try-clause-checker)은 다른 기본 설정을 사용합니다. 이를 그대로 재현하려면 `lint.pylint.max-statements-in-try`를 1로 설정하세요.

[lint.pylint.max-statements-in-try]: ../settings.md#lint_pylint_max-statements-in-try
