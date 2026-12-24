<!-- 원문: https://docs.pydantic.dev/2.14/concepts/json/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

# JSON

## JSON 구문 분석

??? api "API 문서"
    [`pydantic.main.BaseModel.model_validate_json`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_validate_json)
    [`pydantic.type_adapter.TypeAdapter.validate_json`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.type_adapter.TypeAdapter.validate_json)
    [`pydantic_core.from_json`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.from_json)

Pydantic은 내장 JSON 구문 분석을 제공하며, 이는 다음을 달성하는 데 도움이 됩니다:

* 서드파티 라이브러리를 사용하는 비용 없이 상당한 성능 향상
* 사용자 정의 에러 지원
* `strict` 지정 지원

다음은 [`model_validate_json`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_validate_json) 메서드를 통한 Pydantic의 내장 JSON 구문 분석 예제로, 모델의 타입 어노테이션과 일치하지 않는 JSON 데이터를 구문 분석하면서 `strict` 지정을 지원하는 것을 보여 줍니다:

```python
from datetime import date

from pydantic import BaseModel, ConfigDict, ValidationError


class Event(BaseModel):
    model_config = ConfigDict(strict=True)

    when: date
    where: tuple[int, int]


json_data = '{"when": "1987-01-28", "where": [51, -1]}'
print(Event.model_validate_json(json_data))  # (1)!
#> when=datetime.date(1987, 1, 28) where=(51, -1)

try:
    Event.model_validate({'when': '1987-01-28', 'where': [51, -1]})  # (2)!
except ValidationError as e:
    print(e)
    """
    2 validation errors for Event
    when
      Input should be a valid date [type=date_type, input_value='1987-01-28', input_type=str]
    where
      Input should be a valid tuple [type=tuple_type, input_value=[51, -1], input_type=list]
    """
```

1. JSON에는 `date`나 튜플 타입이 없지만, Pydantic은 이를 알고 있으므로 JSON을 직접 구문 분석할 때 각각 문자열과 배열을 입력으로 허용합니다.
2. 같은 값을 [`model_validate`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_validate) 메서드에 전달하면, `strict` 설정이 활성화되어 있으므로 Pydantic이 검증 에러를 발생시킵니다.

