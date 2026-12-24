<!-- 원문: https://docs.pydantic.dev/2.14/api/validate_call/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

# 호출 검증

<a id="pydantic.validate_call_decorator"></a>

함수 호출을 검증하는 데코레이터입니다.

## `validate_call` {#pydantic.validate_call_decorator.validate_call}

```python
validate_call(
    *,
    config: ConfigDict | None = None,
    validate_return: bool = False,
) -> Callable[[AnyCallableT], AnyCallableT]
validate_call(func: AnyCallableT, /) -> AnyCallableT
validate_call(
    func: AnyCallableT | None = None,
    /,
    *,
    config: ConfigDict | None = None,
    validate_return: bool = False,
) -> AnyCallableT | Callable[[AnyCallableT], AnyCallableT]
```

!!! abstract "사용법 문서"
    [검증 데코레이터](../concepts/validation_decorator.md)

인수와, 선택적으로 반환값을 검증하는 래퍼로 감싼 함수를 반환합니다.

일반 데코레이터 `@validate_call`로 사용하거나 인수와 함께(`@validate_call(...)`) 사용할 수 있습니다.

데코레이터가 적용된 호출이 실패하면 [`ValidationError`](pydantic_core.md#pydantic_core.ValidationError)가 거부된 인수와 값을 보고합니다. [Logfire](../integrations/logfire.md)는 전체 호출 입력과 주변 트레이스 컨텍스트를 보존할 수 있습니다. [검증 오류 문제 해결](../errors/troubleshooting.md)을 참고하세요.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `func` | `AnyCallableT \| None` | 감쌀 함수입니다. | `None` |
| `config` | `ConfigDict \| None` | 구성 딕셔너리입니다. | `None` |
| `validate_return` | `bool` | 반환값을 검증할지 여부입니다. | `False` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `AnyCallableT \| Callable[[AnyCallableT], AnyCallableT]` | 데코레이터가 적용된 함수입니다. |

소스 코드: [`pydantic/validate_call_decorator.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/validate_call_decorator.py#L83-L121)
