<!-- 원문: https://docs.astral.sh/ruff/rules/function-call-in-parameter-default/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# function-call-in-parameter-default (B008)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.102">v0.0.102</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27function-call-in-parameter-default%27%20OR%20B008)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bugbear%2Frules%2Ffunction_call_in_parameter_default.rs#L66" target="_blank">소스 보기</a>
</small>

**[flake8-bugbear](../rules.md#flake8-bugbear-b)** 린터에서 가져온 규칙입니다.

## 하는 일

매개변수 기본값에 있는 함수 호출을 검사합니다.

## 왜 나쁜가요?

매개변수 기본값으로 사용된 함수 호출은 정의 시점에 한 번만 수행됩니다. 그런 다음 반환된 값은 그 함수의 모든 호출에서 재사용되므로 예상치 못한 동작으로 이어질 수 있습니다.

불변 타입 어노테이션이 있는 매개변수는 이 규칙에서 무시됩니다. 기본값이 `NewType` 호출이고 원래 타입이 불변인 매개변수도 무시되며, 동결된(frozen) 데이터클래스의 인스턴스 생성도 마찬가지입니다.

[`lint.flake8-bugbear.extend-immutable-calls`][lint.flake8-bugbear.extend-immutable-calls] 구성 옵션을 사용하면 표준 라이브러리 밖의 호출과 타입을 이 규칙의 예외로 지정할 수 있습니다.

## 예제

```python
def create_list() -> list[int]:
    return [1, 2, 3]


def mutable_default(arg: list[int] = create_list()) -> list[int]:
    arg.append(4)
    return arg
```

다음과 같이 고칩니다.

```python
def better(arg: list[int] | None = None) -> list[int]:
    if arg is None:
        arg = create_list()

    arg.append(4)
    return arg
```

싱글턴을 의도적으로 사용하는 것이라면 호출 결과를 모듈 수준 변수에 할당하고 그 변수를 매개변수 기본값으로 사용하세요.

```python
ERROR = ValueError("Hosts weren't successfully added")


def add_host(error: Exception = ERROR) -> None: ...
```

## 옵션

- [`lint.flake8-bugbear.extend-immutable-calls`][lint.flake8-bugbear.extend-immutable-calls]

[lint.flake8-bugbear.extend-immutable-calls]: ../settings.md#lint_flake8-bugbear_extend-immutable-calls
