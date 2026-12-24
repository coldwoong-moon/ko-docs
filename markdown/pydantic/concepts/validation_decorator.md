<!-- 원문: https://docs.pydantic.dev/2.14/concepts/validation_decorator/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

??? api "API 문서"
    [`pydantic.validate_call_decorator.validate_call`](https://docs.pydantic.dev/2.14/api/validate_call/#pydantic.validate_call_decorator.validate_call)<br>

[`validate_call()`](https://docs.pydantic.dev/2.14/api/validate_call/#pydantic.validate_call) 데코레이터를 사용하면 함수가 호출되기 전에 함수의 어노테이션을 사용하여
함수에 전달된 인자를 구문 분석하고 검증할 수 있습니다.

내부적으로는 모델 생성 및 초기화와 같은 접근 방식을 사용하지만
(자세한 내용은 [검증기](validators.md) 참조), 최소한의 상용구로 코드에 검증을 적용하는 매우 쉬운 방법을
제공합니다.

사용 예:

```python
from pydantic import ValidationError, validate_call


@validate_call
def repeat(s: str, count: int, *, separator: bytes = b'') -> bytes:
    b = s.encode()
    return separator.join(b for _ in range(count))


a = repeat('hello', 3)
print(a)
#> b'hellohellohello'

b = repeat('x', '4', separator=b' ')
print(b)
#> b'x x x x'

try:
    c = repeat('hello', 'wrong')
except ValidationError as exc:
    print(exc)
    """
    1 validation error for repeat
    1
      Input should be a valid integer, unable to parse string as an integer [type=int_parsing, input_value='wrong', input_type=str]
    """
```

## 매개변수 타입

매개변수 타입은 함수의 타입 어노테이션에서 추론되며, 어노테이션이 없으면 [`Any`](../../python/library/typing.md#typing.Any)로 추론됩니다. Pydantic 모델과 [사용자 정의 타입](types.md#custom-types)을 포함하여 [타입](types.md)에 나열된 모든 타입을 검증할 수 있습니다.
Pydantic의 나머지 부분과 마찬가지로, 기본적으로 타입은 실제 함수에 전달되기 전에 데코레이터에 의해 강제 변환됩니다:

```python
from datetime import date

from pydantic import validate_call


@validate_call
def greater_than(d1: date, d2: date, *, include_equal=False) -> date:  # (1)!
    if include_equal:
        return d1 >= d2
    else:
        return d1 > d2


d1 = '2000-01-01'  # (2)!
d2 = date(2001, 1, 1)
greater_than(d1, d2, include_equal=True)
```

1. `include_equal`에는 타입 어노테이션이 없으므로 [`Any`](../../python/library/typing.md#typing.Any)로 추론됩니다.
2. `d1`은 문자열이지만 [`date`](../../python/library/datetime.md#datetime.date) 객체로 변환됩니다.

이러한 타입 강제 변환은 매우 유용할 수 있지만, 혼란스럽거나 원하지 않는 것일 수도 있습니다([모델 데이터 변환](models.md#data-conversion) 참조). [사용자 정의 설정](#custom-configuration)을
사용하여 [엄격 모드](strict_mode.md)를 활성화할 수 있습니다.

!!! note "반환 값 검증하기"
    기본적으로 함수의 반환 값은 검증되지 **않습니다**. 검증하려면 데코레이터의 `validate_return` 인자를
    `True`로 설정하면 됩니다.

## 함수 시그니처

[`validate_call()`](https://docs.pydantic.dev/2.14/api/validate_call/#pydantic.validate_call) 데코레이터는 가능한 모든 [매개변수 구성](../../python/glossary.md#term-parameter)과
이들의 가능한 모든 조합을 사용하는 함수와 함께 동작하도록 설계되었습니다:

* 기본값이 있거나 없는 위치 또는 키워드 매개변수.
* 키워드 전용 매개변수: `*,` 뒤의 매개변수.
* 위치 전용 매개변수: `, /` 앞의 매개변수.
* `*`로 정의된 가변 위치 매개변수(흔히 `*args`).
* `**`로 정의된 가변 키워드 매개변수(흔히 `**kwargs`).

??? example "예제"

    ```python
    from pydantic import validate_call


    @validate_call
    def pos_or_kw(a: int, b: int = 2) -> str:
        return f'a={a} b={b}'


    print(pos_or_kw(1, b=3))
    #> a=1 b=3


    @validate_call
    def kw_only(*, a: int, b: int = 2) -> str:
        return f'a={a} b={b}'


    print(kw_only(a=1))
    #> a=1 b=2
    print(kw_only(a=1, b=3))
    #> a=1 b=3


    @validate_call
    def pos_only(a: int, b: int = 2, /) -> str:
        return f'a={a} b={b}'


    print(pos_only(1))
    #> a=1 b=2


    @validate_call
    def var_args(*args: int) -> str:
        return str(args)


    print(var_args(1))
    #> (1,)
    print(var_args(1, 2, 3))
    #> (1, 2, 3)


    @validate_call
    def var_kwargs(**kwargs: int) -> str:
        return str(kwargs)


    print(var_kwargs(a=1))
    #> {'a': 1}
    print(var_kwargs(a=1, b=2))
    #> {'a': 1, 'b': 2}


    @validate_call
    def armageddon(
        a: int,
        /,
        b: int,
        *c: int,
        d: int,
        e: int = None,
        **f: int,
    ) -> str:
        return f'a={a} b={b} c={c} d={d} e={e} f={f}'


    print(armageddon(1, 2, d=3))
    #> a=1 b=2 c=() d=3 e=None f={}
    print(armageddon(1, 2, 3, 4, 5, 6, d=8, e=9, f=10, spam=11))
    #> a=1 b=2 c=(3, 4, 5, 6) d=8 e=9 f={'f': 10, 'spam': 11}
    ```

!!! note "키워드 매개변수를 위한 [`Unpack`](../../python/library/typing.md#typing.Unpack)"
    [`Unpack`](../../python/library/typing.md#typing.Unpack)과 타입이 지정된 딕셔너리를 사용하여 함수의 가변
    키워드 매개변수에 어노테이션을 지정할 수 있습니다:

    ```python
    from typing_extensions import TypedDict, Unpack

    from pydantic import validate_call


    class Point(TypedDict):
        x: int
        y: int


    @validate_call
    def add_coords(**kwargs: Unpack[Point]) -> int:
        return kwargs['x'] + kwargs['y']


    add_coords(x=1, y=2)
    ```

    참고로 [관련 명세 섹션][related specification section]과 [PEP 692]를 참조하세요.

    *버전 v2.10에서 추가*


    [related specification section]: https://typing.readthedocs.io/en/latest/spec/callables.html#unpack-for-keyword-arguments
    [PEP 692]: https://peps.python.org/pep-0692/

## [`Field()`](https://docs.pydantic.dev/2.14/api/fields/#pydantic.Field) 함수를 사용하여 함수 매개변수 설명하기

[`Field()` 함수](fields.md)를 데코레이터와 함께 사용하여 필드와 검증에 대한 추가 정보를 제공할 수도
있습니다. `default`나 `default_factory` 매개변수를 사용하지 않는다면
[어노테이션 패턴](fields.md#the-annotated-pattern)을 사용하는 것이 좋습니다(타입 검사기가 매개변수를
필수로 추론하도록 하기 위함입니다). 그렇지 않은 경우 [`Field()`](https://docs.pydantic.dev/2.14/api/fields/#pydantic.Field) 함수를
기본값으로 사용할 수 있습니다(역시 매개변수에 기본값이 제공된 것으로 타입 검사기가 생각하게 만들기 위함입니다).

```python
from typing import Annotated

from pydantic import Field, ValidationError, validate_call


@validate_call
def how_many(num: Annotated[int, Field(gt=10)]):
    return num


try:
    how_many(1)
except ValidationError as e:
    print(e)
    """
    1 validation error for how_many
    0
      Input should be greater than 10 [type=greater_than, input_value=1, input_type=int]
    """


@validate_call
def return_value(value: str = Field(default='default value')):
    return value


print(return_value())
#> default value
```

[별칭](fields.md#field-aliases)은 평소처럼 데코레이터와 함께 사용할 수 있습니다:

```python
from typing import Annotated

from pydantic import Field, validate_call


@validate_call
def how_many(num: Annotated[int, Field(gt=10, alias='number')]):
    return num


how_many(number=42)
```

## 원래 함수에 접근하기

데코레이트된 원래 함수는 `raw_function` 어트리뷰트를 사용하여 여전히 접근할 수 있습니다.
이는 어떤 상황에서 입력 인자를 신뢰하고 가장 효율적인 방법으로 함수를 호출하고 싶을 때 유용합니다(아래의 [성능에 대한 참고 사항](#performance) 참조):

```python
from pydantic import validate_call


@validate_call
def repeat(s: str, count: int, *, separator: bytes = b'') -> bytes:
    b = s.encode()
    return separator.join(b for _ in range(count))


a = repeat('hello', 3)
print(a)
#> b'hellohellohello'

b = repeat.raw_function('good bye', 2, separator=b', ')
print(b)
#> b'good bye, good bye'
```

## 비동기 함수

[`validate_call()`](https://docs.pydantic.dev/2.14/api/validate_call/#pydantic.validate_call)은 비동기 함수에도 사용할 수 있습니다:

```python
class Connection:
    async def execute(self, sql, *args):
        return 'testing@example.com'


conn = Connection()
# ignore-above
import asyncio

from pydantic import PositiveInt, ValidationError, validate_call


@validate_call
async def get_user_email(user_id: PositiveInt):
    # `conn` is some fictional connection to a database
    email = await conn.execute('select email from users where id=$1', user_id)
    if email is None:
        raise RuntimeError('user not found')
    else:
        return email


async def main():
    email = await get_user_email(123)
    print(email)
    #> testing@example.com
    try:
        await get_user_email(-4)
    except ValidationError as exc:
        print(exc.errors())
        """
        [
            {
                'type': 'greater_than',
                'loc': (0,),
                'msg': 'Input should be greater than 0',
                'input': -4,
                'ctx': {'gt': 0},
                'url': 'https://errors.pydantic.dev/2/v/greater_than',
            }
        ]
        """


asyncio.run(main())
# requires: `conn.execute()` that will return `'testing@example.com'`
```

## 타입 검사기와의 호환성

[`validate_call()`](https://docs.pydantic.dev/2.14/api/validate_call/#pydantic.validate_call) 데코레이터는 데코레이트된 함수의 시그니처를 유지하므로
(mypy와 pyright 같은) 타입 검사기와 호환되어야 합니다. 그러나 현재 Python 타입 시스템의 한계로 인해
[`raw_function`](#accessing-the-original-function)이나 다른 어트리뷰트는 인식되지 않으며,
(보통 `# type: ignore` 주석으로) 에러를 억제해야 합니다.

## 사용자 정의 설정

Pydantic 모델과 비슷하게, 데코레이터의 `config` 매개변수를 사용하여 사용자 정의 설정을 지정할 수 있습니다:

```python
from pydantic import ConfigDict, ValidationError, validate_call


class Foobar:
    def __init__(self, v: str):
        self.v = v

    def __add__(self, other: 'Foobar') -> str:
        return f'{self} + {other}'

    def __str__(self) -> str:
        return f'Foobar({self.v})'


@validate_call(config=ConfigDict(arbitrary_types_allowed=True))
def add_foobars(a: Foobar, b: Foobar):
    return a + b


c = add_foobars(Foobar('a'), Foobar('b'))
print(c)
#> Foobar(a) + Foobar(b)

try:
    add_foobars(1, 2)
except ValidationError as e:
    print(e)
    """
    2 validation errors for add_foobars
    0
      Input should be an instance of Foobar [type=is_instance_of, input_value=1, input_type=int]
    1
      Input should be an instance of Foobar [type=is_instance_of, input_value=2, input_type=int]
    """
```

## 확장 — 함수를 호출하기 전에 인자 검증하기

경우에 따라 함수의 인자 검증을 함수 호출 자체와 분리하는 것이 도움이 될 수 있습니다.
이는 특정 함수의 비용이 크거나 시간이 오래 걸릴 때 유용할 수 있습니다.

다음은 그러한 패턴에 사용할 수 있는 우회 방법의 예입니다:

```python
from pydantic import validate_call


@validate_call
def validate_foo(a: int, b: int):
    def foo():
        return a + b

    return foo


foo = validate_foo(a=1, b=2)
print(foo())
#> 3
```

## 제한 사항

### 검증 예외

현재 검증에 실패하면 표준 Pydantic [`ValidationError`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.ValidationError)가 발생합니다
(자세한 내용은 [모델 에러 처리](models.md#error-handling) 참조). 이는 필수 인자가 누락된 경우에도 마찬가지이며,
이 경우 Python은 일반적으로 [`TypeError`](../../python/builtins/exceptions.md#TypeError)를 발생시킵니다.

에러는 거부된 인자와 값을 식별합니다. 주변 트레이스 컨텍스트에서도 그러한 세부 정보가 필요하다면,
데코레이트된 호출이 실패할 때 [Logfire](../errors/troubleshooting.md)가 이를 기록할 수
있습니다.

### 성능

우리는 Pydantic의 성능을 최대한 높이기 위해 많은 노력을 기울였습니다. 데코레이트된 함수의 검사는
한 번만 수행되지만, 원래 함수를 사용하는 것과 비교하면 함수를 호출할 때 여전히 성능에 영향이
있습니다.

많은 상황에서 이는 거의 또는 전혀 눈에 띄지 않습니다. 그러나
[`validate_call()`](https://docs.pydantic.dev/2.14/api/validate_call/#pydantic.validate_call)은 강타입 언어의 함수 정의와 동등하거나 이를 대체하는 것이
아니며, 앞으로도 결코 그렇지 않을 것이라는 점에 유의하세요.
