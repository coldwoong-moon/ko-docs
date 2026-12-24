<!-- 원문: https://fastapi.tiangolo.com/reference/parameters/ | FastAPI 0.168.4 | 라이선스: MIT | 번역 상태: 완료 -->

# 요청 매개변수

요청 매개변수에 대한 레퍼런스 정보입니다.

요청에서 데이터를 가져오기 위해 `Annotated`와 함께 *경로 처리 함수*의 매개변수나 의존성 함수에 넣을 수 있는 특수 함수입니다.

다음을 포함합니다.

* `Query()`
* `Path()`
* `Body()`
* `Cookie()`
* `Header()`
* `Form()`
* `File()`

모두 `fastapi`에서 직접 임포트할 수 있습니다.

```python
from fastapi import Body, Cookie, File, Form, Header, Path, Query
```

<a id="fastapi.param_functions.Query"></a>

## `fastapi.Query` {#fastapi.Query}

```python
Query(
    default=Undefined,
    *,
    default_factory=_Unset,
    alias=_Unset,
    alias_priority=_Unset,
    validation_alias=_Unset,
    serialization_alias=_Unset,
    title=_Unset,
    description=_Unset,
    gt=None,
    ge=None,
    lt=None,
    le=None,
    min_length=None,
    max_length=None,
    pattern=None,
    regex=None,
    discriminator=_Unset,
    strict=_Unset,
    validate_default=_Unset,
    union_mode=_Unset,
    fail_fast=_Unset,
    multiple_of=_Unset,
    allow_inf_nan=_Unset,
    max_digits=_Unset,
    decimal_places=_Unset,
    examples=_Unset,
    example=_Unset,
    openapi_examples=None,
    deprecated=_Unset,
    include_in_schema=True,
    json_schema_extra=_Unset,
)
```

**매개변수:**

