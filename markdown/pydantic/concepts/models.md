<!-- 원문: https://docs.pydantic.dev/2.14/concepts/models/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

??? api "API 문서"
    [`pydantic.main.BaseModel`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel)<br>

Pydantic에서 스키마를 정의하는 주된 방법 중 하나는 모델을 사용하는 것입니다. 모델은
[`BaseModel`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel)을 상속하고 필드를 어노테이션된 어트리뷰트로 정의하는 단순한 클래스입니다.

모델은 C 같은 언어의 구조체와 비슷하거나, API의 단일 엔드포인트의
요구 사항과 비슷하다고 생각할 수 있습니다.

모델은 Python의 [데이터클래스](../../python/library/dataclasses.md#module-dataclasses)와 많은 유사점을 공유하지만, 검증, 직렬화, JSON 스키마 생성과 관련된
특정 워크플로를 간소화하는 미묘하지만 중요한 차이를 두고 설계되었습니다.
이에 대한 자세한 논의는 문서의 [데이터클래스](dataclasses.md) 섹션에서 찾을 수 있습니다.

신뢰할 수 없는 데이터를 모델에 전달할 수 있으며, 구문 분석과 검증이 끝나면 Pydantic은 결과 모델 인스턴스의 필드가
모델에 정의된 필드 타입을 준수함을 보장합니다.

!!! note "검증(Validation) — *의도적인* 잘못된 명칭"
    <h3>요약(TL;DR)</h3>

    우리는 지정된 타입과 제약 조건을 준수하는 모델(또는 다른 타입)을 인스턴스화하는 과정을 가리켜 "검증"이라는 용어를
    사용합니다. Pydantic이 잘하는 것으로 알려진 이 작업은, 다른 맥락에서는 "검증"이라는 용어가 더 제한적일 수 있지만,
    구어적으로는 "검증"으로 가장 널리 인식됩니다.

    ---

    <h3>긴 버전</h3>

    "검증"이라는 용어를 둘러싼 잠재적 혼란은, 엄밀히 말해 Pydantic의 주된 초점이 "검증(validation)"의
    사전적 정의와 정확히 일치하지는 않는다는 사실에서 비롯됩니다:

    > <h3>validation(검증)</h3>
    > _명사_
    > 무언가의 타당성이나 정확성을 확인하거나 증명하는 행위.

    Pydantic에서 "검증"이라는 용어는 지정된 타입과 제약 조건을 준수하는 모델(또는 다른 타입)을 인스턴스화하는 과정을
    가리킵니다. Pydantic은 입력 데이터가 아니라 출력의 타입과 제약 조건을 보장합니다.
    이 구분은 데이터를 모델 인스턴스로 성공적으로 구문 분석할 수 없을 때 Pydantic의 `ValidationError`가 발생한다는 점을
    고려하면 분명해집니다.

    이 구분은 처음에는 미묘해 보일 수 있지만 실질적인 의미가 있습니다.
    경우에 따라 "검증"은 단순한 모델 생성을 넘어 데이터의 복사와 강제 변환을 포함할 수 있습니다.
    여기에는 원래 입력 데이터를 변경하지 않고 새 타입으로 강제 변환하기 위해 생성자에 전달된 인자를 복사하는 것이
    포함될 수 있습니다. 사용 방식에 미치는 영향을 더 깊이 이해하려면
    아래의 [데이터 변환](#data-conversion)과 [어트리뷰트 복사](#attribute-copies) 섹션을 참조하세요.

    본질적으로 Pydantic의 주된 목표는 처리 후("검증"이라고 부르는)의 결과 구조가 적용된 타입 힌트를 정확히 준수하도록
    보장하는 것입니다. "검증"이 이 과정을 가리키는 구어적 용어로 널리 채택되었으므로, 우리 문서에서는
    이 용어를 일관되게 사용합니다.

    "parse(구문 분석)"와 "validation(검증)"이라는 용어는 이전에는 서로 바꿔 사용되었지만, 앞으로는 "validate(검증)"만 사용하고
    "parse(구문 분석)"는 [JSON 구문 분석](json.md)과 관련된 논의에만 한정하여 사용하는 것을 목표로 합니다.

## 기본 모델 사용법

!!! note

    Pydantic은 모델을 정의할 때 기존 Python 타이핑 구성 요소에 크게 의존합니다. 이에 익숙하지 않다면 다음 자료가
    유용할 수 있습니다:

    * [타입 시스템 가이드](https://typing.readthedocs.io/en/latest/guides/index.html)
    * [mypy 문서](https://mypy.readthedocs.io/en/latest/)

```python {group="basic-model"}
from pydantic import BaseModel, ConfigDict


class User(BaseModel):
    id: int
    name: str = 'Jane Doe'

    model_config = ConfigDict(str_max_length=10)  # (1)!
```

1. Pydantic 모델은 다양한 [설정 값](config.md)을 지원합니다
   (사용 가능한 설정 값은 [여기](https://docs.pydantic.dev/2.14/api/config/#pydantic.ConfigDict)를 참조하세요).

이 예제에서 `User`는 두 개의 필드가 있는 모델입니다:

* `id`는 정수이며([`int`](../../python/builtins/functions.md#int) 타입을 사용하여 정의됨) 필수입니다
* `name`은 문자열이며([`str`](../../python/builtins/stdtypes.md#str) 타입을 사용하여 정의됨) 필수가 아닙니다(기본값이 있습니다).

지원되는 타입에 대한 자세한 내용은 [타입](types.md) 문서에서 설명합니다.

필드는 [`Field()`](https://docs.pydantic.dev/2.14/api/fields/#pydantic.Field) 함수를 사용하여 여러 가지 방법으로 사용자 정의할 수 있습니다.
자세한 내용은 [필드 문서](fields.md)를 참조하세요.

그런 다음 모델을 인스턴스화할 수 있습니다:

```python {group="basic-model"}
user = User(id='123')
```

`user`는 `User`의 인스턴스입니다. 객체를 초기화하면 모든 구문 분석과 검증이 수행됩니다.
[`ValidationError`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.ValidationError) 예외가 발생하지 않으면
결과 모델 인스턴스가 유효하다는 것을 알 수 있습니다.

모델의 필드는 `user` 객체의 일반 어트리뷰트로 접근할 수 있습니다:

```python {group="basic-model"}
assert user.name == 'Jane Doe'  # (1)!
assert user.id == 123  # (2)!
assert isinstance(user.id, int)
```

1. `user`를 초기화할 때 `name`이 설정되지 않았으므로 기본값이 사용되었습니다.
   [`model_fields_set`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.BaseModel.model_fields_set) 어트리뷰트를 검사하면
   인스턴스화할 때 명시적으로 설정된 필드 이름을 확인할 수 있습니다.
2. 문자열 `'123'`이 정수로 강제 변환되어 값이 `123`이 되었다는 점에 유의하세요.
   Pydantic의 강제 변환 로직에 대한 자세한 내용은 [데이터 변환](#data-conversion) 섹션에서 찾을 수 있습니다.

모델 인스턴스는 [`model_dump()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.BaseModel.model_dump) 메서드를 사용하여 직렬화할 수 있습니다:

```python {group="basic-model"}
assert user.model_dump() == {'id': 123, 'name': 'Jane Doe'}
```

인스턴스에 [dict](../../python/builtins/stdtypes.md#dict)를 호출해도 딕셔너리를 얻을 수 있지만, 중첩된 필드는 재귀적으로 딕셔너리로
변환되지 않습니다. [`model_dump()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.BaseModel.model_dump)는 직렬화 결과를 사용자 정의하기 위한
수많은 인자도 제공합니다.

기본적으로 모델은 가변이며, 어트리뷰트 대입을 통해 필드 값을 변경할 수 있습니다:

```python {group="basic-model"}
user.id = 321
assert user.id == 321
```

!!! warning
    모델을 정의할 때 필드 이름과 타입 어노테이션 사이의 이름 충돌에 주의하세요.

    예를 들어, 다음은 예상대로 동작하지 않고 검증 에러를 일으킵니다:

    ```python {test="skip" lint="skip" upgrade="skip"}
    from typing import Optional

    from pydantic import BaseModel


    class Boo(BaseModel):
        int: Optional[int] = None


    m = Boo(int=123)  # Will fail to validate.
    ```

    Python이 [어노테이션된 대입문](../../python/reference/simple_stmts.md#annassign)을 평가하는 방식 때문에, 이 문장은 `int: None = None`과 동등하며, 따라서
    검증 에러로 이어집니다.

### 모델 메서드와 프로퍼티

위의 예제는 모델이 할 수 있는 일의 빙산의 일각만 보여 줍니다.
모델 클래스에는 다음 메서드와 어트리뷰트가 있습니다:

* [`model_validate()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_validate): 주어진 객체를 Pydantic 모델에 대해 검증합니다. [데이터 검증하기](#validating-data)를 참조하세요.
* [`model_validate_json()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_validate_json): 주어진 JSON 데이터를 Pydantic 모델에 대해 검증합니다.
    [데이터 검증하기](#validating-data)를 참조하세요.
* [`model_construct()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_construct): 검증을 실행하지 않고 모델을 만듭니다.
    [검증 없이 모델 만들기](#creating-models-without-validation)를 참조하세요.
* [`model_dump()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_dump): 모델의 필드와 값의 딕셔너리를 반환합니다.
    [직렬화](serialization.md#python-mode)를 참조하세요.
* [`model_dump_json()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_dump_json): [`model_dump()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_dump)의 JSON 문자열 표현을 반환합니다. [직렬화](serialization.md#json-mode)를 참조하세요.
* [`model_copy()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_copy): 모델의 복사본(기본적으로 얕은 복사본)을 반환합니다.
    [모델 복사](#model-copy)를 참조하세요.
* [`model_json_schema()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_json_schema): 모델의 JSON 스키마를 나타내는 JSON화 가능한 딕셔너리를 반환합니다. [JSON 스키마](json_schema.md)를 참조하세요.
* [`model_fields`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_fields): 필드 이름과 그 정의([`FieldInfo`](https://docs.pydantic.dev/2.14/api/fields/#pydantic.fields.FieldInfo) 인스턴스) 사이의 매핑.
* [`model_computed_fields`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_computed_fields): 계산된 필드 이름과 그 정의([`ComputedFieldInfo`](https://docs.pydantic.dev/2.14/api/fields/#pydantic.fields.ComputedFieldInfo) 인스턴스) 사이의 매핑.
* [`model_parametrized_name()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_parametrized_name): 제네릭 클래스의 매개변수화에 대한 클래스 이름을 계산합니다.
* [`model_post_init()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_post_init): 모델이 인스턴스화되고 모든 필드 검증기가 적용된 후 추가 작업을 수행합니다.
* [`model_rebuild()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_rebuild): 모델 스키마를 다시 빌드하며, 재귀적인 제네릭 모델을 만드는 것도 지원합니다.
    [모델 스키마 다시 빌드하기](#rebuilding-model-schema)를 참조하세요.

모델 인스턴스에는 다음 어트리뷰트가 있습니다:

* [`model_extra`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_extra): 검증 중에 설정된 추가 필드.
* [`model_fields_set`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_fields_set): 모델이 초기화될 때 명시적으로 제공된 필드의 집합.

!!! note
    메서드와 어트리뷰트의 전체 목록을 포함한 클래스 정의는 [`BaseModel`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel)의 API 문서를 참조하세요.

!!! tip
    Pydantic V1에서 변경된 사항에 대한 자세한 내용은 [마이그레이션 가이드](../migration.md)의
    [`pydantic.BaseModel`의 변경 사항](../migration.md#changes-to-pydanticbasemodel)을 참조하세요.

## 데이터 변환

Pydantic은 입력 데이터가 모델 필드 타입을 준수하도록 강제로 캐스팅할 수 있으며,
경우에 따라 정보가 손실될 수 있습니다.
예를 들면 다음과 같습니다:

```python
from pydantic import BaseModel


class Model(BaseModel):
    a: int
    b: float
    c: str


print(Model(a=3.000, b='2.72', c=b'binary data').model_dump())
#> {'a': 3, 'b': 2.72, 'c': 'binary data'}
```

이는 Pydantic의 의도적인 결정이며, 많은 경우 가장 유용한 접근 방식입니다. 이 주제에 대한 더 긴 논의는
[이 이슈](https://github.com/pydantic/pydantic/issues/578)를 참조하세요.

그럼에도 Pydantic은 데이터 변환을 수행하지 않는 [엄격 모드](strict_mode.md)를 제공합니다.
값은 선언된 필드 타입과 같은 타입이어야 합니다.

컬렉션의 경우에도 마찬가지입니다. 대부분의 경우 추상 컨테이너 클래스를 사용하지 말고
[`list`](../../python/builtins/stdtypes.md#list) 같은 구체적인 타입을 사용해야 합니다:

```python
from pydantic import BaseModel


class Model(BaseModel):
    items: list[int]  # (1)!


print(Model(items=(1, 2, 3)))
#> items=[1, 2, 3]
```

1. 이 경우 리스트와 튜플을 모두 허용하기 위해 추상 [`Sequence`](../../python/library/collections.abc.md#collections.abc.Sequence) 타입을 사용하고 싶을 수
   있습니다. 하지만 Pydantic이 튜플 입력을 리스트로 변환해 주므로,
   대부분의 경우 그럴 필요가 없습니다.

게다가 이러한 추상 타입을 사용하면 [검증 성능이 저하](performance.md#sequence-vs-list-or-tuple-with-mapping-vs-dict)될 수도 있으며, 일반적으로 구체적인 컨테이너 타입을 사용하면
불필요한 검사를 피할 수 있습니다.

<!-- old anchor added for backwards compatibility -->
<!-- markdownlint-disable-next-line no-empty-links -->
[](){#extra-fields}

## 추가 데이터

기본적으로 Pydantic 모델은 **추가 데이터를 제공해도 에러를 발생시키지 않으며**, 이러한 값은 단순히 무시됩니다:

```python
from pydantic import BaseModel


class Model(BaseModel):
    x: int


m = Model(x=1, y='a')
assert m.model_dump() == {'x': 1}
```

[`extra`](https://docs.pydantic.dev/2.14/api/config/#pydantic.ConfigDict.extra) 설정 값을 사용하여 이 동작을 제어할 수 있습니다:

```python
from pydantic import BaseModel, ConfigDict


class Model(BaseModel):
    x: int

    model_config = ConfigDict(extra='allow')


m = Model(x=1, y='a')  # (1)!
assert m.model_dump() == {'x': 1, 'y': 'a'}
assert m.__pydantic_extra__ == {'y': 'a'}
```

1. [`extra`](https://docs.pydantic.dev/2.14/api/config/#pydantic.ConfigDict.extra)가 `'forbid'`로 설정되었다면 이는 실패합니다.

이 설정은 세 가지 값을 가질 수 있습니다:

* `'ignore'`: 추가 데이터 제공이 무시됩니다(기본값).
* `'forbid'`: 추가 데이터 제공이 허용되지 않습니다.
* `'allow'`: 추가 데이터 제공이 허용되며 `__pydantic_extra__` 딕셔너리 어트리뷰트에 저장됩니다.
  `__pydantic_extra__`에 명시적으로 어노테이션을 지정하여 추가 필드에 대한 검증을 제공할 수 있습니다.

[검증 메서드](#validating-data)(예: [`model_validate()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_validate))에는 해당 검증 호출에 대해
모델의 `extra` 설정 값을 재정의하는 선택적 `extra` 인자가 있습니다.

필드를 채우는 데 사용되지 않는 모든 키는 추가 데이터로 간주됩니다. 여기에는 우선순위가 더 높은 별칭이 제공되어
결국 사용되지 않은 필드의 [별칭](alias.md#aliaspath-and-aliaschoices)과 일치하는 키도 포함됩니다:

```python
from pydantic import AliasChoices, BaseModel, ConfigDict, Field


class User(BaseModel):
    model_config = ConfigDict(extra='allow')

    name: str = Field(validation_alias=AliasChoices('first_name', 'fname'))


user = User.model_validate({'fname': 'J', 'first_name': 'John'})
print(user.name)
#> John
print(user.__pydantic_extra__)
#> {'fname': 'J'}
```

추가 데이터는 모든 필드 다음에 검증됩니다([필드 순서](#field-ordering) 참조).

Pydantic 데이터클래스도 추가 데이터를 지원합니다([데이터클래스 설정](dataclasses.md#dataclass-config) 섹션 참조).

자세한 내용은 [`extra`](https://docs.pydantic.dev/2.14/api/config/#pydantic.ConfigDict.extra) API 문서를 참조하세요.

## 중첩 모델

모델 자체를 어노테이션의 타입으로 사용하여 더 복잡한 계층적 데이터 구조를 정의할 수 있습니다.

```python
from pydantic import BaseModel


class Foo(BaseModel):
    count: int
    size: float | None = None


class Bar(BaseModel):
    apple: str = 'x'
    banana: str = 'y'


class Spam(BaseModel):
    foo: Foo
    bars: list[Bar]


m = Spam(foo={'count': 4}, bars=[{'apple': 'x1'}, {'apple': 'x2'}])
print(m)
"""
foo=Foo(count=4, size=None) bars=[Bar(apple='x1', banana='y'), Bar(apple='x2', banana='y')]
"""
print(m.model_dump())
"""
{
    'foo': {'count': 4, 'size': None},
    'bars': [{'apple': 'x1', 'banana': 'y'}, {'apple': 'x2', 'banana': 'y'}],
}
"""
```

### 순환 참조

자기 자신을 참조하는 재귀 모델로 작업할 때 검증 입력에서 순환 참조를 마주칠 수 있습니다.
예를 들어, 어트리뷰트에서 역참조가 있는 ORM 인스턴스를 검증할 때 이런 일이
발생할 수 있습니다.

순환 참조가 있는 데이터를 검증하려고 시도하는 동안 [`RecursionError`](../../python/builtins/exceptions.md#RecursionError)를 발생시키는 대신, Pydantic은 순환 참조를
감지하여 적절한 [`ValidationError`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.ValidationError)를 발생시킬 수 있습니다:

=== "Python 3.10 이상"

    ```python
    from pydantic import BaseModel, ValidationError


    class ModelA(BaseModel):
        b: 'ModelB | None' = None  # (1)!


    class ModelB(BaseModel):
        a: ModelA | None = None


    cyclic_data = {}
    cyclic_data['a'] = {'b': cyclic_data}
    print(cyclic_data)
    #> {'a': {'b': {...}}}

    try:
        ModelB.model_validate(cyclic_data)
    except ValidationError as exc:
        print(exc)
        """
        1 validation error for ModelB
        a.b
          Recursion error - cyclic reference detected [type=recursion_loop, input_value={'a': {'b': {...}}}, input_type=dict]
        """
    ```

    1. `ModelB`가 아직 정의되지 않았으므로 [전방 어노테이션](forward_annotations.md)을 사용해야 합니다.

=== "Python 3.14 이상"

    ```python {requires="3.14" lint="skip"}
    from pydantic import BaseModel, ValidationError


    class ModelA(BaseModel):
        b: ModelB | None = None


    class ModelB(BaseModel):
        a: ModelA | None = None


    cyclic_data = {}
    cyclic_data['a'] = {'b': cyclic_data}
    print(cyclic_data)
    #> {'a': {'b': {...}}}

    try:
        ModelB.model_validate(cyclic_data)
    except ValidationError as exc:
        print(exc)
        """
        1 validation error for ModelB
        a.b
          Recursion error - cyclic reference detected [type=recursion_loop, input_value={'a': {'b': {...}}}, input_type=dict]
        """
    ```

함께 보기: 검증과 직렬화 중에 이러한 순환 참조를 처리하는 방법을 보여 주는 [순환 참조 예제](../examples/cyclic_references.md)와,
별도의 모듈에서 서로 참조하는 모델에 대한 [순환 임포트](forward_annotations.md#cyclic-imports)
섹션.

## 모델 스키마 다시 빌드하기

코드에서 모델 클래스를 정의하면 Pydantic은 클래스 본문을 분석하여 검증과 직렬화를 수행하는 데 필요한 다양한 정보를
수집하고 이를 코어 스키마에 모읍니다. 특히 모델의 타입 어노테이션을 평가하여 각 필드의
유효한 타입을 파악합니다(자세한 내용은 [아키텍처](../internals/architecture.md) 문서에서 찾을 수 있습니다).
하지만 어노테이션이 모델 클래스가 만들어지는 시점에 정의되지 않은 심볼을 참조하는 경우가 있을 수 있습니다.
이 문제를 우회하려면 [`model_rebuild()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_rebuild) 메서드를 사용할 수 있습니다:

```python
from pydantic import BaseModel, PydanticUserError


class Foo(BaseModel):
    x: 'Bar'  # (1)!


try:
    Foo.model_json_schema()
except PydanticUserError as e:
    print(e)
    """
    `Foo` is not fully defined; you should define `Bar`, then call `Foo.model_rebuild()`.

    For further information visit https://errors.pydantic.dev/2/u/class-not-fully-defined
    """


class Bar(BaseModel):
    pass


Foo.model_rebuild()
print(Foo.model_json_schema())
"""
{
    '$defs': {'Bar': {'properties': {}, 'title': 'Bar', 'type': 'object'}},
    'properties': {'x': {'$ref': '#/$defs/Bar'}},
    'required': ['x'],
    'title': 'Foo',
    'type': 'object',
}
"""
```

1. `Foo` 클래스가 만들어질 때 `Bar`는 아직 정의되지 않았습니다. 이런 이유로
    [전방 어노테이션](forward_annotations.md)을 사용합니다.

Pydantic은 이것이 언제 필요한지 자동으로 판단하고 수행되지 않았으면 에러를 발생시키려고 시도하지만, 재귀 모델이나
제네릭을 다룰 때는 [`model_rebuild()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_rebuild)를 미리 호출하는 것이 좋을 수 있습니다.

V2에서는 [`model_rebuild()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_rebuild)가 V1의 `update_forward_refs()`를 대체했습니다. 새 동작에는 약간의 차이가 있습니다.
가장 큰 변화는 가장 바깥쪽 모델에서 [`model_rebuild()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_rebuild)를 호출하면 전체 모델(중첩 모델을 포함한 전부)의
검증에 사용되는 코어 스키마를 빌드한다는 것입니다. 따라서 [`model_rebuild()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_rebuild)를 호출하기 전에 모든 수준의 모든 타입이 준비되어 있어야 합니다.

## 데이터 검증하기

Pydantic은 *Python*, *JSON*, *문자열(strings)*의 세 가지 모드로 데이터를 검증할 수 있습니다.

*Python* 모드는 다음을 사용할 때 사용됩니다:

* `__init__()` 모델 생성자. 필드 값은 키워드 인자를 사용하여 제공해야 합니다.
* [`model_validate()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_validate): 데이터를 딕셔너리 또는 모델 인스턴스로 제공할 수
  있습니다(기본적으로 인스턴스는 유효하다고 가정합니다. [`revalidate_instances`](https://docs.pydantic.dev/2.14/api/config/#pydantic.ConfigDict.revalidate_instances)
  설정을 참조하세요). 명시적으로 활성화하면 [임의의 객체](#arbitrary-class-instances)도 제공할 수 있습니다.

*JSON* 모드와 *문자열* 모드는 전용 메서드로 사용할 수 있습니다:

* [`model_validate_json()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_validate_json): 데이터를 JSON 문자열 또는 `bytes` 객체로 검증합니다.
  들어오는 데이터가 JSON 페이로드라면, (데이터를 딕셔너리로 직접 구문 분석하는 대신) 이 방법이 일반적으로 더 빠른 것으로 간주됩니다.
  JSON 구문 분석에 대한 자세한 내용은 [JSON](json.md) 문서를 참조하세요.
* [`model_validate_strings()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_validate_strings): 데이터를 문자열 키와 값을 갖는 딕셔너리(중첩 가능)로
  검증하며, 해당 문자열이 올바른 타입으로 강제 변환될 수 있도록 JSON 모드로 데이터를 검증합니다.

모델 생성자를 사용하는 것과 비교하면, `model_validate_*()` 메서드를 사용할 때는 여러 검증 매개변수를 제어할 수 있습니다
([엄격성](strict_mode.md), [추가 데이터](#extra-data), [검증 컨텍스트](validators.md#validation-context) 등).

!!! note
    관련된 타입과 모델 설정에 따라 *Python* 모드와 *JSON* 모드의 검증 동작이 다를 수 있습니다(예: [엄격성](strict_mode.md)).
    JSON이 아닌 소스에서 오는 데이터가 있지만 *JSON* 모드에서 얻는 것과 같은 검증 동작과 에러를 원한다면, 현재로서는
    데이터를 JSON으로 덤프하거나(예: [`json.dumps()`](../../python/library/json.md#json.dumps) 사용), 데이터가 문자열 키와 값을 갖는 (중첩될 수 있는)
    딕셔너리 형태라면 [`model_validate_strings()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_validate_strings)를 사용하는 것이 좋습니다. 이 기능의 진행 상황은
    [이 이슈](https://github.com/pydantic/pydantic/issues/11154)에서 추적할 수 있습니다.

```python
from datetime import datetime

from pydantic import BaseModel, ValidationError


class User(BaseModel):
    id: int
    name: str = 'John Doe'
    signup_ts: datetime | None = None


m = User.model_validate({'id': 123, 'name': 'James'})
print(m)
#> id=123 name='James' signup_ts=None

try:
    m = User.model_validate_json('{"id": 123, "name": 123}')
except ValidationError as e:
    print(e)
    """
    1 validation error for User
    name
      Input should be a valid string [type=string_type, input_value=123, input_type=int]
    """

m = User.model_validate_strings({'id': '123', 'name': 'James'})
print(m)
#> id=123 name='James' signup_ts=None

m = User.model_validate_strings(
    {'id': '123', 'name': 'James', 'signup_ts': '2024-04-01T12:00:00'}
)
print(m)
#> id=123 name='James' signup_ts=datetime.datetime(2024, 4, 1, 12, 0)

try:
    m = User.model_validate_strings(
        {'id': '123', 'name': 'James', 'signup_ts': '2024-04-01'}, strict=True
    )
except ValidationError as e:
    print(e)
    """
    1 validation error for User
    signup_ts
      Input should be a valid datetime, invalid datetime separator, expected `T`, `t`, `_` or space [type=datetime_parsing, input_value='2024-04-01', input_type=str]
    """
```

### 검증 없이 모델 만들기

Pydantic은 **검증 없이** 모델을 만들 수 있는 [`model_construct()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_construct) 메서드도 제공합니다.
이는 적어도 다음과 같은 경우에 유용할 수 있습니다:

* 이미 유효하다고 알려진 복잡한 데이터로 작업할 때(성능상의 이유로)
* 하나 이상의 검증기 함수가 멱등적이지 않을 때
* 하나 이상의 검증기 함수에 트리거하고 싶지 않은 부작용이 있을 때.

!!! warning
    [`model_construct()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_construct)는 어떤 검증도 수행하지 않으므로 유효하지 않은 모델을
    만들 수 있습니다. **[`model_construct()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_construct) 메서드는 이미 검증되었거나
    확실히 신뢰할 수 있는 데이터에만 사용해야 합니다.**

!!! note
    Pydantic V2에서는 (직접 인스턴스화하거나 `model_validate*` 메서드를 사용하는) 검증과
    [`model_construct()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_construct) 사이의 성능 차이가 상당히 줄었습니다.
    단순한 모델의 경우 검증을 사용하는 편이 더 빠를 수도 있습니다. 성능상의 이유로 [`model_construct()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_construct)를
    사용하고 있다면, 실제로 더 빠르다고 가정하기 전에 사용 사례를 프로파일링해 보는 것이 좋습니다.

[루트 모델](#rootmodel-and-custom-root-types)의 경우, 루트 값을 키워드 인자를 사용하는 대신 위치 인자로
[`model_construct()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_construct)에 전달할 수 있습니다.

다음은 [`model_construct()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_construct)의 동작에 대한 몇 가지 추가 참고 사항입니다:

* "검증을 수행하지 않는다"는 것에는 딕셔너리를 모델 인스턴스로 변환하는 것도 포함됩니다. 따라서 모델 타입을 참조하는
  필드가 있다면 내부 딕셔너리를 직접 모델로 변환해야 합니다.
* 기본값이 있는 필드에 키워드 인자를 전달하지 않아도 기본값은 여전히 사용됩니다.
* 비공개 어트리뷰트가 있는 모델의 경우, `__pydantic_private__` 딕셔너리는 검증을 거쳐 모델을 만들 때와
  똑같이 채워집니다.
* 사용자 정의 `__init__` 메서드가 정의되어 있더라도, 모델이나 그 부모 클래스의 `__init__` 메서드는 호출되지 않습니다.

!!! note "[`model_construct()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_construct)의 [추가 데이터](#extra-data) 동작"

    * [`extra`](https://docs.pydantic.dev/2.14/api/config/#pydantic.ConfigDict.extra)가 `'allow'`로 설정된 모델의 경우, 필드에 해당하지 않는 데이터는
    `__pydantic_extra__` 딕셔너리에 올바르게 저장되고 모델의 `__dict__` 어트리뷰트에 저장됩니다.
    * [`extra`](https://docs.pydantic.dev/2.14/api/config/#pydantic.ConfigDict.extra)가 `'ignore'`로 설정된 모델의 경우, 필드에 해당하지 않는 데이터는 무시됩니다. 즉,
    인스턴스의 `__pydantic_extra__`나 `__dict__`에 저장되지 않습니다.
    * 검증을 거쳐 모델을 인스턴스화할 때와 달리, [`extra`](https://docs.pydantic.dev/2.14/api/config/#pydantic.ConfigDict.extra)가 `'forbid'`로 설정된 상태에서 [`model_construct()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_construct)를 호출하면 필드에 해당하지 않는 데이터가 있어도 에러가 발생하지 않습니다. 해당 입력 데이터는 단순히 무시됩니다.

### 사용자 정의 `__init__()` 정의하기

Pydantic은 Pydantic 모델의 기본 `__init__()` 구현을 제공하며, 이는 모델 생성자를 사용할 때*만* 호출됩니다
(`model_validate_*()` 메서드에서는 호출되지 않습니다). 이 구현은 검증을 `pydantic-core`에 위임합니다.

하지만 모델에 사용자 정의 `__init__()`를 정의할 수 있습니다. 이 경우 모든 [검증 메서드](#validating-data)에서
검증을 수행하지 않고 무조건 호출됩니다(따라서 구현에서 `super().__init__(**kwargs)`를 호출해야 합니다).

모든 검증 매개변수([엄격성](strict_mode.md),
[추가 데이터 동작](#extra-data), [검증 컨텍스트](validators.md#validation-context))가 유실되므로 사용자 정의 `__init__()`를 정의하는 것은
권장하지 않습니다. 모델이 초기화된 후 작업을 수행해야 한다면, *after* [필드](validators.md#field-after-validator) 또는
[모델](validators.md#model-after-validator) 검증기를 사용하거나 [`model_post_init()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_post_init) 구현을 정의할 수 있습니다:

```python
import logging
from typing import Any

from pydantic import BaseModel


class MyModel(BaseModel):
    id: int

    def model_post_init(self, context: Any) -> None:
        logging.info("Model initialized with id %d", self.id)
```

## 에러 처리

Pydantic은 검증 중인 데이터에서 에러를 발견할 때마다 [`ValidationError`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.ValidationError) 예외를 발생시킵니다.

발견된 에러의 수와 관계없이 하나의 예외가 발생하며, 그 검증 에러에는 모든 에러와
에러가 어떻게 발생했는지에 대한 정보가 담깁니다.

표준 에러와 사용자 정의 에러에 대한 자세한 내용은 [에러 처리](../errors/errors.md)를 참조하세요.

예시는 다음과 같습니다:

```python
from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    list_of_ints: list[int]
    a_float: float


data = {
    'list_of_ints': ['1', 2, 'bad'],
    'a_float': 'not a float',
}

try:
    Model(**data)
except ValidationError as e:
    print(e)
    """
    2 validation errors for Model
    list_of_ints.2
      Input should be a valid integer, unable to parse string as an integer [type=int_parsing, input_value='bad', input_type=str]
    a_float
      Input should be a valid number, unable to parse string as a number [type=float_parsing, input_value='not a float', input_type=str]
    """
```

이와 같은 예제에서는 문제가 되는 `data`가 바로 코드 안에 있습니다.
[`ValidationError`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.ValidationError)에는 실패한 각 위치에서 거부된 값이 포함되지만,
실행 중인 애플리케이션에서는 해당 요청이나 작업의 맥락 안에서 그러한 세부 정보가 필요할 수도
있습니다. [Logfire는 실패한 검증을 기록](../errors/troubleshooting.md)하며 두 가지를 모두 담습니다.

## 임의의 클래스 인스턴스

(이전 명칭: "ORM Mode"/`from_orm()`).

[`model_validate()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_validate) 메서드를 사용할 때, Pydantic은 필드 이름에 해당하는
객체의 어트리뷰트를 가져와서 임의의 객체를 검증할 수도 있습니다. 이 기능의 일반적인 용도 중 하나는
객체 관계 매핑(ORM)과의 통합입니다.

이 기능은 [`from_attributes`](https://docs.pydantic.dev/2.14/api/config/#pydantic.config.ConfigDict.from_attributes) 설정 값을 설정하거나
[`model_validate()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_validate)의 `from_attributes` 매개변수를 사용하여 수동으로 활성화해야 합니다.

여기의 예제는 [SQLAlchemy](https://www.sqlalchemy.org/)를 사용하지만, 같은 접근 방식이 모든 ORM에서 동작합니다.

```python
from typing import Annotated

from sqlalchemy import ARRAY, String
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

from pydantic import BaseModel, ConfigDict, StringConstraints


class Base(DeclarativeBase):
    pass


class CompanyOrm(Base):
    __tablename__ = 'companies'

    id: Mapped[int] = mapped_column(primary_key=True, nullable=False)
    public_key: Mapped[str] = mapped_column(
        String(20), index=True, nullable=False, unique=True
    )
    domains: Mapped[list[str]] = mapped_column(ARRAY(String(255)))


class CompanyModel(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    public_key: Annotated[str, StringConstraints(max_length=20)]
    domains: list[Annotated[str, StringConstraints(max_length=255)]]


co_orm = CompanyOrm(
    id=123,
    public_key='foobar',
    domains=['example.com', 'foobar.com'],
)
print(co_orm)
#> <__main__.CompanyOrm object at 0x0123456789ab>
co_model = CompanyModel.model_validate(co_orm)
print(co_model)
#> id=123 public_key='foobar' domains=['example.com', 'foobar.com']
```

### 중첩 어트리뷰트

어트리뷰트를 사용하여 모델을 검증할 때, 모델 인스턴스는 최상위 어트리뷰트와 더 깊이 중첩된 어트리뷰트
모두에서 적절히 만들어집니다.

다음은 이 원리를 보여 주는 예제입니다:

```python
from pydantic import BaseModel, ConfigDict


class PetCls:
    def __init__(self, *, name: str) -> None:
        self.name = name


class PersonCls:
    def __init__(self, *, name: str, pets: list[PetCls]) -> None:
        self.name = name
        self.pets = pets


class Pet(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    name: str


class Person(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    name: str
    pets: list[Pet]


bones = PetCls(name='Bones')
orion = PetCls(name='Orion')
anna = PersonCls(name='Anna', pets=[bones, orion])
anna_model = Person.model_validate(anna)
print(anna_model)
#> name='Anna' pets=[Pet(name='Bones'), Pet(name='Orion')]
```

## 모델 복사

??? api "API 문서"
    [`pydantic.main.BaseModel.model_copy`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_copy)<br>

[`model_copy()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.BaseModel.model_copy) 메서드를 사용하면 모델을 복제할 수 있으며(검증되지 *않는* 선택적 업데이트 포함),
이는 고정된(frozen) 모델로 작업할 때 특히 유용합니다.

```python
from pydantic import BaseModel


class BarModel(BaseModel):
    whatever: int


class FooBarModel(BaseModel):
    banana: float
    foo: str
    bar: BarModel


m = FooBarModel(banana=3.14, foo='hello', bar={'whatever': 123})

print(m.model_copy(update={'banana': 0}))
#> banana=0 foo='hello' bar=BarModel(whatever=123)

# normal copy gives the same object reference for bar:
print(id(m.bar) == id(m.model_copy().bar))
#> True
# deep copy gives a new object reference for `bar`:
print(id(m.bar) == id(m.model_copy(deep=True).bar))
#> False
```

## 제네릭 모델

Pydantic은 공통 모델 구조를 더 쉽게 재사용할 수 있도록 제네릭 모델 생성을 지원합니다. 새로운
[타입 매개변수 구문](../../python/reference/compound_stmts.md#type-params)(Python 3.12에서 [PEP 695](https://peps.python.org/pep-0695/)로 도입됨)과
이전 구문이 모두 지원됩니다(자세한 내용은
[Python 문서](https://docs.python.org/3/library/typing.html#building-generic-types-and-type-aliases)를
참조하세요).

다음은 제네릭 Pydantic 모델을 사용하여 쉽게 재사용할 수 있는 HTTP 응답 페이로드 래퍼를 만드는 예제입니다:

<!-- TODO: tabs should be auto-generated if using Ruff (https://github.com/pydantic/pydantic/issues/10083) -->

=== "Python 3.10 이상"

    ```python {upgrade="skip"}
    from typing import Generic, TypeVar

    from pydantic import BaseModel, ValidationError

    DataT = TypeVar('DataT')  # (1)!


    class DataModel(BaseModel):
        number: int


    class Response(BaseModel, Generic[DataT]):  # (2)!
        data: DataT  # (3)!


    print(Response[int](data=1))
    #> data=1
    print(Response[str](data='value'))
    #> data='value'
    print(Response[str](data='value').model_dump())
    #> {'data': 'value'}

    data = DataModel(number=1)
    print(Response[DataModel](data=data).model_dump())
    #> {'data': {'number': 1}}
    try:
        Response[int](data='value')
    except ValidationError as e:
        print(e)
        """
        1 validation error for Response[int]
        data
          Input should be a valid integer, unable to parse string as an integer [type=int_parsing, input_value='value', input_type=str]
        """
    ```

    1. 모델을 매개변수화하는 데 사용할 하나 이상의 [타입 변수](../../python/library/typing.md#typing.TypeVar)를 선언합니다.
    2. [`BaseModel`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.BaseModel)과 [`typing.Generic`](../../python/library/typing.md#typing.Generic)을 (이 특정 순서로) 상속하는 Pydantic 모델을 선언하고,
       앞서 선언한 타입 변수 목록을 [`Generic`](../../python/library/typing.md#typing.Generic) 부모의 매개변수로
       추가합니다.
    3. 다른 타입으로 대체하고 싶은 곳에 타입 변수를 어노테이션으로 사용합니다.

=== "Python 3.12 이상 (새 구문)"

    ```python {requires="3.12" upgrade="skip" lint="skip"}
    from pydantic import BaseModel, ValidationError


    class DataModel(BaseModel):
        number: int


    class Response[DataT](BaseModel):  # (1)!
        data: DataT  # (2)!


    print(Response[int](data=1))
    #> data=1
    print(Response[str](data='value'))
    #> data='value'
    print(Response[str](data='value').model_dump())
    #> {'data': 'value'}

    data = DataModel(number=1)
    print(Response[DataModel](data=data).model_dump())
    #> {'data': {'number': 1}}
    try:
        Response[int](data='value')
    except ValidationError as e:
        print(e)
        """
        1 validation error for Response[int]
        data
          Input should be a valid integer, unable to parse string as an integer [type=int_parsing, input_value='value', input_type=str]
        """
    ```

    1. Pydantic 모델을 선언하고 타입 변수 목록을 타입 매개변수로 추가합니다.
    2. 다른 타입으로 대체하고 싶은 곳에 타입 변수를 어노테이션으로 사용합니다.

!!! version "버전 v2.11에서 추가"
    [타입 매개변수 구문](../../python/reference/compound_stmts.md#type-params)과 [타입 변수 기본값](https://typing.python.org/en/latest/spec/generics.html#type-parameter-defaults)에 대한 완전한 지원.


!!! warning
    모델을 구체적인 타입으로 매개변수화할 때, 타입 변수에 상한이 있더라도 Pydantic은 제공된 타입이
    [타입 변수에 할당 가능][spec-typevars-bound]한지 검증하지 **않습니다**.

    [spec-typevars-bound]: https://typing.readthedocs.io/en/latest/spec/generics.html#type-variables-with-an-upper-bound

제네릭 모델에 설정된 모든 [설정](config.md), [검증](validators.md), [직렬화](serialization.md) 로직은
모델 클래스를 상속할 때와 같은 방식으로 매개변수화된 클래스에도 적용됩니다.
사용자 정의 메서드나 어트리뷰트도 모두 상속됩니다.

제네릭 모델은 타입 검사기와도 올바르게 통합되므로, 각 매개변수화마다 별도의 타입을 선언했을 때
기대할 수 있는 모든 타입 검사를 받을 수 있습니다.

!!! note
    내부적으로 Pydantic은 제네릭 모델 클래스가 매개변수화될 때 런타임에 제네릭 모델의 서브클래스를 만듭니다.
    이 클래스들은 캐시되므로, 제네릭 모델을 사용할 때 발생하는 오버헤드는 최소한이어야 합니다.

제네릭 모델을 상속하면서 제네릭이라는 사실을 유지하려면 서브클래스도
[`Generic`](../../python/library/typing.md#typing.Generic)을 상속해야 합니다:

```python
from typing import Generic, TypeVar

from pydantic import BaseModel

TypeX = TypeVar('TypeX')


class BaseClass(BaseModel, Generic[TypeX]):
    X: TypeX


class ChildClass(BaseClass[TypeX], Generic[TypeX]):
    pass


# Parametrize `TypeX` with `int`:
print(ChildClass[int](X=1))
#> X=1
```

슈퍼클래스의 타입 변수를 부분적으로 또는 완전히 대체하는, 모델의 제네릭 서브클래스를 만들 수도
있습니다:

```python
from typing import Generic, TypeVar

from pydantic import BaseModel

TypeX = TypeVar('TypeX')
TypeY = TypeVar('TypeY')
TypeZ = TypeVar('TypeZ')


class BaseClass(BaseModel, Generic[TypeX, TypeY]):
    x: TypeX
    y: TypeY


class ChildClass(BaseClass[int, TypeY], Generic[TypeY, TypeZ]):
    z: TypeZ


# Parametrize `TypeY` with `str`:
print(ChildClass[str, int](x='1', y='y', z='3'))
#> x=1 y='y' z=3
```

구체적인 서브클래스의 이름이 중요하다면, [`model_parametrized_name()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_parametrized_name) 메서드를
재정의하여 기본 이름 생성을 재정의할 수도 있습니다:

```python
from typing import Any, Generic, TypeVar

from pydantic import BaseModel

DataT = TypeVar('DataT')


class Response(BaseModel, Generic[DataT]):
    data: DataT

    @classmethod
    def model_parametrized_name(cls, params: tuple[type[Any], ...]) -> str:
        return f'{params[0].__name__.title()}Response'


print(repr(Response[int](data=1)))
#> IntResponse(data=1)
print(repr(Response[str](data='a')))
#> StrResponse(data='a')
```

매개변수화된 제네릭 모델을 다른 모델의 타입으로 사용할 수 있습니다:

```python
from typing import Generic, TypeVar

from pydantic import BaseModel

T = TypeVar('T')


class ResponseModel(BaseModel, Generic[T]):
    content: T


class Product(BaseModel):
    name: str
    price: float


class Order(BaseModel):
    id: int
    product: ResponseModel[Product]


product = Product(name='Apple', price=0.5)
response = ResponseModel[Product](content=product)
order = Order(id=1, product=response)
print(repr(order))
"""
Order(id=1, product=ResponseModel[Product](content=Product(name='Apple', price=0.5)))
"""
```

중첩 모델에서 같은 타입 변수를 사용하면 모델의 여러 지점에서 타이핑 관계를 강제할 수 있습니다:

```python
from typing import Generic, TypeVar

from pydantic import BaseModel, ValidationError

T = TypeVar('T')


class InnerT(BaseModel, Generic[T]):
    inner: T


class OuterT(BaseModel, Generic[T]):
    outer: T
    nested: InnerT[T]


nested = InnerT[int](inner=1)
print(OuterT[int](outer=1, nested=nested))
#> outer=1 nested=InnerT[int](inner=1)
try:
    print(OuterT[int](outer='a', nested=InnerT(inner='a')))  # (1)!
except ValidationError as e:
    print(e)
    """
    2 validation errors for OuterT[int]
    outer
      Input should be a valid integer, unable to parse string as an integer [type=int_parsing, input_value='a', input_type=str]
    nested.inner
      Input should be a valid integer, unable to parse string as an integer [type=int_parsing, input_value='a', input_type=str]
    """
```

1. `OuterT` 모델은 `int`로 매개변수화되었지만, 검증 중 `T` 어노테이션과 연결된 데이터는 `str` 타입이므로 검증 에러가 발생합니다.

!!! warning
    에러가 발생하지 않을 수도 있지만, [`isinstance()`](https://docs.python.org/3/library/functions.html#isinstance) 검사에 매개변수화된 제네릭을 사용하지 않을 것을 강력히 권고합니다.

    예를 들어, `isinstance(my_model, MyGenericModel[int])`를 사용해서는 안 됩니다. 하지만 `isinstance(my_model, MyGenericModel)`은 괜찮습니다(표준 제네릭의 경우 매개변수화된 제네릭 클래스로 서브클래스 검사를 하면 에러가 발생합니다).

    매개변수화된 제네릭에 대해 [`isinstance()`](https://docs.python.org/3/library/functions.html#isinstance) 검사를 수행해야 한다면, 매개변수화된 제네릭 클래스를 서브클래싱하면 됩니다:

    ```python {test="skip" lint="skip"}
    class MyIntModel(MyGenericModel[int]): ...

    isinstance(my_model, MyIntModel)
    ```

??? note "구현 세부 사항"
    중첩된 제네릭 모델을 사용할 때, Pydantic은 가장 직관적인 검증 결과를 만들기 위해 때때로 재검증을 수행합니다.
    구체적으로, `GenericModel[SomeType]` 타입의 필드가 있고 `GenericModel[SomeCompatibleType]` 같은 데이터를 이 필드에 대해 검증하면,
    데이터를 검사하여 입력 데이터가 `GenericModel`의 일종의 "느슨한" 서브클래스임을 인식하고, 포함된 `SomeCompatibleType` 데이터를 재검증합니다.

    이는 약간의 검증 오버헤드를 추가하지만, 아래에 표시된 것과 같은 경우에 더 직관적으로 만들어 줍니다.

    ```python
    from typing import Any, Generic, TypeVar

    from pydantic import BaseModel

    T = TypeVar('T')


    class GenericModel(BaseModel, Generic[T]):
        a: T


    class Model(BaseModel):
        inner: GenericModel[Any]


    print(repr(Model.model_validate(Model(inner=GenericModel[int](a=1)))))
    #> Model(inner=GenericModel[Any](a=1))
    ```

    예를 들어 `GenericModel[int]`에 대해 검증하면서 `GenericModel[str](a='not an int')` 인스턴스를 전달하면 검증은 여전히 실패합니다.

    이 패턴은 추가적인 모델 검증기 등 모든 사용자 정의 검증도 다시 트리거한다는 점에 유의할 필요가 있습니다.
    검증기는 첫 번째 단계에서 `GenericModel[Any]`에 대해 직접 검증하면서 한 번 호출됩니다. `GenericModel[int]`는 `GenericModel[Any]`의 서브클래스가 아니므로 이 검증은 실패합니다. 이는 `isinstance()`와 `issubclass()` 검사에 매개변수화된 제네릭을 사용할 때의 복잡성에 관한 위의 경고와 관련이 있습니다.
    그런 다음 두 번째 단계인 더 느슨한 강제 재검증 단계에서 검증기가 다시 호출되고, 이 단계는 성공합니다.
    이 결과를 더 잘 이해하려면 아래를 참조하세요:

    ```python {test="skip"}
    from typing import Any, Generic, Self, TypeVar

    from pydantic import BaseModel, model_validator

    T = TypeVar('T')


    class GenericModel(BaseModel, Generic[T]):
        a: T

        @model_validator(mode='after')
        def validate_after(self: Self) -> Self:
            print('after validator running custom validation...')
            return self


    class Model(BaseModel):
        inner: GenericModel[Any]


    m = Model.model_validate(Model(inner=GenericModel[int](a=1)))
    #> after validator running custom validation...
    #> after validator running custom validation...
    print(repr(m))
    #> Model(inner=GenericModel[Any](a=1))
    ```

### 매개변수화되지 않은 타입 변수의 검증

타입 변수를 매개변수화하지 않은 채로 두면, Pydantic은 [`list`](../../python/builtins/stdtypes.md#list)와 [`dict`](../../python/builtins/stdtypes.md#dict) 같은 내장 제네릭 타입을
다루는 것과 비슷하게 제네릭 모델을 다룹니다:

* 타입 변수가 특정 타입으로 [상한이 지정](https://typing.readthedocs.io/en/latest/reference/generics.html#type-variables-with-upper-bounds)되거나
  [제약이 지정](https://typing.readthedocs.io/en/latest/reference/generics.html#type-variables-with-constraints)되어 있으면,
  그 타입이 사용됩니다.
* 타입 변수에 ([PEP 696](https://peps.python.org/pep-0696/)에 명시된) 기본 타입이 있으면 그 타입이 사용됩니다.
* 상한이나 제약이 없는 타입 변수의 경우 Pydantic은 [`Any`](../../python/library/typing.md#typing.Any)로 대체합니다.

```python
from typing import Generic

from typing_extensions import TypeVar

from pydantic import BaseModel, ValidationError

T = TypeVar('T')
U = TypeVar('U', bound=int)
V = TypeVar('V', default=str)


class Model(BaseModel, Generic[T, U, V]):
    t: T
    u: U
    v: V


print(Model(t='t', u=1, v='v'))
#> t='t' u=1 v='v'

try:
    Model(t='t', u='u', v=1)
except ValidationError as exc:
    print(exc)
    """
    2 validation errors for Model
    u
      Input should be a valid integer, unable to parse string as an integer [type=int_parsing, input_value='u', input_type=str]
    v
      Input should be a valid string [type=string_type, input_value=1, input_type=int]
    """
```

!!! warning

    경우에 따라 매개변수화되지 않은 제네릭 모델에 대한 검증은 데이터 손실로 이어질 수 있습니다. 구체적으로, 타입 변수의 상한, 제약 또는 기본값의 하위 타입이 사용되고 모델이 명시적으로 매개변수화되지 않은 경우, 결과 타입은 제공된 타입이 **아닙니다**:

    ```python
    from typing import Generic, TypeVar

    from pydantic import BaseModel

    ItemT = TypeVar('ItemT', bound='ItemBase')


    class ItemBase(BaseModel): ...


    class IntItem(ItemBase):
        value: int


    class ItemHolder(BaseModel, Generic[ItemT]):
        item: ItemT


    loaded_data = {'item': {'value': 1}}


    print(ItemHolder(**loaded_data))  # (1)!
    #> item=ItemBase()

    print(ItemHolder[IntItem](**loaded_data))  # (2)!
    #> item=IntItem(value=1)
    ```

    1. 제네릭이 매개변수화되지 않으면 입력 데이터는 `ItemT` 상한에 대해 검증됩니다.
       `ItemBase`에는 필드가 없으므로 `item` 필드 정보가 손실됩니다.
    2. 이 경우 타입 변수가 명시적으로 매개변수화되었으므로 입력 데이터는 `IntItem` 클래스에 대해 검증됩니다.

### 매개변수화되지 않은 타입 변수의 직렬화

[상한](https://typing.readthedocs.io/en/latest/reference/generics.html#type-variables-with-upper-bounds), [제약](https://typing.readthedocs.io/en/latest/reference/generics.html#type-variables-with-constraints) 또는 기본값이 있는 타입 변수를 사용할 때는 직렬화 동작이 다릅니다:

Pydantic 모델이 타입 변수 상한에 사용되고 타입 변수가 결코 매개변수화되지 않으면, Pydantic은 검증에는 상한을 사용하지만 직렬화 측면에서는 값을 [`Any`](../../python/library/typing.md#typing.Any)로 취급합니다:

```python
from typing import Generic, TypeVar

from pydantic import BaseModel


class ErrorDetails(BaseModel):
    foo: str


ErrorDataT = TypeVar('ErrorDataT', bound=ErrorDetails)


class Error(BaseModel, Generic[ErrorDataT]):
    message: str
    details: ErrorDataT


class MyErrorDetails(ErrorDetails):
    bar: str


# serialized as Any
error = Error(
    message='We just had an error',
    details=MyErrorDetails(foo='var', bar='var2'),
)
assert error.model_dump() == {
    'message': 'We just had an error',
    'details': {
        'foo': 'var',
        'bar': 'var2',
    },
}

# serialized using the concrete parametrization
# note that `'bar': 'var2'` is missing
error = Error[ErrorDetails](
    message='We just had an error',
    details=ErrorDetails(foo='var'),
)
assert error.model_dump() == {
    'message': 'We just had an error',
    'details': {
        'foo': 'var',
    },
}
```

다음은 상한 지정과 제네릭 타입 매개변수화에 관한 모든 조합을 열거하는, 위 동작의 또 다른 예제입니다:

```python
from typing import Generic, TypeVar

from pydantic import BaseModel

TBound = TypeVar('TBound', bound=BaseModel)
TNoBound = TypeVar('TNoBound')


class IntValue(BaseModel):
    value: int


class ItemBound(BaseModel, Generic[TBound]):
    item: TBound


class ItemNoBound(BaseModel, Generic[TNoBound]):
    item: TNoBound


item_bound_inferred = ItemBound(item=IntValue(value=3))
item_bound_explicit = ItemBound[IntValue](item=IntValue(value=3))
item_no_bound_inferred = ItemNoBound(item=IntValue(value=3))
item_no_bound_explicit = ItemNoBound[IntValue](item=IntValue(value=3))

# calling `print(x.model_dump())` on any of the above instances results in the following:
#> {'item': {'value': 3}}
```

하지만 [제약](https://typing.readthedocs.io/en/latest/reference/generics.html#type-variables-with-constraints)이나
([PEP 696](https://peps.python.org/pep-0696/)에 따른) 기본값이 사용되는 경우, 타입 변수가 매개변수화되지 않으면 기본 타입이나 제약이
검증과 직렬화 모두에 사용됩니다. [`SerializeAsAny`](serialization.md#serializeasany-annotation)를 사용하여
이 동작을 재정의할 수 있습니다:

```python
from typing import Generic

from typing_extensions import TypeVar

from pydantic import BaseModel, SerializeAsAny


class ErrorDetails(BaseModel):
    foo: str


ErrorDataT = TypeVar('ErrorDataT', default=ErrorDetails)


class Error(BaseModel, Generic[ErrorDataT]):
    message: str
    details: ErrorDataT


class MyErrorDetails(ErrorDetails):
    bar: str


# serialized using the default's serializer
error = Error(
    message='We just had an error',
    details=MyErrorDetails(foo='var', bar='var2'),
)
assert error.model_dump() == {
    'message': 'We just had an error',
    'details': {
        'foo': 'var',
    },
}
# If `ErrorDataT` was using an upper bound, `bar` would be present in `details`.


class SerializeAsAnyError(BaseModel, Generic[ErrorDataT]):
    message: str
    details: SerializeAsAny[ErrorDataT]


# serialized as Any
error = SerializeAsAnyError(
    message='We just had an error',
    details=MyErrorDetails(foo='var', bar='baz'),
)
assert error.model_dump() == {
    'message': 'We just had an error',
    'details': {
        'foo': 'var',
        'bar': 'baz',
    },
}
```

## 동적 모델 생성

??? api "API 문서"
    [`pydantic.main.create_model`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.create_model)<br>

필드를 지정하는 데 런타임 정보를 사용하여 모델을 만드는 것이 바람직한 경우가 있습니다.
Pydantic은 모델을 동적으로 만들 수 있도록 [`create_model()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.create_model) 함수를 제공합니다:

```python
from pydantic import BaseModel, create_model

DynamicFoobarModel = create_model('DynamicFoobarModel', foo=str, bar=(int, 123))

# Equivalent to:


class StaticFoobarModel(BaseModel):
    foo: str
    bar: int = 123
```

필드 정의는 키워드 인자로 지정하며, 다음 중 하나여야 합니다:

* 필드의 타입 어노테이션을 나타내는 단일 요소.
* 첫 번째 요소가 타입이고 두 번째 요소가 대입된 값(기본값 또는 [`Field()`](https://docs.pydantic.dev/2.14/api/fields/#pydantic.Field) 함수)인
  2-튜플.

!!! version "버전 v2.11에서 변경"
    필드 정의에 단일 요소를 제공할 때 어떤 타입이든 사용할 수 있습니다
    (이전에는 [`Annotated`](../../python/library/typing.md#typing.Annotated) 형태만 제공할 수 있었습니다).


다음은 더 고급 예제입니다:

```python
from typing import Annotated

from pydantic import BaseModel, Field, PrivateAttr, create_model

DynamicModel = create_model(
    'DynamicModel',
    foo=(str, Field(alias='FOO')),
    bar=Annotated[str, Field(description='Bar field')],
    _private=(int, PrivateAttr(default=1)),
)


class StaticModel(BaseModel):
    foo: str = Field(alias='FOO')
    bar: Annotated[str, Field(description='Bar field')]
    _private: int = PrivateAttr(default=1)
```

특수 키워드 인자 `__config__`와 `__base__`를 사용하여 새 모델을 사용자 정의할 수 있습니다.
여기에는 추가 필드로 기본 모델을 확장하는 것이 포함됩니다.

```python
from pydantic import BaseModel, create_model


class FooModel(BaseModel):
    foo: str
    bar: int = 123


BarModel = create_model(
    'BarModel',
    apple=(str, 'russet'),
    banana=(str, 'yellow'),
    __base__=FooModel,
)
print(BarModel)
#> <class '__main__.BarModel'>
print(BarModel.model_fields.keys())
#> dict_keys(['foo', 'bar', 'apple', 'banana'])
```

[검증기](validators.md), 메서드 또는 [계산된 필드](fields.md#the-computed_field-decorator) 같은 어트리뷰트는
`__namespace__` 인자를 사용하여 클래스 이름 공간에 추가할 수 있습니다:

```python {rewrite_assert="false"}
from pydantic import (
    ValidationError,
    computed_field,
    create_model,
    field_validator,
)


def alphanum(cls, v: str) -> str:
    assert v.isalnum(), 'must be alphanumeric'
    return v


def full_name(self) -> str:
    return f'{self.first_name} {self.last_name}'


UserModel = create_model(
    'UserModel',
    first_name=str,
    last_name=str,
    __namespace__={  # (1)!
        'check_alphanum': field_validator('first_name', 'last_name')(alphanum),
        'full_name': computed_field(property(full_name)),
    },
)

user = UserModel(first_name='John', last_name='Doe')
print(user.model_dump())
#> {'first_name': 'John', 'last_name': 'Doe', 'full_name': 'John Doe'}

try:
    UserModel(first_name='J%hn', last_name='Doe')
except ValidationError as e:
    print(e)
    """
    1 validation error for UserModel
    first_name
      Assertion failed, must be alphanumeric [type=assertion_error, input_value='J%hn', input_type=str]
    """
```

1. 이름 공간의 키는 어떤 필드 이름과도 충돌하지 않아야 합니다.
   내부적으로 Pydantic은 모든 멤버를 하나의 이름 공간에 모으고 [`types` 모듈 유틸리티](https://docs.python.org/3/library/types.html#dynamic-type-creation)를
   사용하여 일반적인 클래스 생성을 흉내 내기 때문입니다.

!!! version "버전 v2.14에서 추가"
    `__namespace__` 인자. `__validators__`와 달리 검증기로 제한되지 않으며, 클래스 이름 공간에
    어떤 어트리뷰트든(계산된 필드, 프로퍼티, 메서드 등) 제공하는 데 사용할 수 있습니다.
    이제 v3에서 사용 중단될 `__validators__` 대신 `__namespace__`를 사용하는 것이 좋습니다.


!!! note
    동적으로 만든 모델을 피클하려면 다음이 필요합니다:

    * 모델이 전역적으로 정의되어야 합니다
    * `__module__` 인자가 제공되어야 합니다

!!! warning
    문자열 참조를 평가해야 하는 경우, 이 함수는 필드 어노테이션에 포함된 임의의 코드를 실행할 수 있습니다.

    자세한 내용은 [어노테이션 인트로스펙션의 보안상 영향](https://docs.python.org/3/library/annotationlib.html#annotationlib-security)을 참조하세요.

함께 보기: 다른 모델에서 선택적 모델을 파생하는 지침을 제공하는 [동적 모델 예제](../examples/dynamic_models.md).

## `RootModel`과 사용자 정의 루트 타입

??? api "API 문서"
    [`pydantic.root_model.RootModel`](https://docs.pydantic.dev/2.14/api/root_model/#pydantic.root_model.RootModel)<br>

[`pydantic.RootModel`](https://docs.pydantic.dev/2.14/api/root_model/#pydantic.RootModel)을 서브클래싱하여 "사용자 정의 루트 타입"으로 Pydantic 모델을 정의할 수 있습니다.

루트 타입은 Pydantic이 지원하는 어떤 타입이든 될 수 있으며, `RootModel`의 제네릭 매개변수로 지정합니다.
루트 값은 첫 번째이자 유일한 인자를 통해 모델의 `__init__` 또는 [`model_validate`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_validate)에
전달할 수 있습니다.

다음은 동작 방식을 보여 주는 예제입니다:

```python
from pydantic import RootModel

Pets = RootModel[list[str]]
PetsByName = RootModel[dict[str, str]]


print(Pets(['dog', 'cat']))
#> root=['dog', 'cat']
print(Pets(['dog', 'cat']).model_dump_json())
#> ["dog","cat"]
print(Pets.model_validate(['dog', 'cat']))
#> root=['dog', 'cat']
print(Pets.model_json_schema())
"""
{'items': {'type': 'string'}, 'title': 'RootModel[list[str]]', 'type': 'array'}
"""

print(PetsByName({'Otis': 'dog', 'Milo': 'cat'}))
#> root={'Otis': 'dog', 'Milo': 'cat'}
print(PetsByName({'Otis': 'dog', 'Milo': 'cat'}).model_dump_json())
#> {"Otis":"dog","Milo":"cat"}
print(PetsByName.model_validate({'Otis': 'dog', 'Milo': 'cat'}))
#> root={'Otis': 'dog', 'Milo': 'cat'}
```

매개변수화된 루트 모델의 서브클래스를 직접 만들 수도 있습니다:

```python
from pydantic import RootModel


class Pets(RootModel[list[str]]):
    def describe(self) -> str:
        return f'Pets: {", ".join(self.root)}'


my_pets = Pets.model_validate(['dog', 'cat'])

print(my_pets.describe())
#> Pets: dog, cat
```

## 가짜 불변성

`model_config['frozen'] = True`를 통해 모델을 불변으로 설정할 수 있습니다. 이를 설정하면 인스턴스 어트리뷰트의
값을 변경하려고 할 때 에러가 발생합니다. 자세한 내용은 [API 레퍼런스](https://docs.pydantic.dev/2.14/api/config/#pydantic.config.ConfigDict.frozen)를 참조하세요.

!!! note
    Pydantic V1에서는 설정 `allow_mutation = False`를 통해 이 동작을 구현했습니다.
    이 설정 플래그는 Pydantic V2에서 사용 중단되었으며 `frozen`으로 대체되었습니다.

!!! warning
    Python에서는 불변성이 강제되지 않습니다. 개발자는 원한다면 관례적으로 "불변"으로 간주되는 객체를
    수정할 수 있습니다.

```python
from pydantic import BaseModel, ConfigDict, ValidationError


class FooBarModel(BaseModel):
    model_config = ConfigDict(frozen=True)

    a: str
    b: dict


foobar = FooBarModel(a='hello', b={'apple': 'pear'})

try:
    foobar.a = 'different'
except ValidationError as e:
    print(e)
    """
    1 validation error for FooBarModel
    a
      Instance is frozen [type=frozen_instance, input_value='different', input_type=str]
    """

print(foobar.a)
#> hello
print(foobar.b)
#> {'apple': 'pear'}
foobar.b['apple'] = 'grape'
print(foobar.b)
#> {'apple': 'grape'}
```

`a`를 변경하려고 하자 에러가 발생했고 `a`는 변경되지 않은 채로 남아 있습니다. 하지만 딕셔너리 `b`는 가변이며,
`foobar`의 불변성이 `b`가 변경되는 것을 막지는 않습니다.

## 추상 베이스 클래스

Pydantic 모델은 Python의
[추상 베이스 클래스](https://docs.python.org/3/library/abc.html)(ABC)와 함께 사용할 수 있습니다.

```python
import abc

from pydantic import BaseModel


class FooBarModel(BaseModel, abc.ABC):
    a: str
    b: int

    @abc.abstractmethod
    def my_abstract_method(self):
        pass
```

## 필드 순서

필드 순서는 다음과 같은 방식으로 모델에 영향을 줍니다:

* 필드 순서는 모델의 [JSON 스키마](json_schema.md)에서 유지됩니다
* 필드 순서는 [검증 에러](#error-handling)에서 유지됩니다
* 필드 순서는 [데이터를 직렬화](serialization.md#serializing-data)할 때 유지됩니다
* 필드는 순서대로, 그리고 [추가 데이터](#extra-data)보다 먼저 검증됩니다

```python
from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    a: int
    b: int = 2
    c: int = 1
    d: int = 0
    e: float


print(Model.model_fields.keys())
#> dict_keys(['a', 'b', 'c', 'd', 'e'])
m = Model(e=2, a=1)
print(m.model_dump())
#> {'a': 1, 'b': 2, 'c': 1, 'd': 0, 'e': 2.0}
try:
    Model(a='x', b='x', c='x', d='x', e='x')
except ValidationError as err:
    error_locations = [e['loc'] for e in err.errors()]

print(error_locations)
#> [('a',), ('b',), ('c',), ('d',), ('e',)]
```

## 자동으로 제외되는 어트리뷰트

### 클래스 변수

[`ClassVar`](../../python/library/typing.md#typing.ClassVar)로 어노테이션된 어트리뷰트는 Pydantic에서 클래스 변수로 올바르게 취급되며, 모델 인스턴스의
필드가 되지 않습니다:

```python
from typing import ClassVar

from pydantic import BaseModel


class Model(BaseModel):
    x: ClassVar[int] = 1

    y: int = 2


m = Model()
print(m)
#> y=2
print(Model.x)
#> 1
```

### 비공개 모델 어트리뷰트

??? api "API 문서"
    [`pydantic.fields.PrivateAttr`](https://docs.pydantic.dev/2.14/api/fields/#pydantic.fields.PrivateAttr)<br>

이름이 밑줄로 시작하는 어트리뷰트는 Pydantic에서 필드로 취급되지 않으며 모델 스키마에 포함되지 않습니다.
대신 이들은 "비공개 어트리뷰트"로 변환되며, `__init__`, `model_validate` 등을 호출하는 동안
검증되지 않고 심지어 설정되지도 않습니다.

다음은 사용 예제입니다:

```python
from datetime import datetime
from random import randint
from typing import Any

from pydantic import BaseModel, PrivateAttr


class TimeAwareModel(BaseModel):
    _processed_at: datetime = PrivateAttr(default_factory=datetime.now)
    _secret_value: str

    def model_post_init(self, context: Any) -> None:
        # this could also be done with `default_factory`:
        self._secret_value = randint(1, 5)


m = TimeAwareModel()
print(m._processed_at)
#> 2032-01-02 03:04:05.000006
print(m._secret_value)
#> 3
```

모델 필드와의 충돌을 방지하기 위해 비공개 어트리뷰트 이름은 밑줄로 시작해야 합니다. 하지만 던더(dunder) 이름
(`__attr__` 등)은 지원되지 않으며 모델 정의에서 완전히 무시됩니다.

!!! version "버전 v2.13에서 추가"
    기본값 팩토리가 검증된 모델 데이터를 인자로 받을 수 있습니다.


## 모델 시그니처

모든 Pydantic 모델의 시그니처는 필드를 기반으로 생성됩니다:

```python
import inspect

from pydantic import BaseModel, Field


class FooModel(BaseModel):
    id: int
    name: str = None
    description: str = 'Foo'
    apple: int = Field(alias='pear')


print(inspect.signature(FooModel))
#> (*, id: int, name: str = None, description: str = 'Foo', pear: int) -> None
```

정확한 시그니처는 인트로스펙션 목적과 `FastAPI`나 `hypothesis` 같은 라이브러리에 유용합니다.

생성된 시그니처는 사용자 정의 `__init__` 함수도 반영합니다:

```python
import inspect

from pydantic import BaseModel


class MyModel(BaseModel):
    id: int
    info: str = 'Foo'

    def __init__(self, id: int = 1, *, bar: str, **data) -> None:
        """My custom init!"""
        super().__init__(id=id, bar=bar, **data)


print(inspect.signature(MyModel))
#> (id: int = 1, *, bar: str, info: str = 'Foo') -> None
```

시그니처에 포함되려면 필드의 별칭이나 이름이 유효한 Python 식별자여야 합니다.
Pydantic은 시그니처를 생성할 때 이름보다 필드의 별칭을 우선하지만, 별칭이 유효한 Python 식별자가 아니면
필드 이름을 사용할 수 있습니다.

필드의 별칭과 이름이 *둘 다* 유효한 식별자가 아니면(`create_model`을 특이하게 사용하면 가능할 수 있음)
`**data` 인자가 추가됩니다. 또한 `model_config['extra'] == 'allow'`이면 시그니처에 항상
`**data` 인자가 있습니다.

## 구조적 패턴 매칭

Pydantic은 Python 3.10에서 [PEP 636](https://peps.python.org/pep-0636/)으로 도입된, 모델에 대한 구조적 패턴 매칭을 지원합니다.

```python {lint="skip"}
from pydantic import BaseModel


class Pet(BaseModel):
    name: str
    species: str


a = Pet(name='Bones', species='dog')

match a:
    # match `species` to 'dog', declare and initialize `dog_name`
    case Pet(species='dog', name=dog_name):
        print(f'{dog_name} is a dog')
#> Bones is a dog
    # default case
    case _:
        print('No dog matched')
```

!!! note
    match-case 문은 새 모델을 만드는 것처럼 보일 수 있지만, 속지 마세요.
    어트리뷰트를 가져와 비교하거나 선언하고 초기화하는 구문적 설탕(syntactic sugar)일 뿐입니다.

## 어트리뷰트 복사

많은 경우 생성자에 전달된 인자는 검증과, 필요한 경우 강제 변환을 수행하기 위해
복사됩니다.

이 예제에서는 검증 중에 리스트가 복사되었으므로 클래스가 생성된 후 리스트의 ID가
바뀐다는 점에 유의하세요:

```python
from pydantic import BaseModel


class C1:
    arr = []

    def __init__(self, in_arr):
        self.arr = in_arr


class C2(BaseModel):
    arr: list[int]


arr_orig = [1, 9, 10, 3]


c1 = C1(arr_orig)
c2 = C2(arr=arr_orig)
print(f'{id(c1.arr) == id(c2.arr)=}')
#> id(c1.arr) == id(c2.arr)=False
```

!!! note
    모델을 전달하는 경우처럼 Pydantic이 어트리뷰트를 복사하지 않는 상황도 있습니다 &mdash; 이때는 모델을
    그대로 사용합니다. [`model_config['revalidate_instances'] = 'always'`](https://docs.pydantic.dev/2.14/api/config/#pydantic.config.ConfigDict.revalidate_instances)를
    설정하여 이 동작을 재정의할 수 있습니다.
