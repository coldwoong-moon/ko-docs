<!-- 원문: https://docs.astral.sh/ruff/rules/mutable-parameter-default/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# mutable-parameter-default (B006)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.92">v0.0.92</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27mutable-parameter-default%27%20OR%20B006)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bugbear%2Frules%2Fmutable_parameter_default.rs#L82" target="_blank">소스 보기</a>
</small>

**[flake8-bugbear](../rules.md#flake8-bugbear-b)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

함수 매개변수의 기본값으로 가변 객체를 사용하는 것을 검사합니다.

## 왜 나쁜가요?

함수의 기본값은 함수가 정의될 때 한 번만 평가됩니다.

그 후 함수의 모든 호출이 같은 가변 객체를 공유합니다. 객체를 수정하면 그 수정 내용이 호출 간에 유지되어 예상치 못한 동작으로 이어질 수 있습니다.

대신 불변 데이터 구조를 사용하거나, `None`을 기본값으로 받고 호출할 때마다 함수 본문 안에서 새로운 가변 객체를 초기화하세요.

불변 타입 어노테이션이 있는 매개변수는 이 규칙에서 무시됩니다. [`lint.flake8-bugbear.extend-immutable-calls`][lint.flake8-bugbear.extend-immutable-calls] 구성 옵션을 사용하면 표준 라이브러리 밖의 타입을 불변으로 지정할 수 있습니다.

## 알려진 문제

계산 결과를 캐시하기 위해 가변 매개변수 기본값을 의도적으로 사용할 수도 있습니다. 이런 용도에서는 기본값을 `None`이나 불변 데이터 구조로 바꾸는 방법이 통하지 않습니다. 대신 표준 라이브러리의 `@functools.lru_cache` 데코레이터를 사용하세요.

## 예제

```python
def add_to_list(item, some_list=[]):
    some_list.append(item)
    return some_list


l1 = add_to_list(0)  # [0]
l2 = add_to_list(1)  # [0, 1]
```

다음과 같이 고칩니다.

```python
def add_to_list(item, some_list=None):
    if some_list is None:
        some_list = []
    some_list.append(item)
    return some_list


l1 = add_to_list(0)  # [0]
l2 = add_to_list(1)  # [1]
```

## 옵션

- [`lint.flake8-bugbear.extend-immutable-calls`][lint.flake8-bugbear.extend-immutable-calls]

## 수정 안전성

이 수정은 가변 기본값을 `None`으로 바꾸고 함수 본문에서 초기화하는데, 위에서 설명한 것처럼 이는 사용자가 의도한 것이 아닐 수 있으므로 안전하지 않은 것으로 표시됩니다.

## 참고 자료

- [Python 문서: 기본 인수 값](https://docs.python.org/3/tutorial/controlflow.html#default-argument-values)

[lint.flake8-bugbear.extend-immutable-calls]: ../settings.md#lint_flake8-bugbear_extend-immutable-calls