- **`default`** (`Any`) (기본값: `Undefined`)

    매개변수 필드가 설정되지 않았을 때의 기본값입니다.

    자세한 내용은 [쿼리 매개변수에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/query-params-str-validations/#alternative-old-query-as-the-default-value)를 참고하세요.

- **`default_factory`** (`Callable[[], Any] | None`) (기본값: `_Unset`)

    기본값을 생성하는 콜러블입니다.

    `Path` 매개변수는 값이 항상 필수이므로 영향을 주지 않습니다. 이 매개변수는 호환성을 위해서만 제공됩니다.

- **`alias`** (`str | None`) (기본값: `_Unset`)

    매개변수 필드의 대체 이름입니다.

    데이터를 추출할 때와 생성된 OpenAPI에 사용됩니다. 원하는 이름이 Python 예약어이거나 하는 이유로 그 이름을 사용할 수 없을 때 특히 유용합니다.

    자세한 내용은 [쿼리 매개변수에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/query-params-str-validations/#alias-parameters)를 참고하세요.

- **`alias_priority`** (`int | None`) (기본값: `_Unset`)

    별칭의 우선순위입니다. 별칭 생성기를 사용할지 여부에 영향을 줍니다.

- **`validation_alias`** (`str | AliasPath | AliasChoices | None`) (기본값: `_Unset`)

    '화이트리스트' 검증 단계입니다. 매개변수 필드는 정의된 별칭 또는 별칭 집합이 허용하는 단 하나가 됩니다.

- **`serialization_alias`** (`str | None`) (기본값: `_Unset`)

    '블랙리스트' 검증 단계입니다. 기본 매개변수 필드는 별칭 또는 별칭 집합의 필드 중 단 하나가 되며, 다른 모든 필드는 직렬화할 때 무시됩니다.

- **`title`** (`str | None`) (기본값: `_Unset`)

    사람이 읽을 수 있는 제목입니다.

    자세한 내용은 [쿼리 매개변수에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/query-params-str-validations/#declare-more-metadata)를 참고하세요.

- **`description`** (`str | None`) (기본값: `_Unset`)

    사람이 읽을 수 있는 설명입니다.

    자세한 내용은 [쿼리 매개변수에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/query-params-str-validations/#declare-more-metadata)를 참고하세요.

- **`gt`** (`float | None`) (기본값: `None`)

    초과입니다. 설정하면 값이 이보다 커야 합니다. 숫자에만 적용됩니다.

    자세한 내용은 [경로 매개변수의 숫자 검증에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/path-params-numeric-validations/#number-validations-greater-than-and-less-than-or-equal)를 참고하세요.

- **`ge`** (`float | None`) (기본값: `None`)

    이상입니다. 설정하면 값이 이보다 크거나 같아야 합니다. 숫자에만 적용됩니다.

    자세한 내용은 [경로 매개변수의 숫자 검증에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/path-params-numeric-validations/#number-validations-greater-than-and-less-than-or-equal)를 참고하세요.

- **`lt`** (`float | None`) (기본값: `None`)

    미만입니다. 설정하면 값이 이보다 작아야 합니다. 숫자에만 적용됩니다.

    자세한 내용은 [경로 매개변수의 숫자 검증에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/path-params-numeric-validations/#number-validations-greater-than-and-less-than-or-equal)를 참고하세요.

- **`le`** (`float | None`) (기본값: `None`)

    이하입니다. 설정하면 값이 이보다 작거나 같아야 합니다. 숫자에만 적용됩니다.

    자세한 내용은 [경로 매개변수의 숫자 검증에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/path-params-numeric-validations/#number-validations-greater-than-and-less-than-or-equal)를 참고하세요.

- **`min_length`** (`int | None`) (기본값: `None`)

    문자열의 최소 길이입니다.

    자세한 내용은 [쿼리 매개변수에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/query-params-str-validations/)를 참고하세요.

- **`max_length`** (`int | None`) (기본값: `None`)

    문자열의 최대 길이입니다.

    자세한 내용은 [쿼리 매개변수에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/query-params-str-validations/)를 참고하세요.

- **`pattern`** (`str | re.Pattern[str] | None`) (기본값: `None`)

    문자열에 대한 정규 표현식 패턴으로, 문자열이나 컴파일된 패턴입니다.

    자세한 내용은 [쿼리 매개변수에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/query-params-str-validations/#add-regular-expressions)를 참고하세요.

- **`regex`** (`str | None`) (기본값: `None`)

    FastAPI 0.100.0과 Pydantic v2에서 사용 중단되었습니다. 대신 `pattern`을 사용하세요.

    문자열에 대한 정규 표현식 패턴입니다.

- **`discriminator`** (`str | Discriminator | None`) (기본값: `_Unset`)

    태그된 유니언의 멤버를 선택하기 위한 필드 이름 또는 Pydantic `Discriminator`입니다.

- **`strict`** (`bool | None`) (기본값: `_Unset`)

    `True`이면 필드에 엄격한 검증을 적용합니다.

- **`validate_default`** (`bool | None`) (기본값: `_Unset`)

    기본값을 검증합니다. 기본적으로 기본값은 검증하지 않습니다.

- **`union_mode`** (`Literal['smart', 'left_to_right'] | None`) (기본값: `_Unset`)

    유니언을 검증하는 전략입니다. 기본적으로 Pydantic은 스마트 매칭을 사용합니다. 각 타입을 순서대로 시도하려면 `left_to_right`를 사용하세요.

- **`fail_fast`** (`bool | None`) (기본값: `_Unset`)

    모든 오류를 수집하는 대신 유효하지 않은 첫 항목에서 컬렉션 검증을 멈춥니다. 리스트, 튜플, 세트, frozenset에만 적용됩니다.

- **`multiple_of`** (`float | None`) (기본값: `_Unset`)

    값이 이 수의 배수여야 합니다. 숫자에만 적용됩니다.

- **`allow_inf_nan`** (`bool | None`) (기본값: `_Unset`)

    `inf`, `-inf`, `nan`을 허용합니다. 숫자에만 적용됩니다.

- **`max_digits`** (`int | None`) (기본값: `_Unset`)

    decimal 값에 허용되는 최대 자릿수입니다.

- **`decimal_places`** (`int | None`) (기본값: `_Unset`)

    decimal 값에 허용되는 최대 소수 자릿수입니다.

- **`examples`** (`list[Any] | None`) (기본값: `_Unset`)

    이 필드의 예제 값입니다.

    자세한 내용은 [요청 예제 데이터 선언에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/schema-extra-example/)를 참고하세요.

- **`example`** (`Any | None`) (기본값: `_Unset`)

    이제 JSON Schema 2020-12를 사용하는 OpenAPI 3.1.0에서 사용 중단되었지만 여전히 지원됩니다. 대신 examples를 사용하세요.

- **`openapi_examples`** (`dict[str, Example] | None`) (기본값: `None`)

    OpenAPI 전용 예제입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    (`/docs` 인터페이스를 제공하는) Swagger UI는 JSON 스키마의 `examples`보다 OpenAPI 전용 예제를 더 잘 지원합니다. 이것이 주된 사용 사례입니다.

    자세한 내용은 [요청 예제 데이터 선언에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/schema-extra-example/#using-the-openapi_examples-parameter)를 참고하세요.

- **`deprecated`** (`deprecated | str | bool | None`) (기본값: `_Unset`)

    이 매개변수 필드를 사용 중단으로 표시합니다.

    생성된 OpenAPI에 영향을 줍니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [쿼리 매개변수에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/query-params-str-validations/#deprecating-parameters)를 참고하세요.

- **`include_in_schema`** (`bool`) (기본값: `True`)

    생성된 OpenAPI에 이 매개변수 필드를 포함할지 여부입니다. 아마 필요하지 않겠지만 사용할 수 있습니다.

    생성된 OpenAPI에 영향을 줍니다(예: `/docs`에서 볼 수 있음).

    자세한 내용은 [쿼리 매개변수에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/query-params-str-validations/#exclude-parameters-from-openapi)를 참고하세요.

- **`json_schema_extra`** (`dict[str, Any] | Callable[[dict[str, Any]], None] | None`) (기본값: `_Unset`)

    추가 JSON 스키마 프로퍼티 또는 스키마를 수정하는 콜러블입니다.

[`fastapi/param_functions.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/param_functions.py#L375-L731)의 소스 코드

<a id="fastapi.param_functions.Path"></a>

## `fastapi.Path` {#fastapi.Path}

```python
Path(
    default=...,
    *,
    default_factory=_Unset,
    alias=_Unset,
    alias_priority=_Unset,
    validation_alias=_Unset,
    serialization_alias=_Unset,
    title=_Unset,
    description=_Unset,
    gt=None,
    ge=None,
    lt=None,
    le=None,
    min_length=None,
    max_length=None,
    pattern=None,
    regex=None,
    discriminator=_Unset,
    strict=_Unset,
    validate_default=_Unset,
    union_mode=_Unset,
    fail_fast=_Unset,
    multiple_of=_Unset,
    allow_inf_nan=_Unset,
    max_digits=_Unset,
    decimal_places=_Unset,
    examples=_Unset,
    example=_Unset,
    openapi_examples=None,
    deprecated=_Unset,
    include_in_schema=True,
    json_schema_extra=_Unset,
)
```

*경로 처리*의 경로 매개변수를 선언합니다.

자세한 내용은 [경로 매개변수와 숫자 검증에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/path-params-numeric-validations/)를 참고하세요.

```python
from typing import Annotated

from fastapi import FastAPI, Path

app = FastAPI()

@app.get("/items/{item_id}")
async def read_items(
    item_id: Annotated[int, Path(title="The ID of the item to get")],
):
    return {"item_id": item_id}
```

**매개변수:**

- **`default`** (`Any`) (기본값: `...`)

    매개변수 필드가 설정되지 않았을 때의 기본값입니다.

    `Path` 매개변수는 값이 항상 필수이므로 영향을 주지 않습니다. 이 매개변수는 호환성을 위해서만 제공됩니다.

- **`default_factory`** (`Callable[[], Any] | None`) (기본값: `_Unset`)

    기본값을 생성하는 콜러블입니다.

    `Path` 매개변수는 값이 항상 필수이므로 영향을 주지 않습니다. 이 매개변수는 호환성을 위해서만 제공됩니다.

- **`alias`** (`str | None`) (기본값: `_Unset`)

    매개변수 필드의 대체 이름입니다.

    데이터를 추출할 때와 생성된 OpenAPI에 사용됩니다. 원하는 이름이 Python 예약어이거나 하는 이유로 그 이름을 사용할 수 없을 때 특히 유용합니다.

- **`alias_priority`** (`int | None`) (기본값: `_Unset`)

    별칭의 우선순위입니다. 별칭 생성기를 사용할지 여부에 영향을 줍니다.

- **`validation_alias`** (`str | AliasPath | AliasChoices | None`) (기본값: `_Unset`)

    '화이트리스트' 검증 단계입니다. 매개변수 필드는 정의된 별칭 또는 별칭 집합이 허용하는 단 하나가 됩니다.

- **`serialization_alias`** (`str | None`) (기본값: `_Unset`)

    '블랙리스트' 검증 단계입니다. 기본 매개변수 필드는 별칭 또는 별칭 집합의 필드 중 단 하나가 되며, 다른 모든 필드는 직렬화할 때 무시됩니다.

- **`title`** (`str | None`) (기본값: `_Unset`)

    사람이 읽을 수 있는 제목입니다.

    자세한 내용은 [경로 매개변수와 숫자 검증에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/path-params-numeric-validations/#declare-metadata)를 참고하세요.

- **`description`** (`str | None`) (기본값: `_Unset`)

    사람이 읽을 수 있는 설명입니다.

- **`gt`** (`float | None`) (기본값: `None`)

    초과입니다. 설정하면 값이 이보다 커야 합니다. 숫자에만 적용됩니다.

    자세한 내용은 [경로 매개변수의 숫자 검증에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/path-params-numeric-validations/#number-validations-greater-than-and-less-than-or-equal)를 참고하세요.

- **`ge`** (`float | None`) (기본값: `None`)

    이상입니다. 설정하면 값이 이보다 크거나 같아야 합니다. 숫자에만 적용됩니다.

    자세한 내용은 [경로 매개변수의 숫자 검증에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/path-params-numeric-validations/#number-validations-greater-than-and-less-than-or-equal)를 참고하세요.

- **`lt`** (`float | None`) (기본값: `None`)

    미만입니다. 설정하면 값이 이보다 작아야 합니다. 숫자에만 적용됩니다.

    자세한 내용은 [경로 매개변수의 숫자 검증에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/path-params-numeric-validations/#number-validations-greater-than-and-less-than-or-equal)를 참고하세요.

- **`le`** (`float | None`) (기본값: `None`)

    이하입니다. 설정하면 값이 이보다 작거나 같아야 합니다. 숫자에만 적용됩니다.

    자세한 내용은 [경로 매개변수의 숫자 검증에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/path-params-numeric-validations/#number-validations-greater-than-and-less-than-or-equal)를 참고하세요.

- **`min_length`** (`int | None`) (기본값: `None`)

    문자열의 최소 길이입니다.

- **`max_length`** (`int | None`) (기본값: `None`)

    문자열의 최대 길이입니다.

- **`pattern`** (`str | re.Pattern[str] | None`) (기본값: `None`)

    문자열에 대한 정규 표현식 패턴으로, 문자열이나 컴파일된 패턴입니다.

- **`regex`** (`str | None`) (기본값: `None`)

    FastAPI 0.100.0과 Pydantic v2에서 사용 중단되었습니다. 대신 `pattern`을 사용하세요.

    문자열에 대한 정규 표현식 패턴입니다.

- **`discriminator`** (`str | Discriminator | None`) (기본값: `_Unset`)

    태그된 유니언의 멤버를 선택하기 위한 필드 이름 또는 Pydantic `Discriminator`입니다.

- **`strict`** (`bool | None`) (기본값: `_Unset`)

    `True`이면 필드에 엄격한 검증을 적용합니다.

- **`validate_default`** (`bool | None`) (기본값: `_Unset`)

    기본값을 검증합니다. 기본적으로 기본값은 검증하지 않습니다.

    `Path` 매개변수는 값이 항상 필수이므로 영향을 주지 않습니다.

- **`union_mode`** (`Literal['smart', 'left_to_right'] | None`) (기본값: `_Unset`)

    유니언을 검증하는 전략입니다. 기본적으로 Pydantic은 스마트 매칭을 사용합니다. 각 타입을 순서대로 시도하려면 `left_to_right`를 사용하세요.

- **`fail_fast`** (`bool | None`) (기본값: `_Unset`)

    모든 오류를 수집하는 대신 유효하지 않은 첫 항목에서 컬렉션 검증을 멈춥니다. 리스트, 튜플, 세트, frozenset에만 적용됩니다.

- **`multiple_of`** (`float | None`) (기본값: `_Unset`)

    값이 이 수의 배수여야 합니다. 숫자에만 적용됩니다.

- **`allow_inf_nan`** (`bool | None`) (기본값: `_Unset`)

    `inf`, `-inf`, `nan`을 허용합니다. 숫자에만 적용됩니다.

- **`max_digits`** (`int | None`) (기본값: `_Unset`)

    decimal 값에 허용되는 최대 자릿수입니다.

- **`decimal_places`** (`int | None`) (기본값: `_Unset`)

    decimal 값에 허용되는 최대 소수 자릿수입니다.

- **`examples`** (`list[Any] | None`) (기본값: `_Unset`)

    이 필드의 예제 값입니다.

    자세한 내용은 [요청 예제 데이터 선언에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/schema-extra-example/)를 참고하세요.

- **`example`** (`Any | None`) (기본값: `_Unset`)

    이제 JSON Schema 2020-12를 사용하는 OpenAPI 3.1.0에서 사용 중단되었지만 여전히 지원됩니다. 대신 examples를 사용하세요.

- **`openapi_examples`** (`dict[str, Example] | None`) (기본값: `None`)

    OpenAPI 전용 예제입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    (`/docs` 인터페이스를 제공하는) Swagger UI는 JSON 스키마의 `examples`보다 OpenAPI 전용 예제를 더 잘 지원합니다. 이것이 주된 사용 사례입니다.

    자세한 내용은 [요청 예제 데이터 선언에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/schema-extra-example/#using-the-openapi_examples-parameter)를 참고하세요.

- **`deprecated`** (`deprecated | str | bool | None`) (기본값: `_Unset`)

    이 매개변수 필드를 사용 중단으로 표시합니다.

    생성된 OpenAPI에 영향을 줍니다(예: `/docs`에서 볼 수 있음).

- **`include_in_schema`** (`bool`) (기본값: `True`)

    생성된 OpenAPI에 이 매개변수 필드를 포함할지 여부입니다. 아마 필요하지 않겠지만 사용할 수 있습니다.

    생성된 OpenAPI에 영향을 줍니다(예: `/docs`에서 볼 수 있음).

- **`json_schema_extra`** (`dict[str, Any] | Callable[[dict[str, Any]], None] | None`) (기본값: `_Unset`)

    추가 JSON 스키마 프로퍼티 또는 스키마를 수정하는 콜러블입니다.

[`fastapi/param_functions.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/param_functions.py#L14-L372)의 소스 코드

<a id="fastapi.param_functions.Body"></a>

## `fastapi.Body` {#fastapi.Body}

```python
Body(
    default=Undefined,
    *,
    default_factory=_Unset,
    embed=None,
    media_type='application/json',
    alias=_Unset,
    alias_priority=_Unset,
    validation_alias=_Unset,
    serialization_alias=_Unset,
    title=_Unset,
    description=_Unset,
    gt=None,
    ge=None,
    lt=None,
    le=None,
    min_length=None,
    max_length=None,
    pattern=None,
    regex=None,
    discriminator=_Unset,
    strict=_Unset,
    validate_default=_Unset,
    union_mode=_Unset,
    fail_fast=_Unset,
    multiple_of=_Unset,
    allow_inf_nan=_Unset,
    max_digits=_Unset,
    decimal_places=_Unset,
    examples=_Unset,
    example=_Unset,
    openapi_examples=None,
    deprecated=_Unset,
    include_in_schema=True,
    json_schema_extra=_Unset,
)
```

**매개변수:**

- **`default`** (`Any`) (기본값: `Undefined`)

    매개변수 필드가 설정되지 않았을 때의 기본값입니다.

- **`default_factory`** (`Callable[[], Any] | None`) (기본값: `_Unset`)

    기본값을 생성하는 콜러블입니다.

    `Path` 매개변수는 값이 항상 필수이므로 영향을 주지 않습니다. 이 매개변수는 호환성을 위해서만 제공됩니다.

- **`embed`** (`bool | None`) (기본값: `None`)

    `embed`가 `True`이면 매개변수가 JSON 본문 자체가 아니라 JSON 본문 안의 키로 있어야 합니다.

    `Body` 매개변수를 두 개 이상 선언하면 자동으로 이렇게 됩니다.

    자세한 내용은 [본문 - 다중 매개변수에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/body-multiple-params/#embed-a-single-body-parameter)를 참고하세요.

- **`media_type`** (`str`) (기본값: `'application/json'`)

    이 매개변수 필드의 미디어 타입입니다. 변경하면 생성된 OpenAPI에 영향을 주지만, 현재 데이터의 파싱에는 영향을 주지 않습니다.

- **`alias`** (`str | None`) (기본값: `_Unset`)

    매개변수 필드의 대체 이름입니다.

    데이터를 추출할 때와 생성된 OpenAPI에 사용됩니다. 원하는 이름이 Python 예약어이거나 하는 이유로 그 이름을 사용할 수 없을 때 특히 유용합니다.

- **`alias_priority`** (`int | None`) (기본값: `_Unset`)

    별칭의 우선순위입니다. 별칭 생성기를 사용할지 여부에 영향을 줍니다.

- **`validation_alias`** (`str | AliasPath | AliasChoices | None`) (기본값: `_Unset`)

    '화이트리스트' 검증 단계입니다. 매개변수 필드는 정의된 별칭 또는 별칭 집합이 허용하는 단 하나가 됩니다.

- **`serialization_alias`** (`str | None`) (기본값: `_Unset`)

    '블랙리스트' 검증 단계입니다. 기본 매개변수 필드는 별칭 또는 별칭 집합의 필드 중 단 하나가 되며, 다른 모든 필드는 직렬화할 때 무시됩니다.

- **`title`** (`str | None`) (기본값: `_Unset`)

    사람이 읽을 수 있는 제목입니다.

- **`description`** (`str | None`) (기본값: `_Unset`)

    사람이 읽을 수 있는 설명입니다.

- **`gt`** (`float | None`) (기본값: `None`)

    초과입니다. 설정하면 값이 이보다 커야 합니다. 숫자에만 적용됩니다.

- **`ge`** (`float | None`) (기본값: `None`)

    이상입니다. 설정하면 값이 이보다 크거나 같아야 합니다. 숫자에만 적용됩니다.

- **`lt`** (`float | None`) (기본값: `None`)

    미만입니다. 설정하면 값이 이보다 작아야 합니다. 숫자에만 적용됩니다.

- **`le`** (`float | None`) (기본값: `None`)

    이하입니다. 설정하면 값이 이보다 작거나 같아야 합니다. 숫자에만 적용됩니다.

- **`min_length`** (`int | None`) (기본값: `None`)

    문자열의 최소 길이입니다.

- **`max_length`** (`int | None`) (기본값: `None`)

    문자열의 최대 길이입니다.

- **`pattern`** (`str | re.Pattern[str] | None`) (기본값: `None`)

    문자열에 대한 정규 표현식 패턴으로, 문자열이나 컴파일된 패턴입니다.

- **`regex`** (`str | None`) (기본값: `None`)

    FastAPI 0.100.0과 Pydantic v2에서 사용 중단되었습니다. 대신 `pattern`을 사용하세요.

    문자열에 대한 정규 표현식 패턴입니다.

- **`discriminator`** (`str | Discriminator | None`) (기본값: `_Unset`)

    태그된 유니언의 멤버를 선택하기 위한 필드 이름 또는 Pydantic `Discriminator`입니다.

- **`strict`** (`bool | None`) (기본값: `_Unset`)

    `True`이면 필드에 엄격한 검증을 적용합니다.

- **`validate_default`** (`bool | None`) (기본값: `_Unset`)

    기본값을 검증합니다. 기본적으로 기본값은 검증하지 않습니다.

- **`union_mode`** (`Literal['smart', 'left_to_right'] | None`) (기본값: `_Unset`)

    유니언을 검증하는 전략입니다. 기본적으로 Pydantic은 스마트 매칭을 사용합니다. 각 타입을 순서대로 시도하려면 `left_to_right`를 사용하세요.

- **`fail_fast`** (`bool | None`) (기본값: `_Unset`)

    모든 오류를 수집하는 대신 유효하지 않은 첫 항목에서 컬렉션 검증을 멈춥니다. 리스트, 튜플, 세트, frozenset에만 적용됩니다.

- **`multiple_of`** (`float | None`) (기본값: `_Unset`)

    값이 이 수의 배수여야 합니다. 숫자에만 적용됩니다.

- **`allow_inf_nan`** (`bool | None`) (기본값: `_Unset`)

    `inf`, `-inf`, `nan`을 허용합니다. 숫자에만 적용됩니다.

- **`max_digits`** (`int | None`) (기본값: `_Unset`)

    decimal 값에 허용되는 최대 자릿수입니다.

- **`decimal_places`** (`int | None`) (기본값: `_Unset`)

    decimal 값에 허용되는 최대 소수 자릿수입니다.

- **`examples`** (`list[Any] | None`) (기본값: `_Unset`)

    이 필드의 예제 값입니다.

    자세한 내용은 [요청 예제 데이터 선언에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/schema-extra-example/)를 참고하세요.

- **`example`** (`Any | None`) (기본값: `_Unset`)

    이제 JSON Schema 2020-12를 사용하는 OpenAPI 3.1.0에서 사용 중단되었지만 여전히 지원됩니다. 대신 examples를 사용하세요.

- **`openapi_examples`** (`dict[str, Example] | None`) (기본값: `None`)

    OpenAPI 전용 예제입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    (`/docs` 인터페이스를 제공하는) Swagger UI는 JSON 스키마의 `examples`보다 OpenAPI 전용 예제를 더 잘 지원합니다. 이것이 주된 사용 사례입니다.

    자세한 내용은 [요청 예제 데이터 선언에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/schema-extra-example/#using-the-openapi_examples-parameter)를 참고하세요.

- **`deprecated`** (`deprecated | str | bool | None`) (기본값: `_Unset`)

    이 매개변수 필드를 사용 중단으로 표시합니다.

    생성된 OpenAPI에 영향을 줍니다(예: `/docs`에서 볼 수 있음).

- **`include_in_schema`** (`bool`) (기본값: `True`)

    생성된 OpenAPI에 이 매개변수 필드를 포함할지 여부입니다. 아마 필요하지 않겠지만 사용할 수 있습니다.

    생성된 OpenAPI에 영향을 줍니다(예: `/docs`에서 볼 수 있음).

- **`json_schema_extra`** (`dict[str, Any] | Callable[[dict[str, Any]], None] | None`) (기본값: `_Unset`)

    추가 JSON 스키마 프로퍼티 또는 스키마를 수정하는 콜러블입니다.

[`fastapi/param_functions.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/param_functions.py#L1386-L1728)의 소스 코드

<a id="fastapi.param_functions.Cookie"></a>

## `fastapi.Cookie` {#fastapi.Cookie}

```python
Cookie(
    default=Undefined,
    *,
    default_factory=_Unset,
    alias=_Unset,
    alias_priority=_Unset,
    validation_alias=_Unset,
    serialization_alias=_Unset,
    title=_Unset,
    description=_Unset,
    gt=None,
    ge=None,
    lt=None,
    le=None,
    min_length=None,
    max_length=None,
    pattern=None,
    regex=None,
    discriminator=_Unset,
    strict=_Unset,
    validate_default=_Unset,
    union_mode=_Unset,
    fail_fast=_Unset,
    multiple_of=_Unset,
    allow_inf_nan=_Unset,
    max_digits=_Unset,
    decimal_places=_Unset,
    examples=_Unset,
    example=_Unset,
    openapi_examples=None,
    deprecated=_Unset,
    include_in_schema=True,
    json_schema_extra=_Unset,
)
```

**매개변수:**

- **`default`** (`Any`) (기본값: `Undefined`)

    매개변수 필드가 설정되지 않았을 때의 기본값입니다.

- **`default_factory`** (`Callable[[], Any] | None`) (기본값: `_Unset`)

    기본값을 생성하는 콜러블입니다.

    `Path` 매개변수는 값이 항상 필수이므로 영향을 주지 않습니다. 이 매개변수는 호환성을 위해서만 제공됩니다.

- **`alias`** (`str | None`) (기본값: `_Unset`)

    매개변수 필드의 대체 이름입니다.

    데이터를 추출할 때와 생성된 OpenAPI에 사용됩니다. 원하는 이름이 Python 예약어이거나 하는 이유로 그 이름을 사용할 수 없을 때 특히 유용합니다.

- **`alias_priority`** (`int | None`) (기본값: `_Unset`)

    별칭의 우선순위입니다. 별칭 생성기를 사용할지 여부에 영향을 줍니다.

- **`validation_alias`** (`str | AliasPath | AliasChoices | None`) (기본값: `_Unset`)

    '화이트리스트' 검증 단계입니다. 매개변수 필드는 정의된 별칭 또는 별칭 집합이 허용하는 단 하나가 됩니다.

- **`serialization_alias`** (`str | None`) (기본값: `_Unset`)

    '블랙리스트' 검증 단계입니다. 기본 매개변수 필드는 별칭 또는 별칭 집합의 필드 중 단 하나가 되며, 다른 모든 필드는 직렬화할 때 무시됩니다.

- **`title`** (`str | None`) (기본값: `_Unset`)

    사람이 읽을 수 있는 제목입니다.

- **`description`** (`str | None`) (기본값: `_Unset`)

    사람이 읽을 수 있는 설명입니다.

- **`gt`** (`float | None`) (기본값: `None`)

    초과입니다. 설정하면 값이 이보다 커야 합니다. 숫자에만 적용됩니다.

- **`ge`** (`float | None`) (기본값: `None`)

    이상입니다. 설정하면 값이 이보다 크거나 같아야 합니다. 숫자에만 적용됩니다.

- **`lt`** (`float | None`) (기본값: `None`)

    미만입니다. 설정하면 값이 이보다 작아야 합니다. 숫자에만 적용됩니다.

- **`le`** (`float | None`) (기본값: `None`)

    이하입니다. 설정하면 값이 이보다 작거나 같아야 합니다. 숫자에만 적용됩니다.

- **`min_length`** (`int | None`) (기본값: `None`)

    문자열의 최소 길이입니다.

- **`max_length`** (`int | None`) (기본값: `None`)

    문자열의 최대 길이입니다.

- **`pattern`** (`str | re.Pattern[str] | None`) (기본값: `None`)

    문자열에 대한 정규 표현식 패턴으로, 문자열이나 컴파일된 패턴입니다.

- **`regex`** (`str | None`) (기본값: `None`)

    FastAPI 0.100.0과 Pydantic v2에서 사용 중단되었습니다. 대신 `pattern`을 사용하세요.

    문자열에 대한 정규 표현식 패턴입니다.

- **`discriminator`** (`str | Discriminator | None`) (기본값: `_Unset`)

    태그된 유니언의 멤버를 선택하기 위한 필드 이름 또는 Pydantic `Discriminator`입니다.

- **`strict`** (`bool | None`) (기본값: `_Unset`)

    `True`이면 필드에 엄격한 검증을 적용합니다.

- **`validate_default`** (`bool | None`) (기본값: `_Unset`)

    기본값을 검증합니다. 기본적으로 기본값은 검증하지 않습니다.

- **`union_mode`** (`Literal['smart', 'left_to_right'] | None`) (기본값: `_Unset`)

    유니언을 검증하는 전략입니다. 기본적으로 Pydantic은 스마트 매칭을 사용합니다. 각 타입을 순서대로 시도하려면 `left_to_right`를 사용하세요.

- **`fail_fast`** (`bool | None`) (기본값: `_Unset`)

    모든 오류를 수집하는 대신 유효하지 않은 첫 항목에서 컬렉션 검증을 멈춥니다. 리스트, 튜플, 세트, frozenset에만 적용됩니다.

- **`multiple_of`** (`float | None`) (기본값: `_Unset`)

    값이 이 수의 배수여야 합니다. 숫자에만 적용됩니다.

- **`allow_inf_nan`** (`bool | None`) (기본값: `_Unset`)

    `inf`, `-inf`, `nan`을 허용합니다. 숫자에만 적용됩니다.

- **`max_digits`** (`int | None`) (기본값: `_Unset`)

    decimal 값에 허용되는 최대 자릿수입니다.

- **`decimal_places`** (`int | None`) (기본값: `_Unset`)

    decimal 값에 허용되는 최대 소수 자릿수입니다.

- **`examples`** (`list[Any] | None`) (기본값: `_Unset`)

    이 필드의 예제 값입니다.

    자세한 내용은 [요청 예제 데이터 선언에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/schema-extra-example/)를 참고하세요.

- **`example`** (`Any | None`) (기본값: `_Unset`)

    이제 JSON Schema 2020-12를 사용하는 OpenAPI 3.1.0에서 사용 중단되었지만 여전히 지원됩니다. 대신 examples를 사용하세요.

- **`openapi_examples`** (`dict[str, Example] | None`) (기본값: `None`)

    OpenAPI 전용 예제입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    (`/docs` 인터페이스를 제공하는) Swagger UI는 JSON 스키마의 `examples`보다 OpenAPI 전용 예제를 더 잘 지원합니다. 이것이 주된 사용 사례입니다.

    자세한 내용은 [요청 예제 데이터 선언에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/schema-extra-example/#using-the-openapi_examples-parameter)를 참고하세요.

- **`deprecated`** (`deprecated | str | bool | None`) (기본값: `_Unset`)

    이 매개변수 필드를 사용 중단으로 표시합니다.

    생성된 OpenAPI에 영향을 줍니다(예: `/docs`에서 볼 수 있음).

- **`include_in_schema`** (`bool`) (기본값: `True`)

    생성된 OpenAPI에 이 매개변수 필드를 포함할지 여부입니다. 아마 필요하지 않겠지만 사용할 수 있습니다.

    생성된 OpenAPI에 영향을 줍니다(예: `/docs`에서 볼 수 있음).

- **`json_schema_extra`** (`dict[str, Any] | Callable[[dict[str, Any]], None] | None`) (기본값: `_Unset`)

    추가 JSON 스키마 프로퍼티 또는 스키마를 수정하는 콜러블입니다.

[`fastapi/param_functions.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/param_functions.py#L1066-L1383)의 소스 코드

<a id="fastapi.param_functions.Header"></a>

## `fastapi.Header` {#fastapi.Header}

```python
Header(
    default=Undefined,
    *,
    default_factory=_Unset,
    alias=_Unset,
    alias_priority=_Unset,
    validation_alias=_Unset,
    serialization_alias=_Unset,
    convert_underscores=True,
    title=_Unset,
    description=_Unset,
    gt=None,
    ge=None,
    lt=None,
    le=None,
    min_length=None,
    max_length=None,
    pattern=None,
    regex=None,
    discriminator=_Unset,
    strict=_Unset,
    validate_default=_Unset,
    union_mode=_Unset,
    fail_fast=_Unset,
    multiple_of=_Unset,
    allow_inf_nan=_Unset,
    max_digits=_Unset,
    decimal_places=_Unset,
    examples=_Unset,
    example=_Unset,
    openapi_examples=None,
    deprecated=_Unset,
    include_in_schema=True,
    json_schema_extra=_Unset,
)
```

**매개변수:**

- **`default`** (`Any`) (기본값: `Undefined`)

    매개변수 필드가 설정되지 않았을 때의 기본값입니다.

- **`default_factory`** (`Callable[[], Any] | None`) (기본값: `_Unset`)

    기본값을 생성하는 콜러블입니다.

    `Path` 매개변수는 값이 항상 필수이므로 영향을 주지 않습니다. 이 매개변수는 호환성을 위해서만 제공됩니다.

- **`alias`** (`str | None`) (기본값: `_Unset`)

    매개변수 필드의 대체 이름입니다.

    데이터를 추출할 때와 생성된 OpenAPI에 사용됩니다. 원하는 이름이 Python 예약어이거나 하는 이유로 그 이름을 사용할 수 없을 때 특히 유용합니다.

- **`alias_priority`** (`int | None`) (기본값: `_Unset`)

    별칭의 우선순위입니다. 별칭 생성기를 사용할지 여부에 영향을 줍니다.

- **`validation_alias`** (`str | AliasPath | AliasChoices | None`) (기본값: `_Unset`)

    '화이트리스트' 검증 단계입니다. 매개변수 필드는 정의된 별칭 또는 별칭 집합이 허용하는 단 하나가 됩니다.

- **`serialization_alias`** (`str | None`) (기본값: `_Unset`)

    '블랙리스트' 검증 단계입니다. 기본 매개변수 필드는 별칭 또는 별칭 집합의 필드 중 단 하나가 되며, 다른 모든 필드는 직렬화할 때 무시됩니다.

- **`convert_underscores`** (`bool`) (기본값: `True`)

    매개변수 필드 이름의 밑줄을 하이픈으로 자동 변환합니다.

    자세한 내용은 [헤더 매개변수에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/header-params/#automatic-conversion)를 참고하세요.

- **`title`** (`str | None`) (기본값: `_Unset`)

    사람이 읽을 수 있는 제목입니다.

- **`description`** (`str | None`) (기본값: `_Unset`)

    사람이 읽을 수 있는 설명입니다.

- **`gt`** (`float | None`) (기본값: `None`)

    초과입니다. 설정하면 값이 이보다 커야 합니다. 숫자에만 적용됩니다.

- **`ge`** (`float | None`) (기본값: `None`)

    이상입니다. 설정하면 값이 이보다 크거나 같아야 합니다. 숫자에만 적용됩니다.

- **`lt`** (`float | None`) (기본값: `None`)

    미만입니다. 설정하면 값이 이보다 작아야 합니다. 숫자에만 적용됩니다.

- **`le`** (`float | None`) (기본값: `None`)

    이하입니다. 설정하면 값이 이보다 작거나 같아야 합니다. 숫자에만 적용됩니다.

- **`min_length`** (`int | None`) (기본값: `None`)

    문자열의 최소 길이입니다.

- **`max_length`** (`int | None`) (기본값: `None`)

    문자열의 최대 길이입니다.

- **`pattern`** (`str | re.Pattern[str] | None`) (기본값: `None`)

    문자열에 대한 정규 표현식 패턴으로, 문자열이나 컴파일된 패턴입니다.

- **`regex`** (`str | None`) (기본값: `None`)

    FastAPI 0.100.0과 Pydantic v2에서 사용 중단되었습니다. 대신 `pattern`을 사용하세요.

    문자열에 대한 정규 표현식 패턴입니다.

- **`discriminator`** (`str | Discriminator | None`) (기본값: `_Unset`)

    태그된 유니언의 멤버를 선택하기 위한 필드 이름 또는 Pydantic `Discriminator`입니다.

- **`strict`** (`bool | None`) (기본값: `_Unset`)

    `True`이면 필드에 엄격한 검증을 적용합니다.

- **`validate_default`** (`bool | None`) (기본값: `_Unset`)

    기본값을 검증합니다. 기본적으로 기본값은 검증하지 않습니다.

- **`union_mode`** (`Literal['smart', 'left_to_right'] | None`) (기본값: `_Unset`)

    유니언을 검증하는 전략입니다. 기본적으로 Pydantic은 스마트 매칭을 사용합니다. 각 타입을 순서대로 시도하려면 `left_to_right`를 사용하세요.

- **`fail_fast`** (`bool | None`) (기본값: `_Unset`)

    모든 오류를 수집하는 대신 유효하지 않은 첫 항목에서 컬렉션 검증을 멈춥니다. 리스트, 튜플, 세트, frozenset에만 적용됩니다.

- **`multiple_of`** (`float | None`) (기본값: `_Unset`)

    값이 이 수의 배수여야 합니다. 숫자에만 적용됩니다.

- **`allow_inf_nan`** (`bool | None`) (기본값: `_Unset`)

    `inf`, `-inf`, `nan`을 허용합니다. 숫자에만 적용됩니다.

- **`max_digits`** (`int | None`) (기본값: `_Unset`)

    decimal 값에 허용되는 최대 자릿수입니다.

- **`decimal_places`** (`int | None`) (기본값: `_Unset`)

    decimal 값에 허용되는 최대 소수 자릿수입니다.

- **`examples`** (`list[Any] | None`) (기본값: `_Unset`)

    이 필드의 예제 값입니다.

    자세한 내용은 [요청 예제 데이터 선언에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/schema-extra-example/)를 참고하세요.

- **`example`** (`Any | None`) (기본값: `_Unset`)

    이제 JSON Schema 2020-12를 사용하는 OpenAPI 3.1.0에서 사용 중단되었지만 여전히 지원됩니다. 대신 examples를 사용하세요.

- **`openapi_examples`** (`dict[str, Example] | None`) (기본값: `None`)

    OpenAPI 전용 예제입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    (`/docs` 인터페이스를 제공하는) Swagger UI는 JSON 스키마의 `examples`보다 OpenAPI 전용 예제를 더 잘 지원합니다. 이것이 주된 사용 사례입니다.

    자세한 내용은 [요청 예제 데이터 선언에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/schema-extra-example/#using-the-openapi_examples-parameter)를 참고하세요.

- **`deprecated`** (`deprecated | str | bool | None`) (기본값: `_Unset`)

    이 매개변수 필드를 사용 중단으로 표시합니다.

    생성된 OpenAPI에 영향을 줍니다(예: `/docs`에서 볼 수 있음).

- **`include_in_schema`** (`bool`) (기본값: `True`)

    생성된 OpenAPI에 이 매개변수 필드를 포함할지 여부입니다. 아마 필요하지 않겠지만 사용할 수 있습니다.

    생성된 OpenAPI에 영향을 줍니다(예: `/docs`에서 볼 수 있음).

- **`json_schema_extra`** (`dict[str, Any] | Callable[[dict[str, Any]], None] | None`) (기본값: `_Unset`)

    추가 JSON 스키마 프로퍼티 또는 스키마를 수정하는 콜러블입니다.

[`fastapi/param_functions.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/param_functions.py#L734-L1063)의 소스 코드

<a id="fastapi.param_functions.Form"></a>

## `fastapi.Form` {#fastapi.Form}

```python
Form(
    default=Undefined,
    *,
    default_factory=_Unset,
    media_type='application/x-www-form-urlencoded',
    alias=_Unset,
    alias_priority=_Unset,
    validation_alias=_Unset,
    serialization_alias=_Unset,
    title=_Unset,
    description=_Unset,
    gt=None,
    ge=None,
    lt=None,
    le=None,
    min_length=None,
    max_length=None,
    pattern=None,
    regex=None,
    discriminator=_Unset,
    strict=_Unset,
    validate_default=_Unset,
    union_mode=_Unset,
    fail_fast=_Unset,
    multiple_of=_Unset,
    allow_inf_nan=_Unset,
    max_digits=_Unset,
    decimal_places=_Unset,
    examples=_Unset,
    example=_Unset,
    openapi_examples=None,
    deprecated=_Unset,
    include_in_schema=True,
    json_schema_extra=_Unset,
)
```

**매개변수:**

- **`default`** (`Any`) (기본값: `Undefined`)

    매개변수 필드가 설정되지 않았을 때의 기본값입니다.

- **`default_factory`** (`Callable[[], Any] | None`) (기본값: `_Unset`)

    기본값을 생성하는 콜러블입니다.

    `Path` 매개변수는 값이 항상 필수이므로 영향을 주지 않습니다. 이 매개변수는 호환성을 위해서만 제공됩니다.

- **`media_type`** (`str`) (기본값: `'application/x-www-form-urlencoded'`)

    이 매개변수 필드의 미디어 타입입니다. 변경하면 생성된 OpenAPI에 영향을 주지만, 현재 데이터의 파싱에는 영향을 주지 않습니다.

- **`alias`** (`str | None`) (기본값: `_Unset`)

    매개변수 필드의 대체 이름입니다.

    데이터를 추출할 때와 생성된 OpenAPI에 사용됩니다. 원하는 이름이 Python 예약어이거나 하는 이유로 그 이름을 사용할 수 없을 때 특히 유용합니다.

- **`alias_priority`** (`int | None`) (기본값: `_Unset`)

    별칭의 우선순위입니다. 별칭 생성기를 사용할지 여부에 영향을 줍니다.

- **`validation_alias`** (`str | AliasPath | AliasChoices | None`) (기본값: `_Unset`)

    '화이트리스트' 검증 단계입니다. 매개변수 필드는 정의된 별칭 또는 별칭 집합이 허용하는 단 하나가 됩니다.

- **`serialization_alias`** (`str | None`) (기본값: `_Unset`)

    '블랙리스트' 검증 단계입니다. 기본 매개변수 필드는 별칭 또는 별칭 집합의 필드 중 단 하나가 되며, 다른 모든 필드는 직렬화할 때 무시됩니다.

- **`title`** (`str | None`) (기본값: `_Unset`)

    사람이 읽을 수 있는 제목입니다.

- **`description`** (`str | None`) (기본값: `_Unset`)

    사람이 읽을 수 있는 설명입니다.

- **`gt`** (`float | None`) (기본값: `None`)

    초과입니다. 설정하면 값이 이보다 커야 합니다. 숫자에만 적용됩니다.

- **`ge`** (`float | None`) (기본값: `None`)

    이상입니다. 설정하면 값이 이보다 크거나 같아야 합니다. 숫자에만 적용됩니다.

- **`lt`** (`float | None`) (기본값: `None`)

    미만입니다. 설정하면 값이 이보다 작아야 합니다. 숫자에만 적용됩니다.

- **`le`** (`float | None`) (기본값: `None`)

    이하입니다. 설정하면 값이 이보다 작거나 같아야 합니다. 숫자에만 적용됩니다.

- **`min_length`** (`int | None`) (기본값: `None`)

    문자열의 최소 길이입니다.

- **`max_length`** (`int | None`) (기본값: `None`)

    문자열의 최대 길이입니다.

- **`pattern`** (`str | re.Pattern[str] | None`) (기본값: `None`)

    문자열에 대한 정규 표현식 패턴으로, 문자열이나 컴파일된 패턴입니다.

- **`regex`** (`str | None`) (기본값: `None`)

    FastAPI 0.100.0과 Pydantic v2에서 사용 중단되었습니다. 대신 `pattern`을 사용하세요.

    문자열에 대한 정규 표현식 패턴입니다.

- **`discriminator`** (`str | Discriminator | None`) (기본값: `_Unset`)

    태그된 유니언의 멤버를 선택하기 위한 필드 이름 또는 Pydantic `Discriminator`입니다.

- **`strict`** (`bool | None`) (기본값: `_Unset`)

    `True`이면 필드에 엄격한 검증을 적용합니다.

- **`validate_default`** (`bool | None`) (기본값: `_Unset`)

    기본값을 검증합니다. 기본적으로 기본값은 검증하지 않습니다.

- **`union_mode`** (`Literal['smart', 'left_to_right'] | None`) (기본값: `_Unset`)

    유니언을 검증하는 전략입니다. 기본적으로 Pydantic은 스마트 매칭을 사용합니다. 각 타입을 순서대로 시도하려면 `left_to_right`를 사용하세요.

- **`fail_fast`** (`bool | None`) (기본값: `_Unset`)

    모든 오류를 수집하는 대신 유효하지 않은 첫 항목에서 컬렉션 검증을 멈춥니다. 리스트, 튜플, 세트, frozenset에만 적용됩니다.

- **`multiple_of`** (`float | None`) (기본값: `_Unset`)

    값이 이 수의 배수여야 합니다. 숫자에만 적용됩니다.

- **`allow_inf_nan`** (`bool | None`) (기본값: `_Unset`)

    `inf`, `-inf`, `nan`을 허용합니다. 숫자에만 적용됩니다.

- **`max_digits`** (`int | None`) (기본값: `_Unset`)

    decimal 값에 허용되는 최대 자릿수입니다.

- **`decimal_places`** (`int | None`) (기본값: `_Unset`)

    decimal 값에 허용되는 최대 소수 자릿수입니다.

- **`examples`** (`list[Any] | None`) (기본값: `_Unset`)

    이 필드의 예제 값입니다.

    자세한 내용은 [요청 예제 데이터 선언에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/schema-extra-example/)를 참고하세요.

- **`example`** (`Any | None`) (기본값: `_Unset`)

    이제 JSON Schema 2020-12를 사용하는 OpenAPI 3.1.0에서 사용 중단되었지만 여전히 지원됩니다. 대신 examples를 사용하세요.

- **`openapi_examples`** (`dict[str, Example] | None`) (기본값: `None`)

    OpenAPI 전용 예제입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    (`/docs` 인터페이스를 제공하는) Swagger UI는 JSON 스키마의 `examples`보다 OpenAPI 전용 예제를 더 잘 지원합니다. 이것이 주된 사용 사례입니다.

    자세한 내용은 [요청 예제 데이터 선언에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/schema-extra-example/#using-the-openapi_examples-parameter)를 참고하세요.

- **`deprecated`** (`deprecated | str | bool | None`) (기본값: `_Unset`)

    이 매개변수 필드를 사용 중단으로 표시합니다.

    생성된 OpenAPI에 영향을 줍니다(예: `/docs`에서 볼 수 있음).

- **`include_in_schema`** (`bool`) (기본값: `True`)

    생성된 OpenAPI에 이 매개변수 필드를 포함할지 여부입니다. 아마 필요하지 않겠지만 사용할 수 있습니다.

    생성된 OpenAPI에 영향을 줍니다(예: `/docs`에서 볼 수 있음).

- **`json_schema_extra`** (`dict[str, Any] | Callable[[dict[str, Any]], None] | None`) (기본값: `_Unset`)

    추가 JSON 스키마 프로퍼티 또는 스키마를 수정하는 콜러블입니다.

[`fastapi/param_functions.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/param_functions.py#L1731-L2058)의 소스 코드

<a id="fastapi.param_functions.File"></a>

## `fastapi.File` {#fastapi.File}

```python
File(
    default=Undefined,
    *,
    default_factory=_Unset,
    media_type='multipart/form-data',
    alias=_Unset,
    alias_priority=_Unset,
    validation_alias=_Unset,
    serialization_alias=_Unset,
    title=_Unset,
    description=_Unset,
    gt=None,
    ge=None,
    lt=None,
    le=None,
    min_length=None,
    max_length=None,
    pattern=None,
    regex=None,
    discriminator=_Unset,
    strict=_Unset,
    validate_default=_Unset,
    union_mode=_Unset,
    fail_fast=_Unset,
    multiple_of=_Unset,
    allow_inf_nan=_Unset,
    max_digits=_Unset,
    decimal_places=_Unset,
    examples=_Unset,
    example=_Unset,
    openapi_examples=None,
    deprecated=_Unset,
    include_in_schema=True,
    json_schema_extra=_Unset,
)
```

**매개변수:**

- **`default`** (`Any`) (기본값: `Undefined`)

    매개변수 필드가 설정되지 않았을 때의 기본값입니다.

- **`default_factory`** (`Callable[[], Any] | None`) (기본값: `_Unset`)

    기본값을 생성하는 콜러블입니다.

    `Path` 매개변수는 값이 항상 필수이므로 영향을 주지 않습니다. 이 매개변수는 호환성을 위해서만 제공됩니다.

- **`media_type`** (`str`) (기본값: `'multipart/form-data'`)

    이 매개변수 필드의 미디어 타입입니다. 변경하면 생성된 OpenAPI에 영향을 주지만, 현재 데이터의 파싱에는 영향을 주지 않습니다.

- **`alias`** (`str | None`) (기본값: `_Unset`)

    매개변수 필드의 대체 이름입니다.

    데이터를 추출할 때와 생성된 OpenAPI에 사용됩니다. 원하는 이름이 Python 예약어이거나 하는 이유로 그 이름을 사용할 수 없을 때 특히 유용합니다.

- **`alias_priority`** (`int | None`) (기본값: `_Unset`)

    별칭의 우선순위입니다. 별칭 생성기를 사용할지 여부에 영향을 줍니다.

- **`validation_alias`** (`str | AliasPath | AliasChoices | None`) (기본값: `_Unset`)

    '화이트리스트' 검증 단계입니다. 매개변수 필드는 정의된 별칭 또는 별칭 집합이 허용하는 단 하나가 됩니다.

- **`serialization_alias`** (`str | None`) (기본값: `_Unset`)

    '블랙리스트' 검증 단계입니다. 기본 매개변수 필드는 별칭 또는 별칭 집합의 필드 중 단 하나가 되며, 다른 모든 필드는 직렬화할 때 무시됩니다.

- **`title`** (`str | None`) (기본값: `_Unset`)

    사람이 읽을 수 있는 제목입니다.

- **`description`** (`str | None`) (기본값: `_Unset`)

    사람이 읽을 수 있는 설명입니다.

- **`gt`** (`float | None`) (기본값: `None`)

    초과입니다. 설정하면 값이 이보다 커야 합니다. 숫자에만 적용됩니다.

- **`ge`** (`float | None`) (기본값: `None`)

    이상입니다. 설정하면 값이 이보다 크거나 같아야 합니다. 숫자에만 적용됩니다.

- **`lt`** (`float | None`) (기본값: `None`)

    미만입니다. 설정하면 값이 이보다 작아야 합니다. 숫자에만 적용됩니다.

- **`le`** (`float | None`) (기본값: `None`)

    이하입니다. 설정하면 값이 이보다 작거나 같아야 합니다. 숫자에만 적용됩니다.

- **`min_length`** (`int | None`) (기본값: `None`)

    문자열의 최소 길이입니다.

- **`max_length`** (`int | None`) (기본값: `None`)

    문자열의 최대 길이입니다.

- **`pattern`** (`str | re.Pattern[str] | None`) (기본값: `None`)

    문자열에 대한 정규 표현식 패턴으로, 문자열이나 컴파일된 패턴입니다.

- **`regex`** (`str | None`) (기본값: `None`)

    FastAPI 0.100.0과 Pydantic v2에서 사용 중단되었습니다. 대신 `pattern`을 사용하세요.

    문자열에 대한 정규 표현식 패턴입니다.

- **`discriminator`** (`str | Discriminator | None`) (기본값: `_Unset`)

    태그된 유니언의 멤버를 선택하기 위한 필드 이름 또는 Pydantic `Discriminator`입니다.

- **`strict`** (`bool | None`) (기본값: `_Unset`)

    `True`이면 필드에 엄격한 검증을 적용합니다.

- **`validate_default`** (`bool | None`) (기본값: `_Unset`)

    기본값을 검증합니다. 기본적으로 기본값은 검증하지 않습니다.

- **`union_mode`** (`Literal['smart', 'left_to_right'] | None`) (기본값: `_Unset`)

    유니언을 검증하는 전략입니다. 기본적으로 Pydantic은 스마트 매칭을 사용합니다. 각 타입을 순서대로 시도하려면 `left_to_right`를 사용하세요.

- **`fail_fast`** (`bool | None`) (기본값: `_Unset`)

    모든 오류를 수집하는 대신 유효하지 않은 첫 항목에서 컬렉션 검증을 멈춥니다. 리스트, 튜플, 세트, frozenset에만 적용됩니다.

- **`multiple_of`** (`float | None`) (기본값: `_Unset`)

    값이 이 수의 배수여야 합니다. 숫자에만 적용됩니다.

- **`allow_inf_nan`** (`bool | None`) (기본값: `_Unset`)

    `inf`, `-inf`, `nan`을 허용합니다. 숫자에만 적용됩니다.

- **`max_digits`** (`int | None`) (기본값: `_Unset`)

    decimal 값에 허용되는 최대 자릿수입니다.

- **`decimal_places`** (`int | None`) (기본값: `_Unset`)

    decimal 값에 허용되는 최대 소수 자릿수입니다.

- **`examples`** (`list[Any] | None`) (기본값: `_Unset`)

    이 필드의 예제 값입니다.

    자세한 내용은 [요청 예제 데이터 선언에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/schema-extra-example/)를 참고하세요.

- **`example`** (`Any | None`) (기본값: `_Unset`)

    이제 JSON Schema 2020-12를 사용하는 OpenAPI 3.1.0에서 사용 중단되었지만 여전히 지원됩니다. 대신 examples를 사용하세요.

- **`openapi_examples`** (`dict[str, Example] | None`) (기본값: `None`)

    OpenAPI 전용 예제입니다.

    생성된 OpenAPI에 추가됩니다(예: `/docs`에서 볼 수 있음).

    (`/docs` 인터페이스를 제공하는) Swagger UI는 JSON 스키마의 `examples`보다 OpenAPI 전용 예제를 더 잘 지원합니다. 이것이 주된 사용 사례입니다.

    자세한 내용은 [요청 예제 데이터 선언에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/schema-extra-example/#using-the-openapi_examples-parameter)를 참고하세요.

- **`deprecated`** (`deprecated | str | bool | None`) (기본값: `_Unset`)

    이 매개변수 필드를 사용 중단으로 표시합니다.

    생성된 OpenAPI에 영향을 줍니다(예: `/docs`에서 볼 수 있음).

- **`include_in_schema`** (`bool`) (기본값: `True`)

    생성된 OpenAPI에 이 매개변수 필드를 포함할지 여부입니다. 아마 필요하지 않겠지만 사용할 수 있습니다.

    생성된 OpenAPI에 영향을 줍니다(예: `/docs`에서 볼 수 있음).

- **`json_schema_extra`** (`dict[str, Any] | Callable[[dict[str, Any]], None] | None`) (기본값: `_Unset`)

    추가 JSON 스키마 프로퍼티 또는 스키마를 수정하는 콜러블입니다.

[`fastapi/param_functions.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/param_functions.py#L2061-L2388)의 소스 코드
