<!-- 원문: https://docs.pydantic.dev/2.14/migration/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->


Pydantic V2에는 호환성을 깨는 일부 변경을 포함하여 API에 대한 여러 변경 사항이 도입되었습니다.

이 페이지는 Pydantic V1에서 Pydantic V2로 코드를 마이그레이션하는 데 도움이 되도록
가장 중요한 변경 사항을 강조하는 가이드를 제공합니다.

## Pydantic V2 설치하기

Pydantic V2는 현재 Pydantic의 프로덕션 릴리스입니다.
PyPI에서 Pydantic V2를 설치할 수 있습니다:

```bash
pip install -U pydantic
```

문제가 발생하면 `bug V2` 레이블을 사용하여 [GitHub에 이슈를 만들어](https://github.com/pydantic/pydantic/issues)
주세요. 이는 에러를 적극적으로 모니터링하고 추적하며 라이브러리의 성능을 계속 개선하는 데
도움이 됩니다.

어떤 이유로든 최신 Pydantic V1을 사용해야 한다면, 설치 및 `pydantic.v1`에서의 임포트에 대한 자세한 내용은 아래의 [Pydantic V1 기능 계속 사용하기](#continue-using-pydantic-v1-features) 섹션을 참조하세요.

## 코드 변환 도구

코드 마이그레이션을 돕기 위한 도구를 만들었습니다. 이 도구는 아직 베타이지만, 코드를 더 빨리 마이그레이션하는 데
도움이 되기를 바랍니다.

PyPI에서 도구를 설치할 수 있습니다:

```bash
pip install bump-pydantic
```

사용법은 간단합니다. 프로젝트 구조가 다음과 같다면:

    * repo_folder
        * my_package
            * <python 소스 파일> ...

다음과 같이 하면 됩니다:

    cd /path/to/repo_folder
    bump-pydantic my_package

자세한 내용은 [Bump Pydantic](https://github.com/pydantic/bump-pydantic) 저장소에서 확인하세요.

## Pydantic V1 기능 계속 사용하기

필요할 때 Pydantic V1을 여전히 사용할 수 있지만, 개선 사항과 새 기능을 위해
Pydantic V2로 마이그레이션하는 것이 좋습니다.

최신 Pydantic V1을 사용해야 한다면 다음과 같이 설치할 수 있습니다:

```bash
pip install "pydantic==1.*"
```

Pydantic V2 패키지는 `pydantic.v1`을 통해 임포트하여 Pydantic V1 API에
계속 접근할 수 있게 해 줍니다.

예를 들어 Pydantic V2의 `pydantic.BaseModel` 클래스 대신 Pydantic V1의
`BaseModel` 클래스를 사용할 수 있습니다:

```python {test="skip" lint="skip" upgrade="skip"}
from pydantic.v1 import BaseModel
```

`lenient_isinstance`처럼 Pydantic V2에서 제거된 함수를 임포트할 수도 있습니다:

```python {test="skip" lint="skip" upgrade="skip"}
from pydantic.v1.utils import lenient_isinstance
```

[Pydantic V1 문서](https://pydantic.dev/docs/validation/1.10/overview/)를 참조하세요.

### v1/v2 환경에서 Pydantic v1 기능 사용하기

`pydantic>=1.10.17`부터 `pydantic.v1` 네임스페이스를 V1 안에서 사용할 수 있습니다.
이를 통해 마찬가지로 `pydantic.v1` 네임스페이스를 지원하는 V2로 더 쉽게 마이그레이션할 수
있습니다. `pydantic<2` 의존성 고정을 해제하고 V1 기능을 계속 사용하려면
다음 단계를 따르세요:

1. `pydantic<2`를 `pydantic>=1.10.17`로 바꿉니다
2. 다음의 모든 항목을 찾아서:

```python {test="skip" lint="skip" upgrade="skip"}
from pydantic.<module> import <object>
```

다음으로 바꿉니다:

```python {test="skip" lint="skip" upgrade="skip"}
from pydantic.v1.<module> import <object>
```

`pydantic` 버전에 따라 `pydantic`의 v1 기능을 임포트하는 방법은 다음과 같습니다:

=== "`pydantic>=1.10.17,<3`"
    `v1.10.17`부터 `.v1` 네임스페이스를 V1에서 사용할 수 있으므로 아래와 같이 임포트할 수 있습니다:

    ```python {test="skip" lint="skip" upgrade="skip"}
    from pydantic.v1.fields import ModelField
    ```

=== "`pydantic<3`"
    사용 중인 Pydantic의 버전을 모르는 경우, Pydantic V1과 V2의 모든 버전에서 다음 임포트 패턴을
    지원합니다:

    ```python {test="skip" lint="skip" upgrade="skip"}
    try:
        from pydantic.v1.fields import ModelField
    except ImportError:
        from pydantic.fields import ModelField
    ```

!!! note
    `pydantic>=1.10.17,<2`를 사용하여 `.v1` 네임스페이스로 모듈을 임포트하면, 이 모듈은 `.v1`
    네임스페이스 없이 임포트한 같은 모듈과 **동일한** 모듈이 *아니지만*, 임포트된 심볼은
    *동일합니다*. 예를 들어 `pydantic.v1.fields is not pydantic.fields`이지만
    `pydantic.v1.fields.ModelField is pydantic.fields.ModelField`입니다. 다행히 대부분의 경우 이는 문제가 되지
    않을 것입니다. 더 원활한 마이그레이션 경험을 제공하는 데 따른 불가피한 결과일 뿐입니다.

## 마이그레이션 가이드

다음 섹션에서는 Pydantic V2의 가장 중요한 변경 사항에 대한 세부 정보를 제공합니다.

### `pydantic.BaseModel`의 변경 사항

여러 메서드 이름이 변경되었습니다. 이제 사용 중단되지 않은 모든 `BaseModel` 메서드의 이름은 `model_.*` 또는
`__.*pydantic.*__` 형식과 일치합니다. 가능한 경우 마이그레이션을 돕기 위해 사용 중단된 메서드를 이전 이름으로
유지했지만, 이를 호출하면 `DeprecationWarning`이 발생합니다.

| Pydantic V1 | Pydantic V2  |
| ----------- | ------------ |
| `__fields__` | `model_fields` |
| `__private_attributes__` | `__pydantic_private__` |
| `__validators__` | `__pydantic_validator__` |
| `construct()` | `model_construct()` |
| `copy()` | `model_copy()` |
| `dict()` | `model_dump()` |
| `json_schema()` | `model_json_schema()` |
| `json()` | `model_dump_json()` |
| `parse_obj()` | `model_validate()` |
| `update_forward_refs()` | `model_rebuild()` |

* 일부 내장 데이터 로딩 기능이 제거될 예정입니다. 특히
    `parse_raw`와 `parse_file`은 이제 사용 중단되었습니다. Pydantic V2에서 `model_validate_json`은 `parse_raw`처럼 동작합니다. 그 외의 경우 데이터를 불러온 다음 `model_validate`에 전달해야 합니다.
* `from_orm` 메서드는 사용 중단되었습니다. 이제 모델 설정에 `from_attributes=True`를 설정했다면 (Pydantic V1의
  `parse_obj`와 동등한) `model_validate`를 사용하여 비슷한 결과를 얻을 수 있습니다.
* 모델의 `__eq__` 메서드가 변경되었습니다.
    * 모델은 다른 `BaseModel` 인스턴스와만 같을 수 있습니다.
    * 두 모델 인스턴스가 같으려면 다음이 같아야 합니다:
        * 타입(제네릭 모델의 경우 매개변수화되지 않은 제네릭 원본 타입)
        * 필드 값
        * 추가 값(`model_config['extra'] == 'allow'`일 때만 관련됨)
        * 비공개 어트리뷰트 값. 비공개 어트리뷰트 값이 다른 모델은 더 이상 같지 않습니다.
        * 모델은 더 이상 그 데이터를 담은 딕셔너리와 같지 않습니다.
        * 서로 다른 타입의 비제네릭 모델은 결코 같지 않습니다.
        * 원본 타입이 다른 제네릭 모델은 결코 같지 않습니다. *정확한* 타입 동등성은 요구하지 않으므로,
            예를 들어 `MyGenericModel[Any]`의 인스턴스는 `MyGenericModel[int]`의 인스턴스와 같을 수 있습니다.
* "사용자 정의 루트 모델"을 지정하기 위한 `__root__` 필드의 사용을
    [`RootModel`](concepts/models.md#rootmodel-and-custom-root-types)이라는 새로운 타입으로 대체했습니다. 이는 Pydantic V1에서
    `__root__`라는 필드를 사용하는 기능을 대체하기 위한 것입니다. `RootModel` 타입은 더 이상 `arbitrary_types_allowed`
    설정을 지원하지 않는다는 점에 유의하세요. 설명은 [이 이슈 댓글](https://github.com/pydantic/pydantic/issues/6710#issuecomment-1700948167)을 참조하세요.
* 직렬화 사용자 정의와 관련된 Pydantic의 기능을 크게 확장했습니다. 특히 Pydantic V1의 여러 단점을 각각 해결하는
    [`@field_serializer`](https://docs.pydantic.dev/2.14/api/functional_serializers/#pydantic.functional_serializers.field_serializer),
    [`@model_serializer`](https://docs.pydantic.dev/2.14/api/functional_serializers/#pydantic.functional_serializers.model_serializer),
    [`@computed_field`](https://docs.pydantic.dev/2.14/api/fields/#pydantic.fields.computed_field) 데코레이터를
    추가했습니다.
    * 이러한 새 데코레이터의 사용법 문서는 [사용자 정의 직렬화기](concepts/serialization.md#serializers)를 참조하세요.
    * 성능 오버헤드와 구현 복잡성으로 인해, 이제 모델 설정에서 `json_encoders`를 지정하는 지원을 사용 중단했습니다.
        이 기능은 원래 사용자 정의 직렬화 로직을 달성하기 위해 추가되었으며, 가장 일반적인 상황에서는
        새로운 직렬화 데코레이터가 더 나은 선택이라고 생각합니다.
* 모델의 서브클래스가 부모 모델의 중첩 필드로 나타날 때 이를 직렬화하는 동작을 변경했습니다.
  V1에서는 항상 서브클래스 인스턴스의 모든 필드를 포함했습니다. V2에서는 모델을 덤프할 때 필드의 어노테이션된
  타입에 정의된 필드만 포함합니다. 이는 일부 우발적인 보안 버그를 방지하는 데 도움이 됩니다.
  (이 동작을 사용하지 않는 방법을 포함한) 자세한 내용은 모델 내보내기 문서의
  [관련 섹션](concepts/serialization.md#subclasses-of-model-like-types)에서 읽을 수 있습니다.
* `GetterDict`는 제거된 `orm_mode`의 구현 세부 사항일 뿐이었으므로 제거되었습니다.
* 많은 경우 생성자에 전달된 인자는 검증과 필요한 경우 강제 변환을 수행하기 위해 **복사**됩니다
  ([문서](concepts/models.md#attribute-copies) 참조).
  이는 생성자에 가변 객체를 인자로 전달하는 경우에 주목할 만합니다.
* `.json()` 메서드는 사용 중단되었으며, `indent`나 `ensure_ascii` 같은 인자와 함께 이 사용 중단된 메서드를
사용하려고 하면 혼란스러운 에러가 발생할 수 있습니다. 최상의 결과를 얻으려면 V2의 동등한 메서드인 `model_dump_json()`으로 전환하세요.
그래도 해당 인자를 사용하고 싶다면 [이 우회 방법](https://github.com/pydantic/pydantic/issues/8825#issuecomment-1946206415)을 사용할 수 있습니다.
* 문자열이 아닌 키 값의 JSON 직렬화는 일반적으로 `str(key)`로 수행되며, 이로 인해 다음과 같은 일부 동작 변경이 발생합니다:

```python {test="skip"}
from pydantic import BaseModel as V2BaseModel
from pydantic.v1 import BaseModel as V1BaseModel


class V1Model(V1BaseModel):
    a: dict[str | None, int]


class V2Model(V2BaseModel):
    a: dict[str | None, int]


v1_model = V1Model(a={None: 123})
v2_model = V2Model(a={None: 123})

# V1
print(v1_model.json())
#> {"a": {"null": 123}}

# V2
print(v2_model.model_dump_json())
#> {"a":{"None":123}}
```

* `model_dump_json()`의 결과는 공간을 절약하기 위해 압축되며, `json.dumps()`의 출력과 항상 정확히 일치하지는 않습니다.
그렇긴 하지만, 두 출력을 맞추기 위해 `json.dumps()` 결과에 사용되는 구분자를 쉽게 수정할 수 있습니다:

```python {test="skip"}
import json

from pydantic import BaseModel as V2BaseModel
from pydantic.v1 import BaseModel as V1BaseModel


class V1Model(V1BaseModel):
    a: list[str]


class V2Model(V2BaseModel):
    a: list[str]


v1_model = V1Model(a=['fancy', 'sushi'])
v2_model = V2Model(a=['fancy', 'sushi'])

# V1
print(v1_model.json())
#> {"a": ["fancy", "sushi"]}

# V2
print(v2_model.model_dump_json())
#> {"a":["fancy","sushi"]}

# Plain json.dumps
print(json.dumps(v2_model.model_dump()))
#> {"a": ["fancy", "sushi"]}

# Modified json.dumps
print(json.dumps(v2_model.model_dump(), separators=(',', ':')))
#> {"a":["fancy","sushi"]}
```

### `pydantic.generics.GenericModel`의 변경 사항

`pydantic.generics.GenericModel` 클래스는 더 이상 필요하지 않으며 제거되었습니다. 대신 이제 `BaseModel` 서브클래스에
직접 `Generic`을 부모 클래스로 추가하기만 하면 제네릭 `BaseModel` 서브클래스를 만들 수 있습니다.
이는 `class MyGenericModel(BaseModel, Generic[T]): ...`와 같은 형태입니다.

V1 모델과 V2 모델을 섞는 것은 지원되지 않습니다. 즉 이러한 제네릭 `BaseModel`(V2)의 타입 매개변수는
V1 모델일 수 없습니다.

에러가 발생하지 않을 수도 있지만, `isinstance` 검사에 *매개변수화된* 제네릭을 사용하지 않을 것을 강력히 권고합니다.

* 예를 들어 `isinstance(my_model, MyGenericModel[int])`를 해서는 안 됩니다.
    그러나 `isinstance(my_model, MyGenericModel)`은 괜찮습니다. (표준 제네릭의 경우 매개변수화된 제네릭으로
    서브클래스 검사를 하면 에러가 발생한다는 점에 유의하세요.)
* 매개변수화된 제네릭에 대해 `isinstance` 검사를 수행해야 한다면, 매개변수화된 제네릭 클래스를 서브클래싱하여
    수행할 수 있습니다. 이는 `class MyIntModel(MyGenericModel[int]): ...`와
    `isinstance(my_model, MyIntModel)`과 같은 형태입니다.

자세한 내용은 [제네릭 모델](concepts/models.md#generic-models) 문서에서 찾을 수 있습니다.

### `pydantic.Field`의 변경 사항

`Field`는 더 이상 JSON 스키마에 추가할 임의의 키워드 인자를 지원하지 않습니다. 대신 JSON 스키마에 추가하려는
모든 추가 데이터는 `json_schema_extra` 키워드 인자에 딕셔너리로 전달해야 합니다.

Pydantic V1에서 `alias` 프로퍼티는 별칭이 설정되지 않았을 때 필드의 이름을 반환합니다.
Pydantic V2에서는 별칭이 설정되지 않았을 때 `None`을 반환하도록 이 동작이 변경되었습니다.

다음 프로퍼티는 `Field`에서 제거되거나 변경되었습니다:

* `const`
* `min_items`(대신 `min_length` 사용)
* `max_items`(대신 `max_length` 사용)
* `unique_items`
* `allow_mutation`(대신 `frozen` 사용)
* `regex`(대신 `pattern` 사용)
* `final`(대신 [typing.Final](../python/library/typing.md#typing.Final) 타입 힌트 사용)

필드 제약 조건은 더 이상 제네릭의 매개변수로 자동으로 내려가지 않습니다.  예를 들어 `my_list: list[str] = Field(pattern=".*")`를 제공하여 리스트의 모든 요소가 정규식과 일치하는지 더 이상 검증할 수 없습니다.  대신 [`typing.Annotated`](../python/library/typing.md#typing.Annotated)를 사용하여 `str` 자체에 어노테이션을 제공하세요: `my_list: list[Annotated[str, Field(pattern=".*")]]`

### 데이터클래스의 변경 사항

Pydantic [데이터클래스](concepts/dataclasses.md)는 `BaseModel`을 서브클래싱하지 않고도 표준 데이터클래스에서 데이터 검증을
활성화하는 데 여전히 유용합니다. Pydantic V2에서는 데이터클래스 동작에 다음과 같은 변경 사항이 도입되었습니다:

* 필드로 사용될 때 데이터클래스(Pydantic 또는 일반)는 더 이상 검증 입력으로 튜플을 받지 않으며, 대신 딕셔너리를
  사용해야 합니다.
* Pydantic 데이터클래스의 `__post_init__`은 이제 검증 전이 아니라 검증 *후에* 호출됩니다.
    * 그 결과 `__post_init_post_parse__` 메서드는 불필요해졌으므로 제거되었습니다.
* Pydantic은 더 이상 Pydantic 데이터클래스에 대해, 초기화자에 전달된 추가 필드를 데이터클래스의 추가 어트리뷰트로
    저장하는 `extra='allow'`를 지원하지 않습니다. 데이터를 구문 분석하는 동안 예상치 못한 필드를 무시하기 위한
    `extra='ignore'`는 여전히 지원되며, 해당 필드는 인스턴스에 저장되지 않을 뿐입니다.
* Pydantic 데이터클래스에는 더 이상 `__pydantic_model__` 어트리뷰트가 없으며, 검증을 수행하거나 다른 기능을 제공하기 위해
    내부 `BaseModel`을 더 이상 사용하지 않습니다.
    * 검증을 수행하거나, JSON 스키마를 생성하거나, V1에서 `__pydantic_model__`이 필요했을 수 있는
        다른 기능을 사용하려면, 이제 데이터클래스를 [`TypeAdapter`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.type_adapter.TypeAdapter)로 감싸고
        ([아래에서 자세히 설명](#introduction-of-typeadapter))
        그 메서드를 사용해야 합니다.
* Pydantic V1에서는 일반(즉 Pydantic이 아닌) 데이터클래스를 필드로 사용하면, 부모 타입의 설정이 마치 데이터클래스 자체의
    설정인 것처럼 사용되었습니다. Pydantic V2에서는 더 이상 그렇지 않습니다.
    * Pydantic V2에서 (`BaseModel`의 `model_config`처럼) 설정을 재정의하려면
        `@dataclass` 데코레이터의 `config` 매개변수를 사용할 수 있습니다.
        예제는 [데이터클래스 설정](concepts/dataclasses.md#dataclass-config)을 참조하세요.

### 설정의 변경 사항

* Pydantic V2에서 모델에 설정을 지정하려면, 설정으로 사용할 키/값 쌍을 가진 딕셔너리로 `model_config`라는 클래스 어트리뷰트를
  설정해야 합니다. 부모 `BaseModel` 서브클래스의 네임스페이스에 `Config`라는 클래스를 만드는 Pydantic V1 동작은
  이제 사용 중단되었습니다.

* 모델을 서브클래싱하면 `model_config` 어트리뷰트가 상속됩니다. 이는 많은 모델에 주어진 설정을 가진
베이스 클래스를 사용하고 싶을 때 유용합니다. `class MyModel(Model1, Model2)`처럼 여러 `BaseModel` 서브클래스를 상속하면,
두 모델의 `model_config` 어트리뷰트에 있는 기본값이 아닌 설정이 병합되며, 둘 다에 정의된 설정은 `Model2`의 것이
`Model1`의 것을 재정의한다는 점에 유의하세요.

* 다음 설정이 제거되었습니다:
    * `allow_mutation` — 제거되었습니다. [`frozen`](https://docs.pydantic.dev/2.14/api/config/#pydantic.config.ConfigDict.frozen)을 동등하게 사용할 수 있습니다(현재 사용의 반대).
    * `error_msg_templates`
    * `fields` — 여러 버그의 원인이었으므로 제거되었습니다.
      필드에 `Annotated`를 사용하여 원하는 대로 수정할 수 있습니다.
    * `getter_dict` — `orm_mode`가 제거되었으며, 이 구현 세부 사항은 더 이상 필요하지 않습니다.
    * `smart_union` - Pydantic V2의 기본 `union_mode`는 `'smart'`입니다.
    * `underscore_attrs_are_private` — Pydantic V2의 동작은 이제 Pydantic V1에서 이것이 항상 `True`로
      설정된 것과 같습니다.
    * `json_loads`
    * `json_dumps`
    * `copy_on_model_validation`
    * `post_init_call`

* 다음 설정의 이름이 변경되었습니다:
    * `allow_population_by_field_name` → `populate_by_name`(v2.11부터는 `validate_by_name`)
    * `anystr_lower` → `str_to_lower`
    * `anystr_strip_whitespace` → `str_strip_whitespace`
    * `anystr_upper` → `str_to_upper`
    * `keep_untouched` → `ignored_types`
    * `max_anystr_length` → `str_max_length`
    * `min_anystr_length` → `str_min_length`
    * `orm_mode` → `from_attributes`
    * `schema_extra` → `json_schema_extra`
    * `validate_all` → `validate_default`

자세한 내용은 [`ConfigDict` API 레퍼런스](https://docs.pydantic.dev/2.14/api/config/#pydantic.config.ConfigDict)를 참조하세요.

### 검증기의 변경 사항

#### `@validator`와 `@root_validator`가 사용 중단됨

* `@validator`는 사용 중단되었으며, 여러 새 기능과 개선 사항을 제공하는
    [`@field_validator`](concepts/validators.md)로 대체해야 합니다.
    * 새로운 `@field_validator` 데코레이터에는 `each_item` 키워드 인자가 없습니다. 제네릭 컨테이너 안의 항목에
        적용하려는 검증기는 타입 인자에 어노테이션을 지정하여 추가해야 합니다. 자세한 내용은
        [Annotated 메타데이터의 검증기](concepts/types.md#using-the-annotated-pattern)를 참조하세요.
        이는 `list[Annotated[int, Field(ge=0)]]`와 같은 형태입니다
    * 사용 중단된 `@validator` 데코레이터를 계속 사용하더라도, 검증기 함수의 시그니처에 더 이상 `field`나
        `config` 인자를 추가할 수 없습니다. 이에 접근해야 한다면 `@field_validator`로
        마이그레이션해야 합니다. 자세한 내용은 [다음 섹션](#changes-to-validators-allowed-signatures)을
        참조하세요.
    * 검증기 함수에 `always=True` 키워드 인자를 사용하면, 사용자 정의 검증기뿐 아니라 어노테이션된 타입의 표준
        검증기*도* 기본값에 적용된다는 점에 유의하세요. 예를 들어 아래의 검증기는 결코 에러를 내지 않음에도
        다음 코드는 `ValidationError`를 발생시킵니다:

!!! note
    이를 피하려면 `Field` 함수의 `validate_default` 인자를 사용할 수 있습니다. `True`로 설정하면 Pydantic v1의 `always=True` 동작을 모방합니다. 그러나 더 많은 유연성과 제어를 제공하므로 `validate_default`를 사용하는 새로운 방식을 권장합니다.

```python {test="skip"}
from pydantic import BaseModel, validator


class Model(BaseModel):
    x: str = 1

    @validator('x', always=True)
    @classmethod
    def validate_x(cls, v):
        return v


Model()
```

* `@root_validator`는 사용 중단되었으며, 역시 새 기능과 개선 사항을 제공하는
    [`@model_validator`](https://docs.pydantic.dev/2.14/api/functional_validators/#pydantic.functional_validators.model_validator)로 대체해야 합니다.
    허용되는 시그니처가 변경되었다는 점에 유의하세요([관련 문서](concepts/validators.md#model-validators) 참조).
    * 일부 상황(예: `model_config['validate_assignment'] is True`일 때의 대입)에서
        `@model_validator` 데코레이터는 값의 딕셔너리가 아니라 모델의 인스턴스를 받습니다. 이 경우를
        처리하는 데 주의해야 할 수 있습니다.
    * 사용 중단된 `@root_validator` 데코레이터를 계속 사용하더라도, 검증 로직의 리팩터링으로 인해
        더 이상 `skip_on_failure=False`로 실행할 수 없습니다(이는 이 키워드 인자의 기본값이므로
        명시적으로 `True`로 설정해야 합니다).

#### `@validator`에서 허용되는 시그니처의 변경 사항

Pydantic V1에서 `@validator`로 감싼 함수는 검증 대상에 대한 메타데이터를 담은 키워드 인자를 받을 수 있었습니다.
이러한 인자 중 일부는 Pydantic V2의 `@field_validator`에서 제거되었습니다:

* `config`: Pydantic V2의 설정은 이제 클래스가 아니라 딕셔너리이므로, 이 인자는 더 이상 하위 호환되지
    않습니다. 설정에 접근해야 한다면 `@field_validator`로 마이그레이션하고 `info.config`를
    사용해야 합니다.
* `field`: 이 인자는 `ModelField` 객체였으며, 이는 Pydantic V2에 더 이상 존재하지 않는 준내부
    클래스였습니다. 이 정보의 대부분은 `info.field_name`의 필드 이름으로 `cls.model_fields`를
    인덱싱하여 여전히 접근할 수 있습니다

```python
from pydantic import BaseModel, ValidationInfo, field_validator


class Model(BaseModel):
    x: int

    @field_validator('x')
    def val_x(cls, v: int, info: ValidationInfo) -> int:
        assert info.config is not None
        print(info.config.get('title'))
        #> Model
        print(cls.model_fields[info.field_name].is_required())
        #> True
        return v


Model(x=1)
```

#### 검증기에서 `TypeError`가 더 이상 `ValidationError`로 변환되지 않음

이전에는 검증기 함수 안에서 `TypeError`를 발생시키면 그 에러가 `ValidationError`로 감싸였으며,
(FastAPI의 경우처럼) 어떤 경우에는 이 에러가 최종 사용자에게 표시될 수 있었습니다. 이는 여러 바람직하지 않은 동작으로
이어졌습니다 &mdash; 예를 들어 잘못된 시그니처로 함수를 호출하면 사용자에게 보이는
`ValidationError`가 발생할 수 있었습니다.

그러나 Pydantic V2에서는 검증기에서 `TypeError`가 발생하면 더 이상 `ValidationError`로 변환되지
않습니다:

```python
import pytest

from pydantic import BaseModel, field_validator


class Model(BaseModel):
    x: int

    @field_validator('x')
    def val_x(cls, v: int) -> int:
        return str.lower(v)  # raises a TypeError


with pytest.raises(TypeError):
    Model(x=1)
```

이는 모든 검증 데코레이터에 적용됩니다.

#### 검증기 동작의 변경 사항

Pydantic V2에는 타입 강제 변환에 대한 일부 변경 사항이 포함됩니다. 예를 들면 다음과 같습니다:

* `int`, `float`, `Decimal` 값을 문자열로 강제 변환하는 것은 이제 선택 사항이며 기본적으로 비활성화되어 있습니다.
  [숫자를 문자열로 강제 변환](https://docs.pydantic.dev/2.14/api/config/#pydantic.config.ConfigDict.coerce_numbers_to_str)을 참조하세요.
* 쌍의 이터러블은 더 이상 딕셔너리로 강제 변환되지 않습니다.

Pydantic V2의 타입 강제 변환 기본값에 대한 자세한 내용은 [변환 표](concepts/conversion_table.md)를 참조하세요.

#### `allow_reuse` 키워드 인자는 더 이상 필요하지 않음

이전에 Pydantic은 흔한 실수의 원인이었기 때문에 데코레이터에서 "재사용된" 함수를 추적했습니다.
이는 함수의 정규화된 전체 이름(모듈 이름 + 함수 이름)을 비교하는 방식이었으며, 거짓 양성이 발생할 수
있었습니다. 의도적인 경우 `allow_reuse` 키워드 인자를 사용하여 이를 비활성화할 수 있었습니다.

반복적으로 정의된 함수를 감지하는 접근 방식은 단일 클래스 안에서의 재정의에 대해서만 에러를 내도록 전면 개편되었으며,
이로써 거짓 양성이 줄어들고 단일 클래스 정의에서 같은 이름의 메서드를 여러 번 정의할 때 타입 검사기와 린터가
내는 에러와 동작이 더 일치하게 되었습니다.

거의 모든 경우, `allow_reuse=True`를 사용하고 있었다면 해당 키워드 인자를 삭제하기만 하면
예상대로 계속 동작할 것입니다.

#### `@validate_arguments`의 이름이 `@validate_call`로 변경됨

Pydantic V2에서 `@validate_arguments` 데코레이터의 이름이 `@validate_call`로 변경되었습니다.

Pydantic V1에서 데코레이트된 함수에는 `raw_function`, (데코레이트된 함수를 실제로 호출하지 않고 인자를 검증하는 데
사용할 수 있었던) `validate` 같은 여러 어트리뷰트가 추가되었습니다. 이러한 어트리뷰트의 사용이 제한적이고
구현이 성능 지향적으로 변경되었으므로, `@validate_call`에서는 이 기능을
유지하지 않았습니다.

### 입력 타입이 유지되지 않음

Pydantic V1에서는 제네릭 컬렉션에 대한 모든 필드 입력이 필드 어노테이션의 적절한 하위 타입일 때 그 타입을 유지하기 위해
많은 노력을 기울였습니다. 예를 들어 어노테이션 `Mapping[str, int]`가 주어졌을 때 `collection.Counter()`를
전달하면 값으로 `collection.Counter()`를 얻었습니다.

V2에서 이 동작을 지원하면 일반적인 경우의 성능에 부정적인 영향을 미치고(매번 타입을 확인해야 하므로)
검증에 많은 복잡성이 추가됩니다. 게다가 V1에서도 이 동작은 일관성이 없고 부분적으로 깨져 있었습니다.
많은 타입(`str`, `UUID` 등)에서 동작하지 않았으며, 제네릭 컬렉션의 경우 많은 특수 처리 없이는
원래 입력을 올바르게 다시 만드는 것이 불가능합니다
(`ChainMap`을 생각해 보세요. 예를 들어 문자열을 int로 강제 변환하는 경우 검증 후에 값을 교체해야 하므로
입력을 다시 만들어야 합니다).

Pydantic V2에서는 더 이상 모든 경우에 입력 타입을 유지하려고 하지 않습니다. 대신 출력 타입이 타입 어노테이션과
일치한다는 것만 약속합니다.

`Mapping` 예제로 돌아가면, 출력이 유효한 `Mapping`일 것이라고 약속하며, 실제로는 일반
`dict`가 됩니다:

```python
from collections.abc import Mapping

from pydantic import TypeAdapter


class MyDict(dict):
    pass


ta = TypeAdapter(Mapping[str, int])
v = ta.validate_python(MyDict())
print(type(v))
#> <class 'dict'>
```

출력 타입이 특정 타입이기를 원한다면, 그렇게 어노테이션을 지정하거나 사용자 정의 검증기를 구현하는 것을 고려하세요:

```python
from collections.abc import Mapping
from typing import Annotated, Any, TypeVar

from pydantic import (
    TypeAdapter,
    ValidationInfo,
    ValidatorFunctionWrapHandler,
    WrapValidator,
)


def restore_input_type(
    value: Any, handler: ValidatorFunctionWrapHandler, _info: ValidationInfo
) -> Any:
    return type(value)(handler(value))


T = TypeVar('T')
PreserveType = Annotated[T, WrapValidator(restore_input_type)]


ta = TypeAdapter(PreserveType[Mapping[str, int]])


class MyDict(dict):
    pass


v = ta.validate_python(MyDict())
assert type(v) is MyDict
```

모든 곳에서 입력 타입을 유지한다고 약속하지는 않지만, `BaseModel`의 서브클래스와 데이터클래스에 대해서는
입력 타입을 *유지합니다*:

```python
import pydantic.dataclasses
from pydantic import BaseModel


class InnerModel(BaseModel):
    x: int


class OuterModel(BaseModel):
    inner: InnerModel


class SubInnerModel(InnerModel):
    y: int


m = OuterModel(inner=SubInnerModel(x=1, y=2))
print(m)
#> inner=SubInnerModel(x=1, y=2)


@pydantic.dataclasses.dataclass
class InnerDataclass:
    x: int


@pydantic.dataclasses.dataclass
class SubInnerDataclass(InnerDataclass):
    y: int


@pydantic.dataclasses.dataclass
class OuterDataclass:
    inner: InnerDataclass


d = OuterDataclass(inner=SubInnerDataclass(x=1, y=2))
print(d)
#> OuterDataclass(inner=SubInnerDataclass(x=1, y=2))
```

### 표준 타입 처리의 변경 사항

#### 딕셔너리

쌍의 이터러블(빈 이터러블 포함)은 더 이상 `dict` 타입 필드의 검증을 통과하지 못합니다.

#### 유니언

유니언 타입은 여전히 왼쪽에서 오른쪽으로 각 선택지의 검증을 시도하지만, 이제 올바른 타입이 입력이 검증을 통과하는
첫 번째 선택지가 아니더라도 가능한 한 입력의 타입을 유지합니다.
이를 보여 주는 다음 예제를 살펴보세요:

```python
from pydantic import BaseModel


class Model(BaseModel):
    x: int | str


print(Model(x='1'))
#> x='1'
```

Pydantic V1에서는 값이 `int`로 검증을 통과하므로 출력 결과가 `x=1`이었을 것입니다.
Pydantic V2에서는 값이 경우 중 하나의 인스턴스임을 인식하고 표준 유니언 검증을 단락시킵니다.

V1의 단락되지 않는 왼쪽에서 오른쪽 동작으로 되돌리려면, 유니언에 `Field(union_mode='left_to_right')` 어노테이션을 지정하세요.
자세한 내용은 [유니언 모드](concepts/unions.md#union-modes)를 참조하세요.

#### 필수, 선택적, 널 허용 필드

Pydantic V2는 `Optional`로 어노테이션된 필드가 필수(즉 기본값이 없음)인지 아닌지(즉 `None` 또는 해당 타입의 다른 값을
기본값으로 가짐) 지정하는 로직의 일부를 변경했으며, 이제 `dataclasses`의 동작과 더 가깝게 일치합니다.
마찬가지로 `Any`로 어노테이션된 필드에는 더 이상 `None`이라는 기본값이 없습니다.

다음 표는 V2에서 필드 어노테이션의 동작을 설명합니다:

| 상태                                                   | 필드 정의                   |
|-------------------------------------------------------|-----------------------------|
| 필수, `None`일 수 없음                                 | `f1: str`                   |
| 필수 아님, `None`일 수 없음, 기본값은 `'abc'`          | `f2: str = 'abc'`           |
| 필수, `None`일 수 있음                                 | `f3: Optional[str]`         |
| 필수 아님, `None`일 수 있음, 기본값은 `None`           | `f4: Optional[str] = None`  |
| 필수 아님, `None`일 수 있음, 기본값은 `'abc'`          | `f5: Optional[str] = 'abc'` |
| 필수, 모든 타입일 수 있음(`None` 포함)                 | `f6: Any`                   |
| 필수 아님, 모든 타입일 수 있음(`None` 포함)            | `f7: Any = None`            |

!!! note
    `typing.Optional[T]`로 어노테이션된 필드는 필수이며 `None` 값을 허용합니다.
    필드의 기본값이 `None`이라는 의미가 아닙니다. *(이는 V1에서 호환성을 깨는 변경입니다.)*

!!! note
    기본값이 제공되면 필드는 필수가 아니게 됩니다.

다음은 위의 내용을 보여 주는 코드 예제입니다:

```python {lint="skip"}
from typing import Optional

from pydantic import BaseModel, ValidationError


class Foo(BaseModel):
    f1: str  # required, cannot be None
    f2: Optional[str]  # required, can be None - same as str | None
    f3: Optional[str] = None  # not required, can be None
    f4: str = 'Foobar'  # not required, but cannot be None


try:
    Foo(f1=None, f2=None, f4='b')
except ValidationError as e:
    print(e)
    """
    1 validation error for Foo
    f1
      Input should be a valid string [type=string_type, input_value=None, input_type=NoneType]
    """
```

#### 문자열의 패턴 / 정규식

Pydantic V1은 Python의 정규식 라이브러리를 사용했습니다. Pydantic V2는 Rust [regex 크레이트][regex crate]를 사용합니다.
이 크레이트는 단순히 "정규식의 Rust 버전"이 아니라, 정규식에 대한 완전히 다른 접근 방식입니다.
특히 몇 가지 기능(룩어라운드와 역참조)을 포기하는 대신 문자열의 선형 시간 검색을 보장합니다.
우리는 이것이 할 만한 절충이라고 생각합니다. 특히 Pydantic은 신뢰할 수 없는 입력을 검증하는 데 사용되므로, 신뢰할 수 없는 입력에 따라 우발적으로 지수 시간에 실행되지 않도록 보장하는 것이 중요하기 때문입니다.
반면 이러한 기능을 사용하지 않는 사람에게는 복잡한 정규식 검증이 Rust에서 선형 시간으로 수행되므로 몇 자릿수나 더 빠를 것입니다.

여전히 Python의 정규식 라이브러리를 사용하고 싶다면 [`regex_engine`](https://docs.pydantic.dev/2.14/api/config/#pydantic.config.ConfigDict.regex_engine) 설정을 사용할 수 있습니다.

[regex crate]: https://github.com/rust-lang/regex

### 부동 소수점에서 정수로의 타입 변환

V1에서는 필드가 `int`로 어노테이션되면 모든 float 값이 허용되었으며, float 값에 0이 아닌 소수 부분이 있으면 데이터 손실이
발생할 수 있었습니다. V2에서는 소수 부분이 0인 경우에만 부동 소수점에서 정수로의 타입 변환이
허용됩니다:

```python
from pydantic import BaseModel, ValidationError


class Model(BaseModel):
    x: int


print(Model(x=10.0))
#> x=10
try:
    Model(x=10.2)
except ValidationError as err:
    print(err)
    """
    1 validation error for Model
    x
      Input should be a valid integer, got a number with a fractional part [type=int_from_float, input_value=10.2, input_type=float]
    """
```

### `TypeAdapter`의 도입

Pydantic V1은 `BaseModel`이 아닌 타입을 검증하거나 직렬화하는 지원이 약했습니다.

이를 다루려면 "루트" 모델을 만들거나 `pydantic.tools`의 유틸리티 함수
(`parse_obj_as`와 `schema_of`)를 사용해야 했습니다.

Pydantic V2에서는 이것이 *훨씬* 쉬워졌습니다. [`TypeAdapter`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.type_adapter.TypeAdapter) 클래스를 사용하면
임의의 타입에 대해 검증, 직렬화, JSON 스키마 생성을 수행하는 메서드를 가진 객체를 만들 수 있습니다.
이는 (현재 사용 중단된) `parse_obj_as`와 `schema_of`를 완전히 대체하며,
"루트" 모델의 일부 사용 사례도 다룹니다. ([위에서 설명한](#changes-to-pydanticbasemodel)
[`RootModel`](concepts/models.md#rootmodel-and-custom-root-types)이 나머지를 다룹니다.)

```python
from pydantic import TypeAdapter

adapter = TypeAdapter(list[int])
assert adapter.validate_python(['1', '2', '3']) == [1, 2, 3]
print(adapter.json_schema())
#> {'items': {'type': 'integer'}, 'type': 'array'}
```

일반적인 타입 검사기로 제네릭 타입을 추론하는 데 한계가 있으므로, 일부 상황에서 올바른 타이핑을 얻으려면
제네릭 매개변수를 명시적으로 지정해야 할 수 있습니다:

```python {test="skip"}
from pydantic import TypeAdapter

adapter = TypeAdapter[str | int](str | int)
...
```

자세한 내용은 [타입 어댑터](concepts/type_adapter.md)를 참조하세요.

### 사용자 정의 타입 정의하기

pydantic에서 사용자 정의 타입을 정의하는 방법을 완전히 개편했습니다.

`pydantic-core` 스키마와 JSON 스키마를 모두 생성하기 위한 훅을 노출하여, 자체 사용자 정의 타입을 사용할 때도
Pydantic V2의 모든 성능상의 이점을 얻을 수 있습니다.

또한 [`typing.Annotated`](../python/library/typing.md#typing.Annotated)를 사용하여 자체 타입에 사용자 정의 검증을 추가하는 방법도 도입했습니다.

주요 변경 사항은 다음과 같습니다:

* `__get_validators__`는 `__get_pydantic_core_schema__`로 대체해야 합니다.
  자세한 내용은 [사용자 정의 데이터 타입](concepts/types.md#customizing_validation_with_get_pydantic_core_schema)을 참조하세요.
* `__modify_schema__`는 `__get_pydantic_json_schema__`가 됩니다.
  자세한 내용은 [JSON 스키마 사용자 정의](concepts/json_schema.md#customizing-json-schema)를 참조하세요.

추가로, 타입 자체를 수정하는 대신 [`typing.Annotated`](../python/library/typing.md#typing.Annotated)로 어노테이션을 지정하여 타입의 `__get_pydantic_core_schema__`와
`__get_pydantic_json_schema__` 함수를 수정하거나 제공할 수 있습니다.
이는 서드파티 타입을 Pydantic과 통합하기 위한 강력하고 유연한 메커니즘을 제공하며, 어떤 경우에는
사용자 정의 타입의 한계를 우회하기 위해 Pydantic V1에서 도입된 임시방편을 제거하는 데 도움이 될 수 있습니다.

자세한 내용은 [사용자 정의 데이터 타입](concepts/types.md#custom-types)을 참조하세요.

### JSON 스키마 생성의 변경 사항

우리는 수년에 걸쳐 pydantic이 생성하는 JSON 스키마를 변경해 달라는 많은 요청을 받았습니다.

Pydantic V2에서는 흔한 요청 중 상당수를 해결하려고 했습니다:

* `Optional` 필드의 JSON 스키마는 이제 `null` 값이 허용됨을 나타냅니다.
* `Decimal` 타입은 이제 JSON 스키마에서 문자열로 노출되며, 문자열로 직렬화됩니다.
* JSON 스키마는 더 이상 네임드 튜플을 네임드 튜플로 유지하지 않습니다.
* 기본적으로 생성되는 JSON 스키마는 이제 draft 2020-12를 대상으로 합니다(일부 OpenAPI 확장 포함).
* 검증의 입력을 나타내는 JSON 스키마와 직렬화의 출력을 나타내는 JSON 스키마가 다를 때,
    이제 어느 것을 원하는지 지정할 수 있습니다.

그러나 수년에 걸쳐 합리적인 요청이 많이 있었지만 구현하지 않기로 한 변경 사항도 있습니다.

Pydantic V1에서는 직접 변경을 구현할 의향이 있더라도 JSON 스키마 생성 과정에 다양한 재귀 함수 호출이 포함되어 있어
매우 어려웠습니다. 하나를 재정의하려면 전체 구현을 복사하여 수정해야
했습니다.

Pydantic V2의 설계 목표 중 하나는 JSON 스키마 생성을 더 쉽게 사용자 정의할 수 있게 하는 것이었습니다. 이를 위해
타입의 pydantic-core 스키마를 JSON 스키마로 변환하는 과정을 구현하는
[`GenerateJsonSchema`](https://docs.pydantic.dev/2.14/api/json_schema/#pydantic.json_schema.GenerateJsonSchema) 클래스를
도입했습니다. 설계상 이 클래스는 JSON 스키마 생성 과정을 더 작은 메서드로 나누며, 서브클래스에서 이를
쉽게 재정의하여 JSON 스키마를 생성하는 "전역적인" 접근 방식을 수정할 수 있습니다.

JSON 스키마를 생성하는 데 사용할 수 있는 여러 메서드(`BaseModel.model_json_schema`나
`TypeAdapter.json_schema` 등)는 키워드 인자 `schema_generator: type[GenerateJsonSchema] = GenerateJsonSchema`를 받으며,
사용자 정의 서브클래스를 이 메서드들에 전달하여 자체 JSON 스키마 생성 접근 방식을 사용할 수 있습니다.

이를 통해 우리가 내린 선택에 동의하지 않거나, Pydantic V2에서 변경된 Pydantic V1의 동작에 의존하고 있다면,
사용자 정의 `schema_generator`를 사용하고 애플리케이션에 필요한 대로 `GenerateJsonSchema` 클래스를
수정할 수 있기를 바랍니다.

### `BaseSettings`가 `pydantic-settings`로 이동됨

Pydantic [설정 관리](concepts/pydantic_settings.md)의 기본 객체인
[`BaseSettings`](https://docs.pydantic.dev/2.14/api/pydantic_settings/#pydantic_settings.BaseSettings)는 별도의 패키지인
[`pydantic-settings`](https://github.com/pydantic/pydantic-settings)로 이동되었습니다.

또한 `parse_env_var` 클래스 메서드가 제거되었습니다. 따라서 자체 구문 분석 함수를 사용하려면
[설정 소스를 사용자 정의](concepts/pydantic_settings.md#customise-settings-sources)해야
합니다.

### 색상과 결제 카드 번호가 `pydantic-extra-types`로 이동됨

다음 특수 용도 타입은
[Pydantic Extra Types](https://github.com/pydantic/pydantic-extra-types) 패키지로 이동되었으며,
필요한 경우 별도로 설치할 수 있습니다.

* [색상 타입](https://docs.pydantic.dev/2.14/api/pydantic_extra_types_color/)
* [결제 카드 번호](https://docs.pydantic.dev/2.14/api/pydantic_extra_types_payment/)

### `pydantic.networks`의 Url 및 Dsn 타입이 더 이상 `str`을 상속하지 않음

Pydantic V1에서는 [`AnyUrl`](https://docs.pydantic.dev/2.14/api/networks/#pydantic.networks.AnyUrl) 타입이 `str`을 상속했고, 다른 모든
`Url`과 `Dsn` 타입이 이를 상속했습니다. Pydantic V2에서 이 타입들은 `Annotated`를 사용하여 두 개의 새로운 클래스 `Url`과
`MultiHostUrl` 위에 만들어집니다.

`str`을 상속하는 데는 장단점이 있었으며, V2에서는 이를 제거하는 것이 더 낫다고 판단했습니다. `str`을 기대하는 API에서
이 타입들을 사용하려면 이제 (`str(url)`로) 변환해야 합니다.

Pydantic V2는 URL 검증에 Rust의 [Url](https://crates.io/crates/url) 크레이트를 사용합니다.
일부 URL 검증은 V1의 이전 동작과 조금 다릅니다.
주목할 만한 차이점 하나는 새로운 `Url` 타입이 경로가 포함되지 않은 경우 `Url` 타입 생성자의 인자에 슬래시가 지정되지
않았더라도 검증된 버전에 슬래시를 덧붙인다는 것입니다. 이 동작은 아래 예제를 참조하세요:

```python
from pydantic import AnyUrl

assert str(AnyUrl(url='https://google.com')) == 'https://google.com/'
assert str(AnyUrl(url='https://google.com/')) == 'https://google.com/'
assert str(AnyUrl(url='https://google.com/api')) == 'https://google.com/api'
assert str(AnyUrl(url='https://google.com/api/')) == 'https://google.com/api/'
```

슬래시가 덧붙지 않는 이전 동작을 여전히 사용하고 싶다면 이 [해결책](https://github.com/pydantic/pydantic/issues/7186#issuecomment-1690235887)을 살펴보세요.

### 제약된 타입

`Constrained*` 클래스는 *제거*되었으며, `Annotated[<type>, Field(...)]`로 대체해야 합니다. 예를 들어:

```python {test="skip"}
from pydantic import BaseModel, ConstrainedInt


class MyInt(ConstrainedInt):
    ge = 0


class Model(BaseModel):
    x: MyInt
```

...는 다음과 같이 됩니다:

```python
from typing import Annotated

from pydantic import BaseModel, Field

MyInt = Annotated[int, Field(ge=0)]


class Model(BaseModel):
    x: MyInt
```

자세한 내용은 [`Annotated`를 통한 타입 합성](concepts/types.md#using-the-annotated-pattern) 문서에서
읽어 보세요.

`ConstrainedStr`의 경우 대신 [`StringConstraints`](https://docs.pydantic.dev/2.14/api/types/#pydantic.types.StringConstraints)를 사용할 수 있습니다.

### Mypy 플러그인

Pydantic V2에는 `pydantic.mypy`에 [mypy](https://mypy.readthedocs.io/en/stable/extending_mypy.html#configuring-mypy-to-use-plugins) 플러그인이
포함되어 있습니다.

[V1 기능](#continue-using-pydantic-v1-features)을 사용할 때는
`pydantic.v1.mypy` 플러그인도 활성화해야 할 수 있습니다.

mypy 플러그인을 설정하려면:

=== "`mypy.ini`"

    ```ini
    [mypy]
    plugins = pydantic.mypy, pydantic.v1.mypy  # include `.v1.mypy` if required.
    ```

=== "`pyproject.toml`"

    ```toml
    [tool.mypy]
    plugins = [
        "pydantic.mypy",
        "pydantic.v1.mypy",  # include `.v1.mypy` if required.
    ]
    ```

## 기타 변경 사항

* [`email-validator<2.0.0`](https://github.com/JoshData/python-email-validator) 지원을 중단했습니다.
  `pip install -U email-validator`를 사용하여 업데이트하세요.

## Pydantic V2에서 이동된 것

| Pydantic V1 | Pydantic V2 |
| --- | --- |
| `pydantic.BaseSettings` | [`pydantic_settings.BaseSettings`](#basesettings-has-moved-to-pydantic-settings) |
| `pydantic.color` | [`pydantic_extra_types.color`](https://docs.pydantic.dev/2.14/api/pydantic_extra_types_color/#pydantic_extra_types.color) |
| `pydantic.types.PaymentCardBrand` | [`pydantic_extra_types.PaymentCardBrand`](#color-and-payment-card-numbers-moved-to-pydantic-extra-types) |
| `pydantic.types.PaymentCardNumber` | [`pydantic_extra_types.PaymentCardNumber`](#color-and-payment-card-numbers-moved-to-pydantic-extra-types) |
| `pydantic.utils.version_info` | [`pydantic.version.version_info`](https://docs.pydantic.dev/2.14/api/version/#pydantic.version.version_info) |
| `pydantic.error_wrappers.ValidationError` | [`pydantic.ValidationError`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.ValidationError) |
| `pydantic.utils.to_camel` | [`pydantic.alias_generators.to_pascal`](https://docs.pydantic.dev/2.14/api/config/#pydantic.alias_generators.to_pascal) |
| `pydantic.utils.to_lower_camel` | [`pydantic.alias_generators.to_camel`](https://docs.pydantic.dev/2.14/api/config/#pydantic.alias_generators.to_camel) |
| `pydantic.PyObject` | [`pydantic.ImportString`](https://docs.pydantic.dev/2.14/api/types/#pydantic.types.ImportString) |

## Pydantic V2에서 사용 중단되고 이동된 것

| Pydantic V1 | Pydantic V2 |
| --- | --- |
| `pydantic.tools.schema_of` | `pydantic.deprecated.tools.schema_of` |
| `pydantic.tools.parse_obj_as` | `pydantic.deprecated.tools.parse_obj_as` |
| `pydantic.tools.schema_json_of` | `pydantic.deprecated.tools.schema_json_of` |
| `pydantic.json.pydantic_encoder` | `pydantic.deprecated.json.pydantic_encoder` |
| `pydantic.validate_arguments` | `pydantic.deprecated.decorator.validate_arguments` |
| `pydantic.json.custom_pydantic_encoder` | `pydantic.deprecated.json.custom_pydantic_encoder` |
| `pydantic.json.ENCODERS_BY_TYPE` | `pydantic.deprecated.json.ENCODERS_BY_TYPE` |
| `pydantic.json.timedelta_isoformat` | `pydantic.deprecated.json.timedelta_isoformat` |
| `pydantic.decorator.validate_arguments` | `pydantic.deprecated.decorator.validate_arguments` |
| `pydantic.class_validators.validator` | `pydantic.deprecated.class_validators.validator` |
| `pydantic.class_validators.root_validator` | `pydantic.deprecated.class_validators.root_validator` |
| `pydantic.utils.deep_update` | `pydantic.v1.utils.deep_update` |
| `pydantic.utils.GetterDict` | `pydantic.v1.utils.GetterDict` |
| `pydantic.utils.lenient_issubclass` | `pydantic.v1.utils.lenient_issubclass` |
| `pydantic.utils.lenient_isinstance` | `pydantic.v1.utils.lenient_isinstance` |
| `pydantic.utils.is_valid_field` | `pydantic.v1.utils.is_valid_field` |
| `pydantic.utils.update_not_none` | `pydantic.v1.utils.update_not_none` |
| `pydantic.utils.import_string` | `pydantic.v1.utils.import_string` |
| `pydantic.utils.Representation` | `pydantic.v1.utils.Representation` |
| `pydantic.utils.ROOT_KEY` | `pydantic.v1.utils.ROOT_KEY` |
| `pydantic.utils.smart_deepcopy` | `pydantic.v1.utils.smart_deepcopy` |
| `pydantic.utils.sequence_like` | `pydantic.v1.utils.sequence_like` |

## Pydantic V2에서 제거된 것

* `pydantic.ConstrainedBytes`
* `pydantic.ConstrainedDate`
* `pydantic.ConstrainedDecimal`
* `pydantic.ConstrainedFloat`
* `pydantic.ConstrainedFrozenSet`
* `pydantic.ConstrainedInt`
* `pydantic.ConstrainedList`
* `pydantic.ConstrainedSet`
* `pydantic.ConstrainedStr`
* `pydantic.JsonWrapper`
* `pydantic.NoneBytes`
    * `None | bytes`의 별칭이었습니다.
* `pydantic.NoneStr`
    * `None | str`의 별칭이었습니다.
* `pydantic.NoneStrBytes`
    * `None | str | bytes`의 별칭이었습니다.
* `pydantic.Protocol`
* `pydantic.Required`
* `pydantic.StrBytes`
    * `str | bytes`의 별칭이었습니다.
* `pydantic.compiled`
* `pydantic.config.get_config`
* `pydantic.config.inherit_config`
* `pydantic.config.prepare_config`
* `pydantic.create_model_from_namedtuple`
* `pydantic.create_model_from_typeddict`
* `pydantic.dataclasses.create_pydantic_model_from_dataclass`
* `pydantic.dataclasses.make_dataclass_validator`
* `pydantic.dataclasses.set_validation`
* `pydantic.datetime_parse.parse_date`
* `pydantic.datetime_parse.parse_time`
* `pydantic.datetime_parse.parse_datetime`
* `pydantic.datetime_parse.parse_duration`
* `pydantic.error_wrappers.ErrorWrapper`
* `pydantic.errors.AnyStrMaxLengthError`
* `pydantic.errors.AnyStrMinLengthError`
* `pydantic.errors.ArbitraryTypeError`
* `pydantic.errors.BoolError`
* `pydantic.errors.BytesError`
* `pydantic.errors.CallableError`
* `pydantic.errors.ClassError`
* `pydantic.errors.ColorError`
* `pydantic.errors.ConfigError`
* `pydantic.errors.DataclassTypeError`
* `pydantic.errors.DateError`
* `pydantic.errors.DateNotInTheFutureError`
* `pydantic.errors.DateNotInThePastError`
* `pydantic.errors.DateTimeError`
* `pydantic.errors.DecimalError`
* `pydantic.errors.DecimalIsNotFiniteError`
* `pydantic.errors.DecimalMaxDigitsError`
* `pydantic.errors.DecimalMaxPlacesError`
* `pydantic.errors.DecimalWholeDigitsError`
* `pydantic.errors.DictError`
* `pydantic.errors.DurationError`
* `pydantic.errors.EmailError`
* `pydantic.errors.EnumError`
* `pydantic.errors.EnumMemberError`
* `pydantic.errors.ExtraError`
* `pydantic.errors.FloatError`
* `pydantic.errors.FrozenSetError`
* `pydantic.errors.FrozenSetMaxLengthError`
* `pydantic.errors.FrozenSetMinLengthError`
* `pydantic.errors.HashableError`
* `pydantic.errors.IPv4AddressError`
* `pydantic.errors.IPv4InterfaceError`
* `pydantic.errors.IPv4NetworkError`
* `pydantic.errors.IPv6AddressError`
* `pydantic.errors.IPv6InterfaceError`
* `pydantic.errors.IPv6NetworkError`
* `pydantic.errors.IPvAnyAddressError`
* `pydantic.errors.IPvAnyInterfaceError`
* `pydantic.errors.IPvAnyNetworkError`
* `pydantic.errors.IntEnumError`
* `pydantic.errors.IntegerError`
* `pydantic.errors.InvalidByteSize`
* `pydantic.errors.InvalidByteSizeUnit`
* `pydantic.errors.InvalidDiscriminator`
* `pydantic.errors.InvalidLengthForBrand`
* `pydantic.errors.JsonError`
* `pydantic.errors.JsonTypeError`
* `pydantic.errors.ListError`
* `pydantic.errors.ListMaxLengthError`
* `pydantic.errors.ListMinLengthError`
* `pydantic.errors.ListUniqueItemsError`
* `pydantic.errors.LuhnValidationError`
* `pydantic.errors.MissingDiscriminator`
* `pydantic.errors.MissingError`
* `pydantic.errors.NoneIsAllowedError`
* `pydantic.errors.NoneIsNotAllowedError`
* `pydantic.errors.NotDigitError`
* `pydantic.errors.NotNoneError`
* `pydantic.errors.NumberNotGeError`
* `pydantic.errors.NumberNotGtError`
* `pydantic.errors.NumberNotLeError`
* `pydantic.errors.NumberNotLtError`
* `pydantic.errors.NumberNotMultipleError`
* `pydantic.errors.PathError`
* `pydantic.errors.PathNotADirectoryError`
* `pydantic.errors.PathNotAFileError`
* `pydantic.errors.PathNotExistsError`
* `pydantic.errors.PatternError`
* `pydantic.errors.PyObjectError`
* `pydantic.errors.PydanticTypeError`
* `pydantic.errors.PydanticValueError`
* `pydantic.errors.SequenceError`
* `pydantic.errors.SetError`
* `pydantic.errors.SetMaxLengthError`
* `pydantic.errors.SetMinLengthError`
* `pydantic.errors.StrError`
* `pydantic.errors.StrRegexError`
* `pydantic.errors.StrictBoolError`
* `pydantic.errors.SubclassError`
* `pydantic.errors.TimeError`
* `pydantic.errors.TupleError`
* `pydantic.errors.TupleLengthError`
* `pydantic.errors.UUIDError`
* `pydantic.errors.UUIDVersionError`
* `pydantic.errors.UrlError`
* `pydantic.errors.UrlExtraError`
* `pydantic.errors.UrlHostError`
* `pydantic.errors.UrlHostTldError`
* `pydantic.errors.UrlPortError`
* `pydantic.errors.UrlSchemeError`
* `pydantic.errors.UrlSchemePermittedError`
* `pydantic.errors.UrlUserInfoError`
* `pydantic.errors.WrongConstantError`
* `pydantic.main.validate_model`
* `pydantic.networks.stricturl`
* `pydantic.parse_file_as`
* `pydantic.parse_raw_as`
* `pydantic.stricturl`
* `pydantic.tools.parse_file_as`
* `pydantic.tools.parse_raw_as`
* `pydantic.types.JsonWrapper`
* `pydantic.types.NoneBytes`
* `pydantic.types.NoneStr`
* `pydantic.types.NoneStrBytes`
* `pydantic.types.PyObject`
* `pydantic.types.StrBytes`
* `pydantic.typing.evaluate_forwardref`
* `pydantic.typing.AbstractSetIntStr`
* `pydantic.typing.AnyCallable`
* `pydantic.typing.AnyClassMethod`
* `pydantic.typing.CallableGenerator`
* `pydantic.typing.DictAny`
* `pydantic.typing.DictIntStrAny`
* `pydantic.typing.DictStrAny`
* `pydantic.typing.IntStr`
* `pydantic.typing.ListStr`
* `pydantic.typing.MappingIntStrAny`
* `pydantic.typing.NoArgAnyCallable`
* `pydantic.typing.NoneType`
* `pydantic.typing.ReprArgs`
* `pydantic.typing.SetStr`
* `pydantic.typing.StrPath`
* `pydantic.typing.TupleGenerator`
* `pydantic.typing.WithArgsTypes`
* `pydantic.typing.all_literal_values`
* `pydantic.typing.display_as_type`
* `pydantic.typing.get_all_type_hints`
* `pydantic.typing.get_args`
* `pydantic.typing.get_origin`
* `pydantic.typing.get_sub_types`
* `pydantic.typing.is_callable_type`
* `pydantic.typing.is_classvar`
* `pydantic.typing.is_finalvar`
* `pydantic.typing.is_literal_type`
* `pydantic.typing.is_namedtuple`
* `pydantic.typing.is_new_type`
* `pydantic.typing.is_none_type`
* `pydantic.typing.is_typeddict`
* `pydantic.typing.is_typeddict_special`
* `pydantic.typing.is_union`
* `pydantic.typing.new_type_supertype`
* `pydantic.typing.resolve_annotations`
* `pydantic.typing.typing_base`
* `pydantic.typing.update_field_forward_refs`
* `pydantic.typing.update_model_forward_refs`
* `pydantic.utils.ClassAttribute`
* `pydantic.utils.DUNDER_ATTRIBUTES`
* `pydantic.utils.PyObjectStr`
* `pydantic.utils.ValueItems`
* `pydantic.utils.almost_equal_floats`
* `pydantic.utils.get_discriminator_alias_and_values`
* `pydantic.utils.get_model`
* `pydantic.utils.get_unique_discriminator_alias`
* `pydantic.utils.in_ipython`
* `pydantic.utils.is_valid_identifier`
* `pydantic.utils.path_type`
* `pydantic.utils.validate_field_name`
* `pydantic.validate_model`
