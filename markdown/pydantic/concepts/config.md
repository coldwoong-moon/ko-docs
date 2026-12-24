<!-- 원문: https://docs.pydantic.dev/2.14/concepts/config/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

Pydantic의 동작은 [`ConfigDict`](https://docs.pydantic.dev/2.14/api/config/#pydantic.ConfigDict) 클래스에 문서화된 다양한 설정 값을 통해 제어할 수
있습니다. 이 페이지에서는 Pydantic이 지원하는 타입에 설정을 지정하는 방법을
설명합니다.

## Pydantic 모델의 설정

Pydantic 모델에서는 두 가지 방법으로 설정을 지정할 수 있습니다:

* [`model_config`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.BaseModel.model_config) 클래스 어트리뷰트 사용:

    ```python
    from pydantic import BaseModel, ConfigDict, ValidationError


    class Model(BaseModel):
        model_config = ConfigDict(str_max_length=5)  # (1)!

        v: str


    try:
        m = Model(v='abcdef')
    except ValidationError as e:
        print(e)
        """
        1 validation error for Model
        v
          String should have at most 5 characters [type=string_too_long, input_value='abcdef', input_type=str]
        """
    ```

    1. 일반 딕셔너리(즉 `{'str_max_length': 5}`)를 사용할 수도 있습니다.

    !!! note
        Pydantic V1에서는 `Config` 클래스를 사용했습니다. 이는 여전히 지원되지만 **사용 중단**되었습니다.

* 클래스 인자 사용:

    ```python
    from pydantic import BaseModel


    class Model(BaseModel, frozen=True):
        a: str
    ```

  [`model_config`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.BaseModel.model_config) 클래스 어트리뷰트와 달리,
  정적 타입 검사기는 클래스 인자를 인식합니다. `frozen`의 경우 모든 인스턴스 변경이
  타입 검사 에러로 표시됩니다.

## Pydantic 데이터클래스의 설정

[Pydantic 데이터클래스](dataclasses.md)도 설정을 지원합니다(자세한 내용은
[전용 섹션](dataclasses.md#dataclass-config)에서 읽어 보세요).

```python
from pydantic import ConfigDict, ValidationError
from pydantic.dataclasses import dataclass


@dataclass(config=ConfigDict(str_max_length=10, validate_assignment=True))
class User:
    name: str


user = User(name='John Doe')
try:
    user.name = 'x' * 20
except ValidationError as e:
    print(e)
    """
    1 validation error for User
    name
      String should have at most 10 characters [type=string_too_long, input_value='xxxxxxxxxxxxxxxxxxxx', input_type=str]
    """
```

## `TypeAdapter`의 설정

([`TypeAdapter`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.TypeAdapter) 클래스를 사용하는) [타입 어댑터](type_adapter.md)는 `config` 인자를 제공하여
설정을 지원합니다.

```python
from pydantic import ConfigDict, TypeAdapter

ta = TypeAdapter(list[str], config=ConfigDict(coerce_numbers_to_str=True))

print(ta.validate_python([1, 2]))
#> ['1', '2']
```

타입 어댑터가 설정을 지원하는 타입을 직접 감싸는 경우에는 설정을 제공할 수 없으며, 이 경우
[사용 에러](../errors/usage_errors.md)가 발생합니다.
[설정 전파](#configuration-propagation) 규칙도 적용됩니다.

## 지원되는 다른 타입의 설정

[표준 라이브러리 데이터클래스](../../python/library/dataclasses.md#module-dataclasses)나 [`TypedDict`](../../python/library/typing.md#typing.TypedDict) 클래스를 사용한다면,
두 가지 방법으로 설정을 지정할 수 있습니다:

* `__pydantic_config__` 클래스 어트리뷰트 사용:

    ```python
    from dataclasses import dataclass

    from pydantic import ConfigDict


    @dataclass
    class User:
        __pydantic_config__ = ConfigDict(strict=True)

        id: int
        name: str = 'John Doe'
    ```

* [`@with_config`](https://docs.pydantic.dev/2.14/api/config/#pydantic.config.with_config) 데코레이터 사용(이렇게 하면 [`TypedDict`](../../python/library/typing.md#typing.TypedDict)에서
  정적 타입 검사 에러를 피할 수 있습니다):

    ```python
    from typing_extensions import TypedDict

    from pydantic import ConfigDict, with_config


    @with_config(ConfigDict(str_to_lower=True))
    class Model(TypedDict):
        x: str
    ```

## `@validate_call` 데코레이터의 설정

[`@validate_call`](validation_decorator.md)도 사용자 정의 설정을 지원합니다. 자세한 내용은
[전용 섹션](validation_decorator.md#custom-configuration)을 참조하세요.

## 전역적으로 동작 변경하기

Pydantic의 동작을 전역적으로 변경하고 싶다면, 설정은 상속되므로 사용자 정의 설정이 있는
사용자 정의 부모 클래스를 직접 만들 수 있습니다:

```python
from pydantic import BaseModel, ConfigDict


class Parent(BaseModel):
    model_config = ConfigDict(extra='allow')


class Model(Parent):
    x: str


m = Model(x='foo', y='bar')
print(m.model_dump())
#> {'x': 'foo', 'y': 'bar'}
```

서브클래스에 설정을 제공하면 부모 설정과 *병합*됩니다:

```python
from pydantic import BaseModel, ConfigDict


class Parent(BaseModel):
    model_config = ConfigDict(extra='allow', str_to_lower=False)


class Model(Parent):
    model_config = ConfigDict(str_to_lower=True)

    x: str


m = Model(x='FOO', y='bar')
print(m.model_dump())
#> {'x': 'foo', 'y': 'bar'}
print(Model.model_config)
#> {'extra': 'allow', 'str_to_lower': True}
```

!!! warning
    모델이 여러 베이스를 상속하는 경우, 현재 Pydantic은 [MRO]를 따르지
    *않습니다*. 자세한 내용은 [이 이슈](https://github.com/pydantic/pydantic/issues/9992)를 참조하세요.

    [MRO]: https://docs.python.org/3/glossary.html#term-method-resolution-order

## 플러그인 설정

[`plugin_settings`](https://docs.pydantic.dev/2.14/api/config/#pydantic.ConfigDict.plugin_settings) 설정 값은 Pydantic 플러그인(검증에 연결되는 코드로,
보통 검증 동작을 변경하기보다는 관찰하는 도구를 위한 것)에 옵션을 전달합니다. 그 값은 플러그인 이름을 키로 하는
딕셔너리이므로, 특정 플러그인은 자신의 항목만
읽습니다.

현재 사용되는 주요 플러그인은 관측성을 위해 검증을 기록하는 [Logfire](../integrations/logfire.md)의
플러그인입니다. 모델별로 기록할 내용을 조정할 수 있습니다. 예를 들어 특정 모델 하나에 대해서는 실패만
기록할 수 있습니다:

```python
from pydantic import BaseModel


class User(BaseModel, plugin_settings={'logfire': {'record': 'failure'}}):
    name: str
    email: str
```

## 설정 전파

설정을 지원하는 타입을 필드 어노테이션으로 사용할 때, 설정이 전파되지 않을 수 있습니다:

* Pydantic 모델과 데이터클래스의 경우 설정이 전파되지 *않으며*, 각 모델은 자체 "설정 경계"를
  갖습니다:

    ```python
    from pydantic import BaseModel, ConfigDict


    class User(BaseModel):
        name: str


    class Parent(BaseModel):
        user: User

        model_config = ConfigDict(str_to_lower=True)


    print(Parent(user={'name': 'JOHN'}))
    #> user=User(name='JOHN')
    ```

* 표준 라이브러리 타입(데이터클래스와 타입이 지정된 딕셔너리)의 경우, 타입에 자체 설정이 지정되어 있지 않은 한
  설정이 전파됩니다:

    ```python
    from dataclasses import dataclass

    from pydantic import BaseModel, ConfigDict, with_config


    @dataclass
    class UserWithoutConfig:
        name: str


    @dataclass
    @with_config(str_to_lower=False)
    class UserWithConfig:
        name: str


    class Parent(BaseModel):
        user_1: UserWithoutConfig
        user_2: UserWithConfig

        model_config = ConfigDict(str_to_lower=True)


    print(Parent(user_1={'name': 'JOHN'}, user_2={'name': 'JOHN'}))
    #> user_1=UserWithoutConfig(name='john') user_2=UserWithConfig(name='JOHN')
    ```
