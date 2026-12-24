<!-- 원문: https://docs.pydantic.dev/2.14/examples/dynamic_models/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

모델은 [`create_model()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.create_model) 팩토리 함수를 사용하여
[동적으로 생성](../concepts/models.md#dynamic-model-creation)할 수 있습니다.

이 예제에서는 기존 모델에서 새 모델을 동적으로 파생시켜 모든 필드를 선택적으로 만드는 방법을 보여 줍니다. 이를 위해
[`model_fields`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_fields) 모델 클래스 어트리뷰트를 활용하고, 필드 정의에서 새 어노테이션을
파생시켜 [`create_model()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.create_model) 팩토리에 전달합니다. 물론 이 예제는 다른 모델에서 새 모델을
파생시켜야 하는 모든 사용 사례(기본값 제거, 별칭 추가 등)에 적용할 수 있습니다.

=== "Python 3.10"

    ```python {lint="skip" linenums="1"}
    from typing import Annotated

    from pydantic import BaseModel, Field, create_model


    def make_fields_optional(model_cls: type[BaseModel]) -> type[BaseModel]:
        new_fields = {}

        for f_name, f_info in model_cls.model_fields.items():
            f_dct = f_info.asdict()
            new_fields[f_name] = (
                Annotated[(f_dct['annotation'] | None, *f_dct['metadata'], Field(**f_dct['attributes']))],
                None,
            )

        return create_model(
            f'{model_cls.__name__}Optional',
            __base__=model_cls,  # (1)!
            **new_fields,
        )
    ```

    1. 원래 모델을 베이스로 사용하면 [검증기](../concepts/validators.md), [계산된 필드](../concepts/fields.md#the-computed_field-decorator) 등을 상속합니다.
    부모 필드는 우리가 정의한 필드로 재정의됩니다.

=== "Python 3.11 이상"

    ```python {lint="skip" requires="3.11" linenums="1"}
    from typing import Annotated

    from pydantic import BaseModel, Field, create_model


    def make_fields_optional(model_cls: type[BaseModel]) -> type[BaseModel]:
        new_fields = {}

        for f_name, f_info in model_cls.model_fields.items():
            f_dct = f_info.asdict()
            new_fields[f_name] = (
                Annotated[f_dct['annotation'] | None, *f_dct['metadata'], Field(**f_dct['attributes'])],
                None,
            )

        return create_model(
            f'{model_cls.__name__}Optional',
            __base__=model_cls,  # (1)!
            **new_fields,
        )
    ```

    1. 원래 모델을 베이스로 사용하면 [검증기](../concepts/validators.md), [계산된 필드](../concepts/fields.md#the-computed_field-decorator) 등을 상속합니다.
    부모 필드는 우리가 정의한 필드로 재정의됩니다.

각 필드에 대해 [`asdict()`](https://docs.pydantic.dev/2.14/api/fields/#pydantic.fields.FieldInfo.asdict) 메서드를 사용하여 어노테이션, 메타데이터, 어트리뷰트를 담은
[`FieldInfo`](https://docs.pydantic.dev/2.14/api/fields/#pydantic.fields.FieldInfo) 인스턴스의 딕셔너리 표현을 생성합니다.

다음 모델의 경우:

```python {lint="skip" test="skip"}
class Model(BaseModel):
    f: Annotated[int, Field(gt=1), WithJsonSchema({'extra': 'data'}), Field(title='F')] = 1
```

`f`의 [`FieldInfo`](https://docs.pydantic.dev/2.14/api/fields/#pydantic.fields.FieldInfo) 인스턴스는 딕셔너리 표현에 세 가지 항목을 갖습니다:

* `annotation`: `int`.
* `metadata`: 타입별 제약 조건과 기타 메타데이터를 담은 리스트: `[Gt(1), WithJsonSchema({'extra': 'data'})]`.
* `attributes`: 나머지 필드별 어트리뷰트: `{'title': 'F'}`.

이를 염두에 두고, 원래 모델의 어노테이션을 "모방하는" 어노테이션을 다시 만들 수 있습니다:

=== "Python 3.10 이상"

    ```python {lint="skip" test="skip"}
    new_annotation = Annotated[(
        f_dct['annotation'] | None,  # (1)!
        *f_dct['metadata'],  # (2)!
        Field(**f_dct['attributes']),  # (3)!
    )]
    ```

    1. 기존 어노테이션에서 새 어노테이션을 만들되, 허용되는 값으로 `None`을 추가합니다
       (앞의 예제에서 이는 `int | None`과 동등합니다).

    2. 재사용할 메타데이터를 언패킹합니다(앞의 예제에서 이는 `Field(gt=1)`과
       `WithJsonSchema({'extra': 'data'})`를 [`Annotated`](../../python/library/typing.md#typing.Annotated) 메타데이터로
       지정하는 것과 동등합니다).

    3. [`Field()`](https://docs.pydantic.dev/2.14/api/fields/#pydantic.Field) 함수를 사용하여 필드별 어트리뷰트를 지정합니다
       (앞의 예제에서 이는 `Field(title='F')`와 동등합니다).

=== "Python 3.11 이상"

    ```python {lint="skip" test="skip"}
    new_annotation = Annotated[
        f_dct['annotation'] | None,  # (1)!
        *f_dct['metadata'],  # (2)!
        Field(**f_dct['attributes']),  # (3)!
    ]
    ```

    1. 기존 어노테이션에서 새 어노테이션을 만들되, 허용되는 값으로 `None`을 추가합니다
       (앞의 예제에서 이는 `int | None`과 동등합니다).

    2. 재사용할 메타데이터를 언패킹합니다(앞의 예제에서 이는 `Field(gt=1)`과
       `WithJsonSchema({'extra': 'data'})`를 [`Annotated`](../../python/library/typing.md#typing.Annotated) 메타데이터로
       지정하는 것과 동등합니다).

    3. [`Field()`](https://docs.pydantic.dev/2.14/api/fields/#pydantic.Field) 함수를 사용하여 필드별 어트리뷰트를 지정합니다
       (앞의 예제에서 이는 `Field(title='F')`와 동등합니다).

그리고 `None`을 기본값([`create_model()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.create_model)이 받는 필드 정의 튜플의 두 번째 요소)으로 지정합니다.

다음은 우리의 팩토리 함수를 시연한 것입니다:

```python {lint="skip" test="skip"}
from pydantic import BaseModel, Field


class Model(BaseModel):
    a: Annotated[int, Field(gt=1)]


ModelOptional = make_fields_optional(Model)

m = ModelOptional()
print(m.a)
#> None
```

구현에 대한 몇 가지 참고 사항:

* `make_fields_optional()` 함수는 임의의 Pydantic 모델 클래스를 반환하도록 정의되어 있습니다(`-> type[BaseModel]`).
  대안으로 타입 변수를 사용하여 입력 클래스를 유지할 수 있습니다:

    === "Python 3.10 이상"

        ```python {lint="skip" test="skip"}
        ModelTypeT = TypeVar('ModelTypeT', bound=type[BaseModel])

        def make_fields_optional(model_cls: ModelTypeT) -> ModelTypeT:
            ...
        ```

    === "Python 3.12 이상"

        ```python {lint="skip" test="skip"}
        def make_fields_optional[ModelTypeT: type[BaseModel]](model_cls: ModelTypeT) -> ModelTypeT:
            ...
        ```

    그러나 정적 타입 검사기는 이제 모든 필드가 선택적이라는 것을 이해할 수 *없다는* 점에 유의하세요.

* 기본값으로 `None` 대신 [`MISSING` 센티널](../concepts/types.md#missing-sentinel)을 사용할 수
  있습니다. 새 어노테이션과 기본값에서 `None`을 `MISSING`으로 바꾸기만 하면 됩니다.

* 원래 [`FieldInfo`](https://docs.pydantic.dev/2.14/api/fields/#pydantic.fields.FieldInfo) 인스턴스의 복사본을 만들고 기본값을 추가하거나 다른 변경을 수행한 다음,
  이를 [`Annotated`](../../python/library/typing.md#typing.Annotated) 메타데이터로 재사용하고 싶을 수 있습니다. 어떤 경우에는 동작할 수 있지만
  이는 지원되는 패턴이 **아니며**, 언제든지 깨지거나 사용 중단될 수 있습니다. 대신 이 예제의 패턴을 사용할 것을
  강력히 권장합니다.