v2.5.0 이상에서 Pydantic은 빠르고 이터러블한 JSON 구문 분석기인 [`jiter`](https://docs.rs/jiter/latest/jiter/)를 사용하여 JSON 데이터를 구문 분석합니다.
`serde`에 비해 `jiter`를 사용하면 약간의 성능 향상이 있으며, 이는 앞으로 더 좋아질 것입니다.

`jiter` JSON 구문 분석기는 `serde` JSON 구문 분석기와 거의 완전히 호환되며,
한 가지 눈에 띄는 개선 사항은 `jiter`가 `inf`와 `NaN` 값의 역직렬화를 지원한다는 것입니다.
앞으로 `jiter`는 유효하지 않은 값이 포함된 원래 JSON 입력에서의 위치를
검증 에러에 포함하도록 지원할 예정입니다.

JSON 객체에 중복된 키가 있으면 ([`json.loads()`](../../python/library/json.md#json.loads)와 비슷하게) 마지막 값이 사용됩니다:

```python
from pydantic import BaseModel


class Model(BaseModel):
    x: int


print(Model.model_validate_json('{"x": 1, "x": 2}'))
#> x=2
```

### 부분 JSON 구문 분석

*버전 v2.7에서 추가*


Pydantic의 [JSON 구문 분석기](https://docs.rs/jiter/latest/jiter/)는 부분 JSON 구문 분석을 지원하며, 이는 [`pydantic_core.from_json()`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.from_json)을 통해 노출됩니다.
다음은 이 기능이 동작하는 예제입니다:

```python
from pydantic_core import from_json

partial_json_data = '["aa", "bb", "c'  # (1)!

try:
    result = from_json(partial_json_data, allow_partial=False)
except ValueError as e:
    print(e)  # (2)!
    #> EOF while parsing a string at line 1 column 15

result = from_json(partial_json_data, allow_partial=True)
print(result)  # (3)!
#> ['aa', 'bb']
```

1. JSON 리스트가 불완전합니다. 닫는 `"]`가 누락되었습니다
2. `allow_partial`이 `False`(기본값)로 설정되면 구문 분석 에러가 발생합니다.
3. `allow_partial`이 `True`로 설정되면 입력의 일부가 성공적으로 역직렬화됩니다.

부분 딕셔너리를 역직렬화하는 데에도 동작합니다. 예를 들면 다음과 같습니다:

```python
from pydantic_core import from_json

partial_dog_json = '{"breed": "lab", "name": "fluffy", "friends": ["buddy", "spot", "rufus"], "age'
dog_dict = from_json(partial_dog_json, allow_partial=True)
print(dog_dict)
#> {'breed': 'lab', 'name': 'fluffy', 'friends': ['buddy', 'spot', 'rufus']}
```

!!! tip "LLM 출력 검증하기"
    이 기능은 LLM 출력을 검증하는 데 특히 유용합니다. 하지만 신중하게 프롬프트를 작성한 모델도 일정 비율로
    검증에 실패하는 출력을 생성합니다. 프로덕션에서 LLM 출력을 검증하고 있다면,
    [Logfire](../integrations/logfire.md)가 실패만 기록할 수 있으므로 어떤 생성 결과가
    스키마와 일치하지 않았는지, 그리고 그 이유를 확인할 수 있습니다.

향후 Pydantic 버전에서는 Pydantic의 다른 JSON 검증 함수
([`pydantic.main.BaseModel.model_validate_json`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_validate_json)과
[`pydantic.type_adapter.TypeAdapter.validate_json`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.type_adapter.TypeAdapter.validate_json))나 모델 설정을 통해 이 기능의 지원을 확대할 것으로 예상합니다. 기대해 주세요 🚀!

현재로서는 [`pydantic_core.from_json`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.from_json)을 [`pydantic.main.BaseModel.model_validate`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_validate)와 조합하여 같은 결과를 얻을 수 있습니다. 예제는 다음과 같습니다:

```python
from pydantic_core import from_json

from pydantic import BaseModel


class Dog(BaseModel):
    breed: str
    name: str
    friends: list


partial_dog_json = '{"breed": "lab", "name": "fluffy", "friends": ["buddy", "spot", "rufus"], "age'
dog = Dog.model_validate(from_json(partial_dog_json, allow_partial=True))
print(repr(dog))
#> Dog(breed='lab', name='fluffy', friends=['buddy', 'spot', 'rufus'])
```

!!! tip
    부분 JSON 구문 분석이 안정적으로 동작하려면 모델의 모든 필드에 기본값이 있어야 합니다.

부분 JSON 구문 분석에서 기본값을 사용하는 방법을 더 자세히 살펴보려면 다음 예제를 확인하세요:

!!! example "부분 JSON 구문 분석에서 기본값 사용하기"

    ```python
    from typing import Annotated, Any

    import pydantic_core

    from pydantic import BaseModel, ValidationError, WrapValidator


    def default_on_error(v, handler) -> Any:
        """
        Raise a PydanticUseDefault exception if the value is missing.

        This is useful for avoiding errors from partial
        JSON preventing successful validation.
        """
        try:
            return handler(v)
        except ValidationError as exc:
            # there might be other types of errors resulting from partial JSON parsing
            # that you allow here, feel free to customize as needed
            if all(e['type'] == 'missing' for e in exc.errors()):
                raise pydantic_core.PydanticUseDefault()
            else:
                raise


    class NestedModel(BaseModel):
        x: int
        y: str


    class MyModel(BaseModel):
        foo: str | None = None
        bar: Annotated[tuple[str, int] | None, WrapValidator(default_on_error)] = (
            None
        )
        nested: Annotated[NestedModel | None, WrapValidator(default_on_error)] = (
            None
        )


    m = MyModel.model_validate(
        pydantic_core.from_json('{"foo": "x", "bar": ["world",', allow_partial=True)
    )
    print(repr(m))
    #> MyModel(foo='x', bar=None, nested=None)


    m = MyModel.model_validate(
        pydantic_core.from_json(
            '{"foo": "x", "bar": ["world", 1], "nested": {"x":', allow_partial=True
        )
    )
    print(repr(m))
    #> MyModel(foo='x', bar=('world', 1), nested=None)
    ```

### 문자열 캐싱

**v2.7.0부터** Pydantic의 [JSON 구문 분석기](https://docs.rs/jiter/latest/jiter/)는 JSON 구문 분석과 검증 중에 Python 문자열을 캐시하는 방법을 설정하는 기능을 지원합니다(예를 들어 `strip_whitespace=True` 후처럼 Python 검증 중에 Rust 문자열로부터 Python 문자열이 생성되는 경우).
`cache_strings` 설정은 [모델 설정](https://docs.pydantic.dev/2.14/api/config/#pydantic.config.ConfigDict)과 [`pydantic_core.from_json`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.from_json)을 통해 노출됩니다.

`cache_strings` 설정은 다음 값 중 하나를 가질 수 있습니다:

* `True` 또는 `'all'` (기본값): 모든 문자열을 캐시합니다
* `'keys'`: 딕셔너리 키만 캐시합니다. 이는 [`pydantic_core.from_json`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.from_json)과 함께 사용하거나 [`Json`](https://docs.pydantic.dev/2.14/api/types/#pydantic.types.Json)을 사용하여 JSON을 구문 분석할 때**만** 적용됩니다
* `False` 또는 `'none'`: 캐싱하지 않습니다

문자열 캐싱 기능을 사용하면 성능이 향상되지만 메모리 사용량이 약간 증가합니다.

!!! note "문자열 캐싱 세부 사항"

    1. 문자열은 크기가 [16,384](https://github.com/pydantic/jiter/blob/5bbdcfd22882b7b286416b22f74abd549c7b2fd7/src/py_string_cache.rs#L113)인
    완전 연관 캐시를 사용하여 캐시됩니다.
    2. `len(string) < 64`인 문자열만 캐시됩니다.
    3. 캐시를 조회하는 데 약간의 오버헤드가 있지만, 문자열 생성을 피할 수 있으므로 보통은 그만한 가치가 있습니다.
    하지만 데이터에 반복되는 문자열이 거의 없다는 것을 안다면, `cache_strings=False`로 이 설정을 비활성화하여 성능을 높일 수 있습니다.

## JSON 직렬화

??? api "API 문서"
    [`pydantic.main.BaseModel.model_dump_json`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_dump_json)<br>
    [`pydantic.type_adapter.TypeAdapter.dump_json`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.type_adapter.TypeAdapter.dump_json)<br>
    [`pydantic_core.to_json`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.to_json)<br>

JSON 직렬화에 대한 자세한 내용은 [직렬화 개념](serialization.md) 페이지를 참조하세요.
