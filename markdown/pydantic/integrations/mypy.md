<!-- 원문: https://docs.pydantic.dev/2.14/integrations/mypy/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

Pydantic은 별도의 설정 없이도 [mypy](https://www.mypy-lang.org/)와 잘 동작합니다.

그러나 Pydantic에는 코드의 타입 검사 능력을 향상시키는 여러 중요한 Pydantic 고유 기능을 추가하는
mypy 플러그인도 함께 제공됩니다.

예를 들어 다음 스크립트를 살펴보세요:

```python {test="skip" linenums="1"}
from datetime import datetime

from pydantic import BaseModel


class Model(BaseModel):
    age: int
    first_name = 'John'
    last_name: str | None = None
    signup_ts: datetime | None = None
    list_of_ints: list[int]


m = Model(age=42, list_of_ints=[1, '2', b'3'])
print(m.middle_name)  # not a model field!
Model()  # will raise a validation error for age and list_of_ints
```

특별한 설정이 없으면 mypy는 [누락된 모델 필드 어노테이션](../errors/usage_errors.md#model-field-missing-annotation)을
잡아내지 못하고, Pydantic이 올바르게 구문 분석하는 `list_of_ints` 인자에 대해 에러를 냅니다:

```output
15: error: List item 1 has incompatible type "str"; expected "int"  [list-item]
15: error: List item 2 has incompatible type "bytes"; expected "int"  [list-item]
16: error: "Model" has no attribute "middle_name"  [attr-defined]
17: error: Missing named argument "age" for "Model"  [call-arg]
17: error: Missing named argument "list_of_ints" for "Model"  [call-arg]
```

하지만 [플러그인을 활성화](#enabling-the-plugin)하면 올바른 에러를 냅니다:

```output
9: error: Untyped fields disallowed  [pydantic-field]
16: error: "Model" has no attribute "middle_name"  [attr-defined]
17: error: Missing named argument "age" for "Model"  [call-arg]
17: error: Missing named argument "list_of_ints" for "Model"  [call-arg]
```

pydantic mypy 플러그인을 사용하면, 필드 이름이나 타입이 변경될 때 mypy가 실수를 잡아낸다는 것을 알고
두려움 없이 모델을 리팩터링할 수 있습니다.

mypy는 Pydantic 모델과 데이터클래스의 `__init__` 메서드를 합성하는 것과 같은 일부 기능을 Pydantic 플러그인 없이도
이미 지원한다는 점에 유의하세요. 추가 기능 목록은 [mypy 플러그인 기능](#mypy-plugin-capabilities)을
참조하세요.

Pydantic mypy 플러그인은 최신 mypy 버전에 대해 테스트됩니다. 이전 버전도 동작할 수 있지만 테스트되지는 않습니다.

## 플러그인 활성화하기

플러그인을 활성화하려면 [mypy 설정 파일](https://mypy.readthedocs.io/en/latest/config_file.html)의
플러그인 목록에 `pydantic.mypy`를 추가하면 됩니다:

=== "`mypy.ini`"

    ```ini
    [mypy]
    plugins = pydantic.mypy
    ```

=== "`pyproject.toml`"

    ```toml
    [tool.mypy]
    plugins = ['pydantic.mypy']
    ```

!!! note

    `pydantic.v1` 모델을 사용한다면 플러그인 목록에 `pydantic.v1.mypy`를 추가해야 합니다.

자세한 내용은 [플러그인 설정](#configuring-the-plugin)을 참조하세요.

## mypy 플러그인 기능

### Pydantic 모델의 `__init__` 시그니처 생성

* 동적으로 결정되는 별칭이 없는 필수 필드는 필수 키워드 인자로
  포함됩니다.
* [`validate_by_name`](https://docs.pydantic.dev/2.14/api/config/#pydantic.ConfigDict.validate_by_name) 모델 설정 값이 `True`로 설정되어 있으면,
  생성된 시그니처는 별칭 대신 필드 이름을 사용합니다.
* [`init_forbid_extra`](#init_forbid_extra)와 [`init_typed`](#init_typed) 플러그인 설정 값으로
  합성된 `__init__` 메서드를 더 세밀하게 조정할 수 있습니다.

### `model_construct`의 타입이 지정된 시그니처 생성

* [`model_construct`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.BaseModel.model_construct) 메서드는 입력 데이터가 유효하다는 것이 알려져 있어
  구문 분석하지 않아야 할 때 모델 검증을 대신하는 방법입니다([문서](../concepts/models.md#creating-models-without-validation) 참조).
  이 메서드는 런타임 검증을 수행하지 않으므로 에러를 감지하려면 정적 검사가 중요합니다.

### 동결된 모델 지원

* [`frozen`](https://docs.pydantic.dev/2.14/api/config/#pydantic.ConfigDict.frozen) 설정이 `True`로 설정되어 있으면
  모델 필드를 변경하려고 할 때 에러가 발생합니다([유사 불변성](../concepts/models.md#faux-immutability) 참조)

### `Field`의 `default`와 `default_factory` 타입 존중

* `default`와 `default_factory`가 모두 있는 필드는 정적 검사 중에 에러가 발생합니다.
* `default`와 `default_factory` 값의 타입은 필드의 타입과 호환되어야 합니다.

### 타입이 지정되지 않은 필드 사용에 대한 경고

* 어노테이션 없이 필드를 정의하면 [런타임 에러](../errors/usage_errors.md#model-field-missing-annotation)가 발생하지만,
  플러그인은 타입 검사 에러도 냅니다.

### 필수 동적 별칭 사용 방지

[`warn_required_dynamic_aliases`](#warn_required_dynamic_aliases) 플러그인 설정 값의 문서를 참조하세요.

## 플러그인 설정하기

플러그인 설정 값을 변경하려면 mypy 설정 파일에 `[pydantic-mypy]`라는 섹션을 만들고,
재정의하려는 설정의 키-값 쌍을 추가하세요.

모든 플러그인 엄격성 플래그(및 일부 다른 mypy 엄격성 플래그)를 활성화한 설정 파일은 다음과 같을 수 있습니다:

=== "`mypy.ini`"

    ```ini
    [mypy]
    plugins = pydantic.mypy

    follow_imports = silent
    warn_redundant_casts = True
    warn_unused_ignores = True
    disallow_any_generics = True
    no_implicit_reexport = True
    disallow_untyped_defs = True

    [pydantic-mypy]
    init_forbid_extra = True
    init_typed = True
    warn_required_dynamic_aliases = True
    ```

=== "`pyproject.toml`"

    ```toml
    [tool.mypy]
    plugins = ["pydantic.mypy"]

    follow_imports = "silent"
    warn_redundant_casts = true
    warn_unused_ignores = true
    disallow_any_generics = true
    no_implicit_reexport = true
    disallow_untyped_defs = true

    [tool.pydantic-mypy]
    init_forbid_extra = true
    init_typed = true
    warn_required_dynamic_aliases = true
    ```

### `init_typed`

**기본값**: `False`.

Pydantic은 기본적으로 [데이터 변환](../concepts/models.md#data-conversion)을 수행하므로 다음은 런타임에 여전히 유효합니다:

```python {test="skip" lint="skip"}
class Model(BaseModel):
    a: int


Model(a='1')
```

이러한 이유로 `init_typed`가 설정되어 있거나 모델에 [엄격 모드](../concepts/strict_mode.md)가 활성화되어 있지 않은 한,
플러그인은 `__init__()` 메서드를 합성할 때 필드 어노테이션에 [`Any`](../../python/library/typing.md#typing.Any)를 사용합니다.

### `init_forbid_extra`

**기본값**: `False`.

기본적으로 Pydantic은 추가로 제공된 인자를 허용하고 무시합니다:

```python {test="skip" lint="skip"}
class Model(BaseModel):
    a: int = 1


Model(unrelated=2)
```

이러한 이유로 `init_forbid_extra`가 설정되어 있거나 [`extra`](https://docs.pydantic.dev/2.14/api/config/#pydantic.ConfigDict.extra) 설정 값이 `'forbid'`로 설정되어
있지 않은 한, 플러그인은 `__init__()` 메서드를 합성할 때 추가 `**kwargs: Any` 매개변수를 추가합니다.

### `warn_required_dynamic_aliases`

**기본값**: `False`.

[`validate_by_name`](https://docs.pydantic.dev/2.14/api/config/#pydantic.ConfigDict.validate_by_name)이 `False`로 설정된 모델에서 동적으로 결정되는 별칭이나
별칭 생성기를 사용할 때 에러를 낼지 여부입니다. 그러한 별칭이 있으면 mypy는 `__init__()` 호출을 제대로
타입 검사할 수 없습니다. 이 경우 `__init__()`를 `(**kwargs: Any) -> None`으로 합성하여
모든 인자를 필수가 아닌 것으로 취급하는 것이 기본 동작입니다.
