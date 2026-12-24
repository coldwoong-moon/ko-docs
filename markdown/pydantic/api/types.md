<!-- 원문: https://docs.pydantic.dev/2.14/api/types/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

# Pydantic 타입

## `pydantic.types` {#pydantic.types}

types 모듈은 pydantic에서 사용하는 사용자 정의 타입을 담고 있습니다.

### `StrictBool` {#pydantic.types.StrictBool}

`module-attribute`

```python
StrictBool = Annotated[bool, Strict()]
```

``True`` 또는 ``False``여야 하는 불리언입니다.

### `PositiveInt` {#pydantic.types.PositiveInt}

`module-attribute`

```python
PositiveInt = Annotated[int, annotated_types.Gt(0)]
```

0보다 커야 하는 정수입니다.

```python
from pydantic import BaseModel, PositiveInt, ValidationError

class Model(BaseModel):
    positive_int: PositiveInt

m = Model(positive_int=1)
print(repr(m))
#> Model(positive_int=1)

try:
    Model(positive_int=-1)
except ValidationError as e:
    print(e.errors())
    '''
    [
        {
            'type': 'greater_than',
            'loc': ('positive_int',),
            'msg': 'Input should be greater than 0',
            'input': -1,
            'ctx': {'gt': 0},
            'url': 'https://errors.pydantic.dev/2/v/greater_than',
        }
    ]
    '''
```

### `NegativeInt` {#pydantic.types.NegativeInt}

`module-attribute`

```python
NegativeInt = Annotated[int, annotated_types.Lt(0)]
```

0보다 작아야 하는 정수입니다.

```python
from pydantic import BaseModel, NegativeInt, ValidationError

class Model(BaseModel):
    negative_int: NegativeInt

m = Model(negative_int=-1)
print(repr(m))
#> Model(negative_int=-1)

try:
    Model(negative_int=1)
except ValidationError as e:
    print(e.errors())
    '''
    [
        {
            'type': 'less_than',
            'loc': ('negative_int',),
            'msg': 'Input should be less than 0',
            'input': 1,
            'ctx': {'lt': 0},
            'url': 'https://errors.pydantic.dev/2/v/less_than',
        }
    ]
    '''
```

### `NonPositiveInt` {#pydantic.types.NonPositiveInt}

`module-attribute`

```python
NonPositiveInt = Annotated[int, annotated_types.Le(0)]
```

0보다 작거나 같아야 하는 정수입니다.

```python
from pydantic import BaseModel, NonPositiveInt, ValidationError

class Model(BaseModel):
    non_positive_int: NonPositiveInt

m = Model(non_positive_int=0)
print(repr(m))
#> Model(non_positive_int=0)

try:
    Model(non_positive_int=1)
except ValidationError as e:
    print(e.errors())
    '''
    [
        {
            'type': 'less_than_equal',
            'loc': ('non_positive_int',),
            'msg': 'Input should be less than or equal to 0',
            'input': 1,
            'ctx': {'le': 0},
            'url': 'https://errors.pydantic.dev/2/v/less_than_equal',
        }
    ]
    '''
```

### `NonNegativeInt` {#pydantic.types.NonNegativeInt}

`module-attribute`

```python
NonNegativeInt = Annotated[int, annotated_types.Ge(0)]
```

0보다 크거나 같아야 하는 정수입니다.

```python
from pydantic import BaseModel, NonNegativeInt, ValidationError

class Model(BaseModel):
    non_negative_int: NonNegativeInt

m = Model(non_negative_int=0)
print(repr(m))
#> Model(non_negative_int=0)

try:
    Model(non_negative_int=-1)
except ValidationError as e:
    print(e.errors())
    '''
    [
        {
            'type': 'greater_than_equal',
            'loc': ('non_negative_int',),
            'msg': 'Input should be greater than or equal to 0',
            'input': -1,
            'ctx': {'ge': 0},
            'url': 'https://errors.pydantic.dev/2/v/greater_than_equal',
        }
    ]
    '''
```

### `StrictInt` {#pydantic.types.StrictInt}

`module-attribute`

```python
StrictInt = Annotated[int, Strict()]
```

엄격 모드에서 검증되어야 하는 정수입니다.

```python
from pydantic import BaseModel, StrictInt, ValidationError

class StrictIntModel(BaseModel):
    strict_int: StrictInt

try:
    StrictIntModel(strict_int=3.14159)
except ValidationError as e:
    print(e)
    '''
    1 validation error for StrictIntModel
    strict_int
      Input should be a valid integer [type=int_type, input_value=3.14159, input_type=float]
    '''
```

### `PositiveFloat` {#pydantic.types.PositiveFloat}

`module-attribute`

```python
PositiveFloat = Annotated[float, annotated_types.Gt(0)]
```

0보다 커야 하는 float입니다.

```python
from pydantic import BaseModel, PositiveFloat, ValidationError

class Model(BaseModel):
    positive_float: PositiveFloat

m = Model(positive_float=1.0)
print(repr(m))
#> Model(positive_float=1.0)

try:
    Model(positive_float=-1.0)
except ValidationError as e:
    print(e.errors())
    '''
    [
        {
            'type': 'greater_than',
            'loc': ('positive_float',),
            'msg': 'Input should be greater than 0',
            'input': -1.0,
            'ctx': {'gt': 0.0},
            'url': 'https://errors.pydantic.dev/2/v/greater_than',
        }
    ]
    '''
```

### `NegativeFloat` {#pydantic.types.NegativeFloat}

`module-attribute`

```python
NegativeFloat = Annotated[float, annotated_types.Lt(0)]
```

0보다 작아야 하는 float입니다.

```python
from pydantic import BaseModel, NegativeFloat, ValidationError

class Model(BaseModel):
    negative_float: NegativeFloat

m = Model(negative_float=-1.0)
print(repr(m))
#> Model(negative_float=-1.0)

try:
    Model(negative_float=1.0)
except ValidationError as e:
    print(e.errors())
    '''
    [
        {
            'type': 'less_than',
            'loc': ('negative_float',),
            'msg': 'Input should be less than 0',
            'input': 1.0,
            'ctx': {'lt': 0.0},
            'url': 'https://errors.pydantic.dev/2/v/less_than',
        }
    ]
    '''
```

### `NonPositiveFloat` {#pydantic.types.NonPositiveFloat}

`module-attribute`

```python
NonPositiveFloat = Annotated[float, annotated_types.Le(0)]
```

0보다 작거나 같아야 하는 float입니다.

```python
from pydantic import BaseModel, NonPositiveFloat, ValidationError

class Model(BaseModel):
    non_positive_float: NonPositiveFloat

m = Model(non_positive_float=0.0)
print(repr(m))
#> Model(non_positive_float=0.0)

try:
    Model(non_positive_float=1.0)
except ValidationError as e:
    print(e.errors())
    '''
    [
        {
            'type': 'less_than_equal',
            'loc': ('non_positive_float',),
            'msg': 'Input should be less than or equal to 0',
            'input': 1.0,
            'ctx': {'le': 0.0},
            'url': 'https://errors.pydantic.dev/2/v/less_than_equal',
        }
    ]
    '''
```

### `NonNegativeFloat` {#pydantic.types.NonNegativeFloat}

`module-attribute`

```python
NonNegativeFloat = Annotated[float, annotated_types.Ge(0)]
```

0보다 크거나 같아야 하는 float입니다.

```python
from pydantic import BaseModel, NonNegativeFloat, ValidationError

class Model(BaseModel):
    non_negative_float: NonNegativeFloat

m = Model(non_negative_float=0.0)
print(repr(m))
#> Model(non_negative_float=0.0)

try:
    Model(non_negative_float=-1.0)
except ValidationError as e:
    print(e.errors())
    '''
    [
        {
            'type': 'greater_than_equal',
            'loc': ('non_negative_float',),
            'msg': 'Input should be greater than or equal to 0',
            'input': -1.0,
            'ctx': {'ge': 0.0},
            'url': 'https://errors.pydantic.dev/2/v/greater_than_equal',
        }
    ]
    '''
```

### `StrictFloat` {#pydantic.types.StrictFloat}

`module-attribute`

```python
StrictFloat = Annotated[float, Strict(True)]
```

엄격 모드에서 검증되어야 하는 float입니다.

```python
from pydantic import BaseModel, StrictFloat, ValidationError

class StrictFloatModel(BaseModel):
    strict_float: StrictFloat

try:
    StrictFloatModel(strict_float='1.0')
except ValidationError as e:
    print(e)
    '''
    1 validation error for StrictFloatModel
    strict_float
      Input should be a valid number [type=float_type, input_value='1.0', input_type=str]
    '''
```

### `FiniteFloat` {#pydantic.types.FiniteFloat}

`module-attribute`

```python
FiniteFloat = Annotated[float, AllowInfNan(False)]
```

유한해야 하는(``-inf``, ``inf``, ``nan``이 아닌) float입니다.

```python
from pydantic import BaseModel, FiniteFloat

class Model(BaseModel):
    finite: FiniteFloat

m = Model(finite=1.0)
print(m)
#> finite=1.0
```

### `StrictBytes` {#pydantic.types.StrictBytes}

`module-attribute`

```python
StrictBytes = Annotated[bytes, Strict()]
```

엄격 모드에서 검증되어야 하는 bytes입니다.

### `StrictStr` {#pydantic.types.StrictStr}

`module-attribute`

```python
StrictStr = Annotated[str, Strict()]
```

엄격 모드에서 검증되어야 하는 문자열입니다.

### `UUID1` {#pydantic.types.UUID1}

`module-attribute`

```python
UUID1 = Annotated[UUID, UuidVersion(1)]
```

버전 1이어야 하는 [UUID](https://docs.python.org/3/library/uuid.html)입니다.

```python
import uuid

from pydantic import UUID1, BaseModel

class Model(BaseModel):
    uuid1: UUID1

Model(uuid1=uuid.uuid1())
```

### `UUID3` {#pydantic.types.UUID3}

`module-attribute`

```python
UUID3 = Annotated[UUID, UuidVersion(3)]
```

버전 3이어야 하는 [UUID](https://docs.python.org/3/library/uuid.html)입니다.

```python
import uuid

from pydantic import UUID3, BaseModel

class Model(BaseModel):
    uuid3: UUID3

Model(uuid3=uuid.uuid3(uuid.NAMESPACE_DNS, 'pydantic.org'))
```

### `UUID4` {#pydantic.types.UUID4}

`module-attribute`

```python
UUID4 = Annotated[UUID, UuidVersion(4)]
```

버전 4여야 하는 [UUID](https://docs.python.org/3/library/uuid.html)입니다.

```python
import uuid

from pydantic import UUID4, BaseModel

class Model(BaseModel):
    uuid4: UUID4

Model(uuid4=uuid.uuid4())
```

### `UUID5` {#pydantic.types.UUID5}

`module-attribute`

```python
UUID5 = Annotated[UUID, UuidVersion(5)]
```

버전 5여야 하는 [UUID](https://docs.python.org/3/library/uuid.html)입니다.

```python
import uuid

from pydantic import UUID5, BaseModel

class Model(BaseModel):
    uuid5: UUID5

Model(uuid5=uuid.uuid5(uuid.NAMESPACE_DNS, 'pydantic.org'))
```

### `UUID6` {#pydantic.types.UUID6}

`module-attribute`

```python
UUID6 = Annotated[UUID, UuidVersion(6)]
```

버전 6이어야 하는 [UUID](https://docs.python.org/3/library/uuid.html)입니다.

```python
import uuid

from pydantic import UUID6, BaseModel

class Model(BaseModel):
    uuid6: UUID6

Model(uuid6=uuid.UUID('1efea953-c2d6-6790-aa0a-69db8c87df97'))
```

### `UUID7` {#pydantic.types.UUID7}

`module-attribute`

```python
UUID7 = Annotated[UUID, UuidVersion(7)]
```

버전 7이어야 하는 [UUID](https://docs.python.org/3/library/uuid.html)입니다.

```python
import uuid

from pydantic import UUID7, BaseModel

class Model(BaseModel):
    uuid7: UUID7

Model(uuid7=uuid.UUID('0194fdcb-1c47-7a09-b52c-561154de0b4a'))
```

### `UUID8` {#pydantic.types.UUID8}

`module-attribute`

```python
UUID8 = Annotated[UUID, UuidVersion(8)]
```

버전 8이어야 하는 [UUID](https://docs.python.org/3/library/uuid.html)입니다.

```python
import uuid

from pydantic import UUID8, BaseModel

class Model(BaseModel):
    uuid8: UUID8

Model(uuid8=uuid.UUID('81a0b92e-6078-8551-9c81-8ccb666bdab8'))
```

### `FilePath` {#pydantic.types.FilePath}

`module-attribute`

```python
FilePath = Annotated[Path, PathType('file')]
```

파일을 가리켜야 하는 경로입니다.

```python
from pathlib import Path

from pydantic import BaseModel, FilePath, ValidationError

class Model(BaseModel):
    f: FilePath

path = Path('text.txt')
path.touch()
m = Model(f='text.txt')
print(m.model_dump())
#> {'f': PosixPath('text.txt')}
path.unlink()

path = Path('directory')
path.mkdir(exist_ok=True)
try:
    Model(f='directory')  # directory
except ValidationError as e:
    print(e)
    '''
    1 validation error for Model
    f
      Path does not point to a file [type=path_not_file, input_value='directory', input_type=str]
    '''
path.rmdir()

try:
    Model(f='not-exists-file')
except ValidationError as e:
    print(e)
    '''
    1 validation error for Model
    f
      Path does not point to a file [type=path_not_file, input_value='not-exists-file', input_type=str]
    '''
```

### `DirectoryPath` {#pydantic.types.DirectoryPath}

`module-attribute`

```python
DirectoryPath = Annotated[Path, PathType('dir')]
```

디렉터리를 가리켜야 하는 경로입니다.

```python
from pathlib import Path

from pydantic import BaseModel, DirectoryPath, ValidationError

class Model(BaseModel):
    f: DirectoryPath

path = Path('directory/')
path.mkdir()
m = Model(f='directory/')
print(m.model_dump())
#> {'f': PosixPath('directory')}
path.rmdir()

path = Path('file.txt')
path.touch()
try:
    Model(f='file.txt')  # file
except ValidationError as e:
    print(e)
    '''
    1 validation error for Model
    f
      Path does not point to a directory [type=path_not_directory, input_value='file.txt', input_type=str]
    '''
path.unlink()

try:
    Model(f='not-exists-directory')
except ValidationError as e:
    print(e)
    '''
    1 validation error for Model
    f
      Path does not point to a directory [type=path_not_directory, input_value='not-exists-directory', input_type=str]
    '''
```

### `NewPath` {#pydantic.types.NewPath}

`module-attribute`

```python
NewPath = Annotated[Path, PathType('new')]
```

아직 존재하지 않아야 하는 새 파일 또는 디렉터리의 경로입니다. 부모 디렉터리는 이미 존재해야 합니다.

### `SocketPath` {#pydantic.types.SocketPath}

`module-attribute`

```python
SocketPath = Annotated[Path, PathType('socket')]
```

기존 소켓 파일의 경로입니다.

### `Base64Bytes` {#pydantic.types.Base64Bytes}

`module-attribute`

```python
Base64Bytes = Annotated[bytes, EncodedBytes(encoder=Base64Encoder)]
```

표준(URL에 안전하지 않은) base64 인코더를 사용하여 인코딩하고 디코딩하는 bytes 타입입니다.

!!! note "Note"
    내부적으로 `Base64Bytes`는 표준 라이브러리의 [`base64.b64encode()`](../../python/library/base64.md#base64.b64encode)와 [`base64.b64decode()`](../../python/library/base64.md#base64.b64decode) 함수를 사용합니다.

    따라서 `Base64Bytes` 타입으로 URL에 안전한 base64 데이터를 디코딩하려고 하면 실패하거나 잘못된 디코딩 결과가 나올 수 있습니다.

!!! version "버전 v2.10에서 변경"
    이제 `Base64Bytes`는 [`base64.encodebytes()`](../../python/library/base64.md#base64.encodebytes)와 [`base64.decodebytes()`](../../python/library/base64.md#base64.decodebytes) 대신 [`base64.b64encode()`](../../python/library/base64.md#base64.b64encode)와 [`base64.b64decode()`](../../python/library/base64.md#base64.b64decode)를 사용합니다.

    이러한 메서드는 레거시 구현으로 간주됩니다. 이 레거시 인코더/디코더를 계속 사용하려면 다음과 같이 사용자 정의 어노테이션 타입을 만들면 됩니다.
    ```python
    import base64
    from typing import Annotated, Literal

    from pydantic_core import PydanticCustomError

    from pydantic import EncodedBytes, EncoderProtocol

    class LegacyBase64Encoder(EncoderProtocol):
        @classmethod
        def decode(cls, data: bytes) -> bytes:
            try:
                return base64.decodebytes(data)
            except ValueError as e:
                raise PydanticCustomError(
                    'base64_decode',
                    "Base64 decoding error: '{error}'",
                    {'error': str(e)},
                )

        @classmethod
        def encode(cls, value: bytes) -> bytes:
            return base64.encodebytes(value)

        @classmethod
        def get_json_format(cls) -> Literal['base64']:
            return 'base64'

    LegacyBase64Bytes = Annotated[bytes, EncodedBytes(encoder=LegacyBase64Encoder)]
    ```

```python
from pydantic import Base64Bytes, BaseModel, ValidationError

class Model(BaseModel):
    base64_bytes: Base64Bytes

# Initialize the model with base64 data
m = Model(base64_bytes=b'VGhpcyBpcyB0aGUgd2F5')

# Access decoded value
print(m.base64_bytes)
#> b'This is the way'

# Serialize into the base64 form
print(m.model_dump())
#> {'base64_bytes': b'VGhpcyBpcyB0aGUgd2F5'}

# Validate base64 data
try:
    print(Model(base64_bytes=b'undecodable').base64_bytes)
except ValidationError as e:
    print(e)
    '''
    1 validation error for Model
    base64_bytes
      Base64 decoding error: 'Incorrect padding' [type=base64_decode, input_value=b'undecodable', input_type=bytes]
    '''
```

### `Base64Str` {#pydantic.types.Base64Str}

`module-attribute`

```python
Base64Str = Annotated[str, EncodedStr(encoder=Base64Encoder)]
```

표준(URL에 안전하지 않은) base64 인코더를 사용하여 인코딩하고 디코딩하는 문자열 타입입니다.

!!! note "Note"
    내부적으로 `Base64Str`은 표준 라이브러리의 [`base64.b64encode()`](../../python/library/base64.md#base64.b64encode)와 [`base64.b64decode()`](../../python/library/base64.md#base64.b64decode) 함수를 사용합니다.

    따라서 `Base64Str` 타입으로 URL에 안전한 base64 데이터를 디코딩하려고 하면 실패하거나 잘못된 디코딩 결과가 나올 수 있습니다.

!!! version "버전 v2.10에서 변경"
    이제 `Base64Str`은 [`base64.encodebytes()`](../../python/library/base64.md#base64.encodebytes)와 [`base64.decodebytes()`](../../python/library/base64.md#base64.decodebytes) 대신 [`base64.b64encode()`](../../python/library/base64.md#base64.b64encode)와 [`base64.b64decode()`](../../python/library/base64.md#base64.b64decode)를 사용합니다.

    이러한 메서드는 레거시 구현으로 간주됩니다. 레거시 인코더/디코더로 이전 동작을 재현하는 방법에 대한 자세한 내용은 [`Base64Bytes`](#pydantic.types.Base64Bytes) 타입에 관한 문서를 참고하세요.

```python
from pydantic import Base64Str, BaseModel, ValidationError

class Model(BaseModel):
    base64_str: Base64Str

# Initialize the model with base64 data
m = Model(base64_str='VGhlc2UgYXJlbid0IHRoZSBkcm9pZHMgeW91J3JlIGxvb2tpbmcgZm9y')

# Access decoded value
print(m.base64_str)
#> These aren't the droids you're looking for

# Serialize into the base64 form
print(m.model_dump())
#> {'base64_str': 'VGhlc2UgYXJlbid0IHRoZSBkcm9pZHMgeW91J3JlIGxvb2tpbmcgZm9y'}

# Validate base64 data
try:
    print(Model(base64_str='undecodable').base64_str)
except ValidationError as e:
    print(e)
    '''
    1 validation error for Model
    base64_str
      Base64 decoding error: 'Incorrect padding' [type=base64_decode, input_value='undecodable', input_type=str]
    '''
```

### `Base64UrlBytes` {#pydantic.types.Base64UrlBytes}

`module-attribute`

```python
Base64UrlBytes = Annotated[bytes, EncodedBytes(encoder=Base64UrlEncoder)]
```

URL에 안전한 base64 인코더를 사용하여 인코딩하고 디코딩하는 bytes 타입입니다.

!!! note "Note"
    내부적으로 `Base64UrlBytes`는 표준 라이브러리의 [`base64.urlsafe_b64encode()`](../../python/library/base64.md#base64.urlsafe_b64encode)와 [`base64.urlsafe_b64decode()`](../../python/library/base64.md#base64.urlsafe_b64decode) 함수를 사용합니다.

```python
from pydantic import Base64UrlBytes, BaseModel

class Model(BaseModel):
    base64url_bytes: Base64UrlBytes

# Initialize the model with base64 data
m = Model(base64url_bytes=b'SHc_dHc-TXc==')
print(m)
#> base64url_bytes=b'Hw?tw>Mw'
```

### `Base64UrlStr` {#pydantic.types.Base64UrlStr}

`module-attribute`

```python
Base64UrlStr = Annotated[str, EncodedStr(encoder=Base64UrlEncoder)]
```

URL에 안전한 base64 인코더를 사용하여 인코딩하고 디코딩하는 str 타입입니다.

!!! note "Note"
    내부적으로 `Base64UrlStr`은 표준 라이브러리의 [`base64.urlsafe_b64encode()`](../../python/library/base64.md#base64.urlsafe_b64encode)와 [`base64.urlsafe_b64decode()`](../../python/library/base64.md#base64.urlsafe_b64decode) 함수를 사용합니다.

```python
from pydantic import Base64UrlStr, BaseModel

class Model(BaseModel):
    base64url_str: Base64UrlStr

# Initialize the model with base64 data
m = Model(base64url_str='SHc_dHc-TXc==')
print(m)
#> base64url_str='Hw?tw>Mw'
```

### `JsonValue` {#pydantic.types.JsonValue}

`module-attribute`

```python
JsonValue: TypeAlias = 'list[JsonValue] | dict[str, JsonValue] | str | bool | int | float | None'
```

`JsonValue`는 JSON으로 직렬화할 수 있는 값을 나타내는 데 사용됩니다.

다음 중 하나일 수 있습니다.

* `list['JsonValue']`
* `dict[str, 'JsonValue']`
* `str`
* `bool`
* `int`
* `float`
* `None`

다음 예제는 `JsonValue`를 사용하여 JSON 데이터를 검증하는 방법과, 입력 데이터를 JSON으로 직렬화할 수 없을 때 어떤 오류가 발생하는지 보여줍니다.

```python
import json

from pydantic import BaseModel, JsonValue, ValidationError

class Model(BaseModel):
    j: JsonValue

valid_json_data = {'j': {'a': {'b': {'c': 1, 'd': [2, None]}}}}
invalid_json_data = {'j': {'a': {'b': ...}}}

print(repr(Model.model_validate(valid_json_data)))
#> Model(j={'a': {'b': {'c': 1, 'd': [2, None]}}})
print(repr(Model.model_validate_json(json.dumps(valid_json_data))))
#> Model(j={'a': {'b': {'c': 1, 'd': [2, None]}}})

try:
    Model.model_validate(invalid_json_data)
except ValidationError as e:
    print(e)
    '''
    1 validation error for Model
    j.dict.a.dict.b
      input was not a valid JSON value [type=invalid-json-value, input_value=Ellipsis, input_type=ellipsis]
    '''
```

### `OnErrorOmit` {#pydantic.types.OnErrorOmit}

`module-attribute`

```python
OnErrorOmit = Annotated[T, _OnErrorOmit]
```

검증에 실패하는 대신 컬렉션의 유효하지 않은 항목을 버립니다.

!!! version "버전 v2.6에서 추가"

기본적으로 컬렉션(리스트, 딕셔너리, [`TypedDict`](../../python/library/typing.md#typing.TypedDict) 등)의 항목이 검증에 실패하면 [`ValidationError`](pydantic_core.md#pydantic_core.ValidationError)가 발생하고 컬렉션 전체가 버려집니다. 이 어노테이션은 이 동작을 변경합니다. 검증에 실패한 항목은 결과에서 조용히 생략되고 유효한 항목은 유지됩니다.

다음에 적용할 수 있습니다.

* 이터러블의 항목 타입(예: `list[OnErrorOmit[int]]`, `tuple[OnErrorOmit[int], ...]`).
* 매핑의 키 및/또는 값 타입(예: `dict[OnErrorOmit[int], str]`). 항목의 키나 값 중 하나라도
  검증에 실패하면 항목 전체가 생략됩니다.
* [*필수가 아닌*](../../python/library/typing.md#typing.NotRequired) [`TypedDict`](../../python/library/typing.md#typing.TypedDict) 키의 값 타입.
  필수 키에 사용하면 사실상 키가 선택 사항이 되므로 허용되지 않습니다.

```python
from typing_extensions import NotRequired, TypedDict

from pydantic import BaseModel, OnErrorOmit

OmittableInt = OnErrorOmit[int]

class Settings(TypedDict):
    timeout: NotRequired[OmittableInt]

class Model(BaseModel):
    ids: list[OmittableInt]
    scores: dict[str, OnErrorOmit[float]]
    settings: Settings

model = Model(
    ids=[1, 2, 'a', 3],
    scores={'a': 1.5, 'b': 'invalid'},
    settings={'timeout': 'invalid'},
)
print(model)
#> ids=[1, 2, 3] scores={'a': 1.5} settings={}
```

!!! note
    생략된 항목은 조용히 버려집니다. 오류가 보고되지 않으며 어떤 항목이 유효하지 않았는지 알 방법이 없습니다. 이를 추적해야 한다면 대신 [wrap 검증기](../concepts/validators.md#field-wrap-validator)를 사용하세요.

!!! warning
    `OnErrorOmit`은 어노테이션된 타입이 컬렉션의 일부일 때만 의미가 있습니다. 최상위 타입(예: `TypeAdapter(OnErrorOmit[int])`)이나 모델 필드에 사용하는 것은 지원되지 않습니다.

### `Strict` {#pydantic.types.Strict}

`dataclass`

기반 클래스: `_fields.PydanticMetadata`, `BaseMetadata`

!!! abstract "사용법 문서"
    [`Annotated` `Strict`를 사용한 엄격 모드](../concepts/strict_mode.md#strict-mode-with-annotated-strict)

필드를 엄격 모드에서 검증해야 함을 나타내는 필드 메타데이터 클래스입니다. 아래와 같이 [`Annotated`](https://docs.python.org/3/library/typing.html#typing.Annotated)를 통해 이 클래스를 어노테이션으로 사용하세요.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `strict` | `bool` | 필드를 엄격 모드에서 검증할지 여부입니다. |

!!! example "Example"
    ```python
    from typing import Annotated

    from pydantic.types import Strict

    StrictBool = Annotated[bool, Strict()]
    ```

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L122-L146)

### `AllowInfNan` {#pydantic.types.AllowInfNan}

`dataclass`

기반 클래스: `_fields.PydanticMetadata`

필드가 `-inf`, `inf`, `nan`을 허용해야 함을 나타내는 필드 메타데이터 클래스입니다.

아래와 같이 [`Annotated`](https://docs.python.org/3/library/typing.html#typing.Annotated)를 통해 이 클래스를 어노테이션으로 사용하세요.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `allow_inf_nan` | `bool` | `-inf`, `inf`, `nan`을 허용할지 여부입니다. 기본값은 `True`입니다. |

!!! example "Example"
    ```python
    from typing import Annotated

    from pydantic.types import AllowInfNan

    LaxFloat = Annotated[float, AllowInfNan()]
    ```

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L392-L414)

### `StringConstraints` {#pydantic.types.StringConstraints}

`dataclass`

기반 클래스: `annotated_types.GroupedMetadata`

!!! abstract "사용법 문서"
    [문자열 타입](standard_library_types.md#strings)

`str` 타입에 제약 조건을 적용하는 필드 메타데이터 클래스입니다. 아래와 같이 [`Annotated`](https://docs.python.org/3/library/typing.html#typing.Annotated)를 통해 이 클래스를 어노테이션으로 사용하세요.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `strip_whitespace` | `bool \| None` | 앞뒤 공백을 제거할지 여부입니다. |
| `to_upper` | `bool \| None` | 문자열을 대문자로 변환할지 여부입니다. |
| `to_lower` | `bool \| None` | 문자열을 소문자로 변환할지 여부입니다. |
| `strict` | `bool \| None` | 문자열을 엄격 모드에서 검증할지 여부입니다. |
| `min_length` | `int \| None` | 문자열의 최소 길이입니다. |
| `max_length` | `int \| None` | 문자열의 최대 길이입니다. |
| `pattern` | `str \| Pattern[str] \| None` | 문자열이 일치해야 하는 정규식 패턴입니다. |
| `ascii_only` | `bool \| None` | 문자열이 ASCII 문자만 포함해야 하는지 여부입니다. |

!!! example "Example"
    ```python
    from typing import Annotated

    from pydantic.types import StringConstraints

    ConstrainedStr = Annotated[str, StringConstraints(min_length=1, max_length=10)]
    ```

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L699-L756)

### `ImportString` {#pydantic.types.ImportString}

문자열로부터 Python 객체를 임포트하는 데 사용할 수 있는 타입입니다.

`ImportString`은 문자열을 받아 해당 점 표기 경로에서 임포트할 수 있는 Python 객체를 로드합니다. 모듈의 어트리뷰트는 `:` 또는 `.`으로 모듈과 구분할 수 있습니다. 예를 들어 `'math:cos'`를 제공하면 결과 필드 값은 함수 `cos`가 됩니다. `.`을 사용했는데 같은 경로에 어트리뷰트와 하위 모듈이 모두 있으면 모듈이 우선합니다.

모델을 인스턴스화할 때 포인터가 평가되고 임포트됩니다. 이 동작에는 약간의 미묘한 차이가 있으며, 아래 예제에서 보여줍니다.

```python
import math

from pydantic import BaseModel, Field, ImportString, ValidationError

class ImportThings(BaseModel):
    obj: ImportString

# A string value will cause an automatic import
my_cos = ImportThings(obj='math.cos')

# You can use the imported function as you would expect
cos_of_0 = my_cos.obj(0)
assert cos_of_0 == 1

# A string whose value cannot be imported will raise an error
try:
    ImportThings(obj='foo.bar')
except ValidationError as e:
    print(e)
    '''
    1 validation error for ImportThings
    obj
      Invalid python path: No module named 'foo' [type=import_error, input_value='foo.bar', input_type=str]
    '''

# Actual python objects can be assigned as well
my_cos = ImportThings(obj=math.cos)
my_cos_2 = ImportThings(obj='math.cos')
my_cos_3 = ImportThings(obj='math:cos')
assert my_cos == my_cos_2 == my_cos_3

# You can set default field value either as Python object:
class ImportThingsDefaultPyObj(BaseModel):
    obj: ImportString = math.cos

# or as a string value (but only if used with `validate_default=True`)
class ImportThingsDefaultString(BaseModel):
    obj: ImportString = Field(default='math.cos', validate_default=True)

my_cos_default1 = ImportThingsDefaultPyObj()
my_cos_default2 = ImportThingsDefaultString()
assert my_cos_default1.obj == my_cos_default2.obj == math.cos

# note: this will not work!
class ImportThingsMissingValidateDefault(BaseModel):
    obj: ImportString = 'math.cos'

my_cos_default3 = ImportThingsMissingValidateDefault()
assert my_cos_default3.obj == 'math.cos'  # just string, not evaluated
```

`ImportString` 타입을 JSON으로 직렬화하는 것도 가능합니다.

```python
from pydantic import BaseModel, ImportString

class ImportThings(BaseModel):
    obj: ImportString

# Create an instance
m = ImportThings(obj='math.cos')
print(m)
#> obj=<built-in function cos>
print(m.model_dump_json())
#> {"obj":"math.cos"}
```

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L926-L1047)

### `UuidVersion` {#pydantic.types.UuidVersion}

`dataclass`

[UUID](https://docs.python.org/3/library/uuid.html) 버전을 나타내는 필드 메타데이터 클래스입니다.

아래와 같이 [`Annotated`](https://docs.python.org/3/library/typing.html#typing.Annotated)를 통해 이 클래스를 어노테이션으로 사용하세요.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `uuid_version` | `Literal[1, 3, 4, 5, 6, 7, 8]` | UUID의 버전입니다. 1, 3, 4, 5, 6, 7, 8 중 하나여야 합니다. |

!!! example "Example"
    ```python
    from typing import Annotated
    from uuid import UUID

    from pydantic.types import UuidVersion

    UUID1 = Annotated[UUID, UuidVersion(1)]
    ```

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L1150-L1187)

### `Json` {#pydantic.types.Json}

파싱하기 전에 JSON을 로드하는 특수 타입 래퍼입니다.

`Json` 데이터 타입을 사용하면 Pydantic이 먼저 원시 JSON 문자열을 로드한 다음, 로드된 데이터를 매개변수화된 타입으로 검증하게 할 수 있습니다.

```python
from typing import Any

from pydantic import BaseModel, Json, ValidationError

class AnyJsonModel(BaseModel):
    json_obj: Json[Any]

class ConstrainedJsonModel(BaseModel):
    json_obj: Json[list[int]]

print(AnyJsonModel(json_obj='{"b": 1}'))
#> json_obj={'b': 1}
print(ConstrainedJsonModel(json_obj='[1, 2, 3]'))
#> json_obj=[1, 2, 3]

try:
    ConstrainedJsonModel(json_obj=12)
except ValidationError as e:
    print(e)
    '''
    1 validation error for ConstrainedJsonModel
    json_obj
      JSON input should be string, bytes or bytearray [type=json_type, input_value=12, input_type=int]
    '''

try:
    ConstrainedJsonModel(json_obj='[a, b]')
except ValidationError as e:
    print(e)
    '''
    1 validation error for ConstrainedJsonModel
    json_obj
      Invalid JSON: expected value at line 1 column 2 [type=json_invalid, input_value='[a, b]', input_type=str]
    '''

try:
    ConstrainedJsonModel(json_obj='["a", "b"]')
except ValidationError as e:
    print(e)
    '''
    2 validation errors for ConstrainedJsonModel
    json_obj.0
      Input should be a valid integer, unable to parse string as an integer [type=int_parsing, input_value='a', input_type=str]
    json_obj.1
      Input should be a valid integer, unable to parse string as an integer [type=int_parsing, input_value='b', input_type=str]
    '''
```

`model_dump` 또는 `model_dump_json`으로 모델을 덤프하면 덤프된 값은 원래 JSON 문자열이 아니라 검증 결과가 됩니다. 하지만 `round_trip=True` 인수를 사용하면 원래 JSON 문자열을 다시 얻을 수 있습니다.

```python
from pydantic import BaseModel, Json

class ConstrainedJsonModel(BaseModel):
    json_obj: Json[list[int]]

print(ConstrainedJsonModel(json_obj='[1, 2, 3]').model_dump_json())
#> {"json_obj":[1,2,3]}
print(
    ConstrainedJsonModel(json_obj='[1, 2, 3]').model_dump_json(round_trip=True)
)
#> {"json_obj":"[1,2,3]"}
```

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L1449-L1540)

### `Secret` {#pydantic.types.Secret}

기반 클래스: `_SecretBase[SecretType]`

로깅이나 트레이스백에 표시되지 않아야 하는 민감한 정보를 담은 필드를 정의하는 데 사용하는 제네릭 기반 클래스입니다.

`Secret`을 타입으로 직접 매개변수화하거나, 매개변수화된 타입의 `Secret`을 상속하여 서브클래스를 만들 수 있습니다. 서브클래스를 만드는 방식의 장점은 [`repr()`](../../python/builtins/functions.md#repr)과 [`str()`](../../python/builtins/stdtypes.md#str) 메서드에 사용될 사용자 정의 `_display()` 메서드를 정의할 수 있다는 것입니다. 아래 예제는 `Secret`을 사용하여 새 비밀 타입을 만드는 두 가지 방법을 모두 보여줍니다.

1. `Secret`을 타입으로 직접 매개변수화하기:

```python
from pydantic import BaseModel, Secret

SecretBool = Secret[bool]

class Model(BaseModel):
    secret_bool: SecretBool

m = Model(secret_bool=True)
print(m.model_dump())
#> {'secret_bool': Secret('**********')}

print(m.model_dump_json())
#> {"secret_bool":"**********"}

print(m.secret_bool.get_secret_value())
#> True
```

2. 매개변수화된 `Secret`의 서브클래스 만들기:

```python
from datetime import date

from pydantic import BaseModel, Secret

class SecretDate(Secret[date]):
    def _display(self) -> str:
        return '****/**/**'

class Model(BaseModel):
    secret_date: SecretDate

m = Model(secret_date=date(2022, 1, 1))
print(m.model_dump())
#> {'secret_date': SecretDate('****/**/**')}

print(m.model_dump_json())
#> {"secret_date":"****/**/**"}

print(m.secret_date.get_secret_value())
#> 2022-01-01
```

`_display()` 메서드가 반환하는 값은 [`repr()`](../../python/builtins/functions.md#repr)과 [`str()`](../../python/builtins/stdtypes.md#str)에 사용됩니다.

어노테이션을 통해 내부 타입에 제약 조건을 강제할 수 있습니다. 예를 들면 다음과 같습니다.

```python
from typing import Annotated

from pydantic import BaseModel, Field, Secret, ValidationError

SecretPosInt = Secret[Annotated[int, Field(gt=0, strict=True)]]

class Model(BaseModel):
    sensitive_int: SecretPosInt

m = Model(sensitive_int=42)
print(m.model_dump())
#> {'sensitive_int': Secret('**********')}

try:
    m = Model(sensitive_int=-42)  # (1)!
except ValidationError as exc_info:
    print(exc_info.errors(include_url=False, include_input=False))
    '''
    [
        {
            'type': 'greater_than',
            'loc': ('sensitive_int',),
            'msg': 'Input should be greater than 0',
            'ctx': {'gt': 0},
        }
    ]
    '''

try:
    m = Model(sensitive_int='42')  # (2)!
except ValidationError as exc_info:
    print(exc_info.errors(include_url=False, include_input=False))
    '''
    [
        {
            'type': 'int_type',
            'loc': ('sensitive_int',),
            'msg': 'Input should be a valid integer',
        }
    ]
    '''
```

1. 입력 값이 0보다 크지 않으므로 검증 오류가 발생합니다.
2. 입력 값이 정수가 아니며, `SecretPosInt` 타입에 엄격 모드가 활성화되어 있으므로 검증 오류가 발생합니다.

두 `Secret` 타입은 비밀 값이 같으면 같다고 비교됩니다. [`SecretStr`](#pydantic.types.SecretStr)과 [`SecretBytes`](#pydantic.types.SecretBytes) 구현에서는 ([`secrets.compare_digest()`](../../python/library/secrets.md#secrets.compare_digest)를 사용하여) 상수 시간 비교가 이루어집니다. 직접 만든 `Secret` 서브클래스에서 상수 시간 비교가 필요하면 [`__eq__()`](../../python/reference/datamodel.md#object.__eq__)를 재정의하면 됩니다.

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L1584-L1746)

### `SecretStr` {#pydantic.types.SecretStr}

기반 클래스: `_SecretField[str]`

로깅이나 트레이스백에 표시되지 않아야 하는 민감한 정보를 저장하는 데 사용하는 문자열입니다.

비밀 값이 비어 있지 않으면 [`repr()`](../../python/builtins/functions.md#repr)과 [`str()`](../../python/builtins/stdtypes.md#str) 호출에서 실제 값 대신 `'**********'`로 표시됩니다. 값이 비어 *있으면* `''`로 표시됩니다.

두 `SecretStr` 타입은 비밀 값이 같으면 같다고 비교됩니다. ([`secrets.compare_digest()`](../../python/library/secrets.md#secrets.compare_digest)를 사용하여) 상수 시간 비교가 이루어집니다.

```python
from pydantic import BaseModel, SecretStr

class User(BaseModel):
    username: str
    password: SecretStr

user = User(username='scolvin', password='password1')

print(user)
#> username='scolvin' password=SecretStr('**********')
print(user.password.get_secret_value())
#> password1
print((SecretStr('password'), SecretStr('')))
#> (SecretStr('**********'), SecretStr(''))
```

위에서 보듯이 기본적으로 [`SecretStr`](#pydantic.types.SecretStr) (그리고 [`SecretBytes`](#pydantic.types.SecretBytes))은 JSON으로 직렬화할 때 `**********`로 직렬화됩니다.

JSON으로 직렬화할 때 [필드 직렬화기](../concepts/serialization.md#field-serializers)를 사용하여 비밀 값을 일반 텍스트로 덤프할 수 있습니다.

```python
from pydantic import BaseModel, SecretBytes, SecretStr, field_serializer

class Model(BaseModel):
    password: SecretStr
    password_bytes: SecretBytes

    @field_serializer('password', 'password_bytes', when_used='json')
    def dump_secret(self, v):
        return v.get_secret_value()

model = Model(password='IAmSensitive', password_bytes=b'IAmSensitiveBytes')
print(model)
#> password=SecretStr('**********') password_bytes=SecretBytes(b'**********')
print(model.password)
#> **********
print(model.model_dump())
'''
{
    'password': SecretStr('**********'),
    'password_bytes': SecretBytes(b'**********'),
}
'''
print(model.model_dump_json())
#> {"password":"IAmSensitive","password_bytes":"IAmSensitiveBytes"}
```

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L1819-L1899)

### `SecretBytes` {#pydantic.types.SecretBytes}

기반 클래스: `_SecretField[bytes]`

로깅이나 트레이스백에 표시되지 않아야 하는 민감한 정보를 저장하는 데 사용하는 bytes입니다.

비밀 값이 비어 있지 않으면 [`repr()`](../../python/builtins/functions.md#repr)과 [`str()`](../../python/builtins/stdtypes.md#str) 호출에서 실제 값 대신 `b'**********'`로 표시됩니다. 값이 비어 *있으면* `b''`로 표시됩니다.

두 `SecretBytes` 타입은 비밀 값이 같으면 같다고 비교됩니다. ([`secrets.compare_digest()`](../../python/library/secrets.md#secrets.compare_digest)를 사용하여) 상수 시간 비교가 이루어집니다.

```python
from pydantic import BaseModel, SecretBytes

class User(BaseModel):
    username: str
    password: SecretBytes

user = User(username='scolvin', password=b'password1')
#> username='scolvin' password=SecretBytes(b'**********')
print(user.password.get_secret_value())
#> b'password1'
print((SecretBytes(b'password'), SecretBytes(b'')))
#> (SecretBytes(b'**********'), SecretBytes(b''))
```

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L1902-L1943)

### `PaymentCardNumber` {#pydantic.types.PaymentCardNumber}

기반 클래스: `str`

다음을 기반으로 합니다: https://en.wikipedia.org/wiki/Payment_card_number.

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L1959-L2064)

#### `masked` {#pydantic.types.PaymentCardNumber.masked}

`property`

```python
masked: str
```

카드 번호의 마지막 4자리를 제외한 모든 자리를 가립니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `str` | 가려진 카드 번호 문자열입니다. |

#### `validate` {#pydantic.types.PaymentCardNumber.validate}

`classmethod`

```python
validate(
    input_value: str,
    /,
    _: core_schema.ValidationInfo,
) -> PaymentCardNumber
```

카드 번호를 검증하고 `PaymentCardNumber` 인스턴스를 반환합니다.

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L1992-L1995)

#### `validate_digits` {#pydantic.types.PaymentCardNumber.validate_digits}

`classmethod`

```python
validate_digits(card_number: str) -> None
```

카드 번호가 모두 숫자인지 검증합니다.

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L2007-L2011)

#### `validate_luhn_check_digit` {#pydantic.types.PaymentCardNumber.validate_luhn_check_digit}

`classmethod`

```python
validate_luhn_check_digit(card_number: str) -> str
```

다음을 기반으로 합니다: https://en.wikipedia.org/wiki/Luhn_algorithm.

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L2013-L2029)

#### `validate_brand` {#pydantic.types.PaymentCardNumber.validate_brand}

`staticmethod`

```python
validate_brand(card_number: str) -> PaymentCardBrand
```

주요 브랜드의 BIN을 기반으로 길이를 검증합니다: https://en.wikipedia.org/wiki/Payment_card_number#Issuer_identification_number_(IIN).

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L2031-L2064)

### `ByteSize` {#pydantic.types.ByteSize}

기반 클래스: `int`

단위가 있는 바이트 수를 나타내는 문자열(예: `'1KB'` 또는 `'11.5MiB'`)을 정수로 변환합니다.

`ByteSize` 데이터 타입을 사용하면 바이트 수의 문자열 표현을 (대소문자 구분 없이) 정수로 변환할 수 있고, 바이트 수를 나타내는 사람이 읽기 쉬운 문자열을 출력할 수도 있습니다.

[IEC 80000-13 표준](https://en.wikipedia.org/wiki/ISO/IEC_80000)에 따라 `'1KB'`는 1000바이트, `'1KiB'`는 1024바이트로 해석합니다. 일반적으로 가운데에 `'i'`를 포함하면 단위가 10의 거듭제곱이 아니라 2의 거듭제곱으로 해석됩니다(예를 들어 `'1 MB'`는 `1_000_000`바이트로 처리되고 `'1 MiB'`는 `1_048_576`바이트로 처리됩니다).

!!! info
    `1b`는 "1비트"가 아니라 "1바이트"로 파싱된다는 점에 유의하세요.

```python
from pydantic import BaseModel, ByteSize

class MyModel(BaseModel):
    size: ByteSize

print(MyModel(size=52000).size)
#> 52000
print(MyModel(size='3000 KiB').size)
#> 3072000

m = MyModel(size='50 PB')
print(m.size.human_readable())
#> 44.4PiB
print(m.size.human_readable(decimal=True))
#> 50.0PB
print(m.size.human_readable(separator=' '))
#> 44.4 PiB

print(m.size.to('TiB'))
#> 45474.73508864641
```

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L2070-L2230)

#### `human_readable` {#pydantic.types.ByteSize.human_readable}

```python
human_readable(decimal: bool = False, separator: str = '') -> str
```

바이트 크기를 사람이 읽기 쉬운 문자열로 변환합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `decimal` | `bool` | True이면 십진 단위를 사용합니다(예: KB당 1000바이트). False이면 이진 단위를 사용합니다(예: KiB당 1024바이트). | `False` |
| `separator` | `str` | 값과 단위를 구분하는 데 사용하는 문자열입니다. 기본값은 빈 문자열('')입니다. | `''` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `str` | 바이트 크기를 사람이 읽기 쉽게 표현한 문자열입니다. |

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L2182-L2211)

#### `to` {#pydantic.types.ByteSize.to}

```python
to(unit: str) -> float
```

바이트 크기를 다른 단위로 변환합니다. 바이트 단위와 비트 단위를 모두 포함합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `unit` | `str` | 변환할 단위입니다. B, KB, MB, GB, TB, PB, EB, KiB, MiB, GiB, TiB, PiB, EiB(바이트 단위)와 bit, kbit, mbit, gbit, tbit, pbit, ebit, kibit, mibit, gibit, tibit, pibit, eibit(비트 단위) 중 하나여야 합니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `float` | 새 단위로 나타낸 바이트 크기입니다. |

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L2213-L2230)

### `PastDate` {#pydantic.types.PastDate}

과거의 날짜입니다.

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L2246-L2263)

### `FutureDate` {#pydantic.types.FutureDate}

미래의 날짜입니다.

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L2265-L2282)

### `AwareDatetime` {#pydantic.types.AwareDatetime}

시간대 정보가 필요한 datetime입니다.

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L2322-L2339)

### `NaiveDatetime` {#pydantic.types.NaiveDatetime}

시간대 정보가 필요하지 않은 datetime입니다.

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L2341-L2358)

### `PastDatetime` {#pydantic.types.PastDatetime}

과거여야 하는 datetime입니다.

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L2360-L2377)

### `FutureDatetime` {#pydantic.types.FutureDatetime}

미래여야 하는 datetime입니다.

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L2379-L2396)

### `EncoderProtocol` {#pydantic.types.EncoderProtocol}

기반 클래스: `Protocol`

데이터를 bytes로 인코딩하고 bytes에서 디코딩하기 위한 프로토콜입니다.

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L2402-L2436)

#### `decode` {#pydantic.types.EncoderProtocol.decode}

`classmethod`

```python
decode(data: bytes) -> bytes
```

인코더를 사용하여 데이터를 디코딩합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `data` | `bytes` | 디코딩할 데이터입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `bytes` | 디코딩된 데이터입니다. |

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L2405-L2415)

#### `encode` {#pydantic.types.EncoderProtocol.encode}

`classmethod`

```python
encode(value: bytes) -> bytes
```

인코더를 사용하여 데이터를 인코딩합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `value` | `bytes` | 인코딩할 데이터입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `bytes` | 인코딩된 데이터입니다. |

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L2417-L2427)

#### `get_json_format` {#pydantic.types.EncoderProtocol.get_json_format}

`classmethod`

```python
get_json_format() -> str
```

인코딩된 데이터의 JSON 형식을 가져옵니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `str` | 인코딩된 데이터의 JSON 형식입니다. |

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L2429-L2436)

### `Base64Encoder` {#pydantic.types.Base64Encoder}

기반 클래스: `EncoderProtocol`

표준(URL에 안전하지 않은) Base64 인코더입니다.

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L2439-L2476)

#### `decode` {#pydantic.types.Base64Encoder.decode}

`classmethod`

```python
decode(data: bytes) -> bytes
```

base64로 인코딩된 바이트를 원래 바이트 데이터로 디코딩합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `data` | `bytes` | 디코딩할 데이터입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `bytes` | 디코딩된 데이터입니다. |

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L2442-L2455)

#### `encode` {#pydantic.types.Base64Encoder.encode}

`classmethod`

```python
encode(value: bytes) -> bytes
```

데이터를 바이트에서 base64로 인코딩된 바이트로 인코딩합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `value` | `bytes` | 인코딩할 데이터입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `bytes` | 인코딩된 데이터입니다. |

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L2457-L2467)

#### `get_json_format` {#pydantic.types.Base64Encoder.get_json_format}

`classmethod`

```python
get_json_format() -> Literal['base64']
```

인코딩된 데이터의 JSON 형식을 가져옵니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `Literal['base64']` | 인코딩된 데이터의 JSON 형식입니다. |

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L2469-L2476)

### `Base64UrlEncoder` {#pydantic.types.Base64UrlEncoder}

기반 클래스: `EncoderProtocol`

URL에 안전한 Base64 인코더입니다.

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L2482-L2527)

#### `decode` {#pydantic.types.Base64UrlEncoder.decode}

`classmethod`

```python
decode(data: bytes) -> bytes
```

base64로 인코딩된 바이트를 원래 바이트 데이터로 디코딩합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `data` | `bytes` | 디코딩할 데이터입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `bytes` | 디코딩된 데이터입니다. |

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L2485-L2506)

#### `encode` {#pydantic.types.Base64UrlEncoder.encode}

`classmethod`

```python
encode(value: bytes) -> bytes
```

데이터를 바이트에서 base64로 인코딩된 바이트로 인코딩합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `value` | `bytes` | 인코딩할 데이터입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `bytes` | 인코딩된 데이터입니다. |

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L2508-L2518)

#### `get_json_format` {#pydantic.types.Base64UrlEncoder.get_json_format}

`classmethod`

```python
get_json_format() -> Literal['base64url']
```

인코딩된 데이터의 JSON 형식을 가져옵니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `Literal['base64url']` | 인코딩된 데이터의 JSON 형식입니다. |

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L2520-L2527)

### `EncodedBytes` {#pydantic.types.EncodedBytes}

`dataclass`

지정된 인코더를 사용하여 인코딩하고 디코딩하는 bytes 타입입니다.

`EncodedBytes`가 동작하려면 `EncoderProtocol`을 구현하는 인코더가 필요합니다.

```python
from typing import Annotated

from pydantic import BaseModel, EncodedBytes, EncoderProtocol, ValidationError

class MyEncoder(EncoderProtocol):
    @classmethod
    def decode(cls, data: bytes) -> bytes:
        if data == b'**undecodable**':
            raise ValueError('Cannot decode data')
        return data[13:]

    @classmethod
    def encode(cls, value: bytes) -> bytes:
        return b'**encoded**: ' + value

    @classmethod
    def get_json_format(cls) -> str:
        return 'my-encoder'

MyEncodedBytes = Annotated[bytes, EncodedBytes(encoder=MyEncoder)]

class Model(BaseModel):
    my_encoded_bytes: MyEncodedBytes

# Initialize the model with encoded data
m = Model(my_encoded_bytes=b'**encoded**: some bytes')

# Access decoded value
print(m.my_encoded_bytes)
#> b'some bytes'

# Serialize into the encoded form
print(m.model_dump())
#> {'my_encoded_bytes': b'**encoded**: some bytes'}

# Validate encoded data
try:
    Model(my_encoded_bytes=b'**undecodable**')
except ValidationError as e:
    print(e)
    '''
    1 validation error for Model
    my_encoded_bytes
      Value error, Cannot decode data [type=value_error, input_value=b'**undecodable**', input_type=bytes]
    '''
```

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L2530-L2626)

#### `decode` {#pydantic.types.EncodedBytes.decode}

```python
decode(data: bytes, _: core_schema.ValidationInfo) -> bytes
```

지정된 인코더를 사용하여 데이터를 디코딩합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `data` | `bytes` | 디코딩할 데이터입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `bytes` | 디코딩된 데이터입니다. |

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L2603-L2612)

#### `encode` {#pydantic.types.EncodedBytes.encode}

```python
encode(value: bytes) -> bytes
```

지정된 인코더를 사용하여 데이터를 인코딩합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `value` | `bytes` | 인코딩할 데이터입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `bytes` | 인코딩된 데이터입니다. |

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L2614-L2623)

### `EncodedStr` {#pydantic.types.EncodedStr}

`dataclass`

지정된 인코더를 사용하여 인코딩하고 디코딩하는 str 타입입니다.

`EncodedStr`이 동작하려면 `EncoderProtocol`을 구현하는 인코더가 필요합니다.

```python
from typing import Annotated

from pydantic import BaseModel, EncodedStr, EncoderProtocol, ValidationError

class MyEncoder(EncoderProtocol):
    @classmethod
    def decode(cls, data: bytes) -> bytes:
        if data == b'**undecodable**':
            raise ValueError('Cannot decode data')
        return data[13:]

    @classmethod
    def encode(cls, value: bytes) -> bytes:
        return b'**encoded**: ' + value

    @classmethod
    def get_json_format(cls) -> str:
        return 'my-encoder'

MyEncodedStr = Annotated[str, EncodedStr(encoder=MyEncoder)]

class Model(BaseModel):
    my_encoded_str: MyEncodedStr

# Initialize the model with encoded data
m = Model(my_encoded_str='**encoded**: some str')

# Access decoded value
print(m.my_encoded_str)
#> some str

# Serialize into the encoded form
print(m.model_dump())
#> {'my_encoded_str': '**encoded**: some str'}

# Validate encoded data
try:
    Model(my_encoded_str='**undecodable**')
except ValidationError as e:
    print(e)
    '''
    1 validation error for Model
    my_encoded_str
      Value error, Cannot decode data [type=value_error, input_value='**undecodable**', input_type=str]
    '''
```

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L2629-L2725)

#### `decode_str` {#pydantic.types.EncodedStr.decode_str}

```python
decode_str(data: str, _: core_schema.ValidationInfo) -> str
```

지정된 인코더를 사용하여 데이터를 디코딩합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `data` | `str` | 디코딩할 데이터입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `str` | 디코딩된 데이터입니다. |

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L2702-L2711)

#### `encode_str` {#pydantic.types.EncodedStr.encode_str}

```python
encode_str(value: str) -> str
```

지정된 인코더를 사용하여 데이터를 인코딩합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `value` | `str` | 인코딩할 데이터입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `str` | 인코딩된 데이터입니다. |

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L2713-L2722)

### `GetPydanticSchema` {#pydantic.types.GetPydanticSchema}

`dataclass`

!!! abstract "사용법 문서"
    [`GetPydanticSchema`를 사용하여 상용구 코드 줄이기](../concepts/types.md#using-getpydanticschema-to-reduce-boilerplate)

pydantic 사용자 정의 타입 훅을 제공하는 어노테이션을 만들기 위한 편의 클래스입니다.

이 클래스는 `__get_pydantic_core_schema__`와 `__get_pydantic_json_schema__` 사용자 정의 훅 메서드를 정의하는 별도의 "마커"를 만들 필요를 없애기 위한 것입니다.

예를 들어 타입 검사기는 필드를 `int`로 취급하지만 pydantic은 `Any`로 취급하게 하려면 다음과 같이 할 수 있습니다.
```python
from typing import Annotated, Any

from pydantic import BaseModel, GetPydanticSchema

HandleAsAny = GetPydanticSchema(lambda _s, h: h(Any))

class Model(BaseModel):
    x: Annotated[int, HandleAsAny]  # pydantic sees `x: Any`

print(repr(Model(x='abc').x))
#> 'abc'
```

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L2894-L2938)

### `Tag` {#pydantic.types.Tag}

`dataclass`

(콜러블) 판별 유니온의 각 경우에 사용할 예상 태그를 지정하는 방법을 제공합니다.

오류 메시지에서 유니온의 각 경우에 레이블을 붙이는 방법도 제공합니다.

콜러블 `Discriminator`를 사용할 때는 유니온의 각 경우에 `Tag`를 붙여 그 경우를 식별하는 데 사용할 태그를 지정하세요. 예를 들어 아래 예제에서 `Tag`는 `get_discriminator_value`가 `'apple'`을 반환하면 입력을 `ApplePie`로 검증하고, `'pumpkin'`을 반환하면 `PumpkinPie`로 검증하도록 지정하는 데 사용됩니다.

여기서 `Tag`의 주된 역할은 콜러블 `Discriminator` 함수의 반환값을 해당 유니온의 적절한 멤버에 매핑하는 것입니다.

```python {lint="skip"}
from typing import Annotated, Any, Literal

from pydantic import BaseModel, Discriminator, Tag

class Pie(BaseModel):
    time_to_cook: int
    num_ingredients: int

class ApplePie(Pie):
    fruit: Literal['apple'] = 'apple'

class PumpkinPie(Pie):
    filling: Literal['pumpkin'] = 'pumpkin'

def get_discriminator_value(v: Any) -> str:
    if isinstance(v, dict):
        return v.get('fruit', v.get('filling'))
    return getattr(v, 'fruit', getattr(v, 'filling', None))

class ThanksgivingDinner(BaseModel):
    dessert: Annotated[
        Annotated[ApplePie, Tag('apple')] | Annotated[PumpkinPie, Tag('pumpkin')],
        Discriminator(get_discriminator_value),
    ]

apple_variation = ThanksgivingDinner.model_validate(
    {'dessert': {'fruit': 'apple', 'time_to_cook': 60, 'num_ingredients': 8}}
)
print(repr(apple_variation))
'''
ThanksgivingDinner(dessert=ApplePie(time_to_cook=60, num_ingredients=8, fruit='apple'))
'''

pumpkin_variation = ThanksgivingDinner.model_validate(
    {
        'dessert': {
            'filling': 'pumpkin',
            'time_to_cook': 40,
            'num_ingredients': 6,
        }
    }
)
print(repr(pumpkin_variation))
'''
ThanksgivingDinner(dessert=PumpkinPie(time_to_cook=40, num_ingredients=6, filling='pumpkin'))
'''
```

!!! note
    콜러블 `Discriminator`와 연관된 `Tag`의 모든 경우에 `Tag`를 지정해야 합니다. 그렇게 하지 않으면 코드가 [`callable-discriminator-no-tag`](../errors/usage_errors.md#callable-discriminator-no-tag)인 `PydanticUserError`가 발생합니다.

`Tag`의 사용법에 대한 자세한 내용은 [판별 유니온][Discriminated Unions] 개념 문서를 참고하세요.

[Discriminated Unions]: ../concepts/unions.md#discriminated-unions

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L2941-L3020)

### `Discriminator` {#pydantic.types.Discriminator}

`dataclass`

!!! abstract "사용법 문서"
    [`Callable` `Discriminator`를 사용한 판별 유니온](../concepts/unions.md#discriminated-unions-with-callable-discriminator)

유니온 판별자의 값을 추출하는 방법으로 사용자 정의 콜러블을 사용할 수 있게 합니다.

이를 통해 `Field(discriminator=<field_name>)`에서 얻는 것과 같은 검증 동작을 얻으면서도, 모든 유니온 선택지에 공유되는 단일 필드가 없어도 됩니다. 또한 판별 유니온 스타일의 검증 오류로 모델과 기본 타입의 유니온을 처리할 수 있습니다. 마지막으로, 값이 유니온의 어느 멤버에 속하는지 식별하는 방법으로 사용자 정의 콜러블을 사용하면서도 판별 유니온의 성능 이점을 모두 누릴 수 있습니다.

다음 예제를 살펴보겠습니다. 이 예제는 일반 유니온으로 처리할 때보다 `Discriminator`를, 따라서 `TaggedUnion`을 사용할 때 성능이 훨씬 좋습니다.

```python {lint="skip"}
from typing import Annotated, Any, Literal

from pydantic import BaseModel, Discriminator, Tag

class Pie(BaseModel):
    time_to_cook: int
    num_ingredients: int

class ApplePie(Pie):
    fruit: Literal['apple'] = 'apple'

class PumpkinPie(Pie):
    filling: Literal['pumpkin'] = 'pumpkin'

def get_discriminator_value(v: Any) -> str:
    if isinstance(v, dict):
        return v.get('fruit', v.get('filling'))
    return getattr(v, 'fruit', getattr(v, 'filling', None))

class ThanksgivingDinner(BaseModel):
    dessert: Annotated[
        Annotated[ApplePie, Tag('apple')] | Annotated[PumpkinPie, Tag('pumpkin')],
        Discriminator(get_discriminator_value),
    ]

apple_variation = ThanksgivingDinner.model_validate(
    {'dessert': {'fruit': 'apple', 'time_to_cook': 60, 'num_ingredients': 8}}
)
print(repr(apple_variation))
'''
ThanksgivingDinner(dessert=ApplePie(time_to_cook=60, num_ingredients=8, fruit='apple'))
'''

pumpkin_variation = ThanksgivingDinner.model_validate(
    {
        'dessert': {
            'filling': 'pumpkin',
            'time_to_cook': 40,
            'num_ingredients': 6,
        }
    }
)
print(repr(pumpkin_variation))
'''
ThanksgivingDinner(dessert=PumpkinPie(time_to_cook=40, num_ingredients=6, filling='pumpkin'))
'''
```

`Discriminator`의 사용법에 대한 자세한 내용은 [판별 유니온][Discriminated Unions] 개념 문서를 참고하세요.

[Discriminated Unions]: ../concepts/unions.md#discriminated-unions

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L3023-L3206)

#### `discriminator` {#pydantic.types.Discriminator.discriminator}

`instance-attribute`

```python
discriminator: str | Callable[[Any], Hashable]
```

태그된 유니온에서 타입을 판별하기 위한 콜러블 또는 필드 이름입니다.

`Callable` 판별자는 입력에서 판별자의 값을 추출해야 합니다. `str` 판별자는 판별 기준이 되는 필드의 이름이어야 합니다.

#### `custom_error_type` {#pydantic.types.Discriminator.custom_error_type}

`class-attribute` `instance-attribute`

```python
custom_error_type: str | None = None
```

표준 판별 유니온 검증 오류를 대체하는 [사용자 정의 오류](../errors/errors.md)에 사용할 타입입니다.

#### `custom_error_message` {#pydantic.types.Discriminator.custom_error_message}

`class-attribute` `instance-attribute`

```python
custom_error_message: str | None = None
```

사용자 정의 오류에 사용할 메시지입니다.

#### `custom_error_context` {#pydantic.types.Discriminator.custom_error_context}

`class-attribute` `instance-attribute`

```python
custom_error_context: dict[str, int | str | float] | None = None
```

사용자 정의 오류에 사용할 컨텍스트입니다.

### `FailFast` {#pydantic.types.FailFast}

`dataclass`

기반 클래스: `_fields.PydanticMetadata`, `BaseMetadata`

모든 항목의 오류를 수집하는 대신, 첫 번째 유효하지 않은 항목에서 컬렉션의 검증을 중지합니다.

!!! version "버전 v2.8에서 추가"

기본적으로 컬렉션을 검증할 때 Pydantic은 모든 항목을 검증하고 모든 오류를 한꺼번에 보고합니다. 이 어노테이션을 컬렉션 타입([`list`](../../python/builtins/stdtypes.md#list), [`tuple`](../../python/builtins/stdtypes.md#tuple), [`set`](../../python/builtins/stdtypes.md#set), [`dict`](../../python/builtins/stdtypes.md#dict) 등)에 적용하면 항목 하나가 검증에 실패하는 즉시 중지할 수 있습니다.

많은 양의 데이터를 검증하면서 유효한지 여부만 알면 되는 경우에 유용할 수 있습니다. 검증이 더 빨라지는 대신 오류에 대한 정보는 줄어듭니다.

```python
from typing import Annotated

from pydantic import BaseModel, FailFast, ValidationError

class Model(BaseModel):
    x: Annotated[list[int], FailFast()]

# This will raise a single error for the first invalid value and stop validation
try:
    obj = Model(x=[1, 2, 'a', 4, 5, 'b', 7, 8, 9, 'c'])
except ValidationError as e:
    print(e)
    '''
    1 validation error for Model
    x.2
      Input should be a valid integer, unable to parse string as an integer [type=int_parsing, input_value='a', input_type=str]
    '''
```

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L3370-L3405)

### `conint` {#pydantic.types.conint}

```python
conint(
    *,
    strict: bool | None = None,
    gt: int | None = None,
    ge: int | None = None,
    lt: int | None = None,
    le: int | None = None,
    multiple_of: int | None = None,
) -> type[int]
```

!!! warning "권장하지 않음"
    이 함수는 **권장되지 않습니다**. 대신 [`Annotated`](https://docs.python.org/3/library/typing.html#typing.Annotated)를 [`Field`](fields.md#pydantic.fields.Field)와 함께 사용하세요.

    이 함수는 Pydantic 3.0에서 **사용 중단**될 예정입니다.

    그 이유는 `conint`가 타입을 반환하며, 이것이 정적 분석 도구와 잘 맞지 않기 때문입니다.

    === "❌ 이렇게 하지 마세요"
        ```python
        from pydantic import BaseModel, conint

        class Foo(BaseModel):
            bar: conint(strict=True, gt=0)
        ```

    === "✅ 이렇게 하세요"
        ```python
        from typing import Annotated

        from pydantic import BaseModel, Field

        class Foo(BaseModel):
            bar: Annotated[int, Field(strict=True, gt=0)]
        ```

추가 제약 조건을 적용할 수 있는 `int`의 래퍼입니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `strict` | `bool \| None` | 정수를 엄격 모드에서 검증할지 여부입니다. 기본값은 `None`입니다. | `None` |
| `gt` | `int \| None` | 값이 이보다 커야 합니다. | `None` |
| `ge` | `int \| None` | 값이 이보다 크거나 같아야 합니다. | `None` |
| `lt` | `int \| None` | 값이 이보다 작아야 합니다. | `None` |
| `le` | `int \| None` | 값이 이보다 작거나 같아야 합니다. | `None` |
| `multiple_of` | `int \| None` | 값이 이 수의 배수여야 합니다. | `None` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `type[int]` | 감싼 정수 타입입니다. |

```python
from pydantic import BaseModel, ValidationError, conint

class ConstrainedExample(BaseModel):
    constrained_int: conint(gt=1)

m = ConstrainedExample(constrained_int=2)
print(repr(m))
#> ConstrainedExample(constrained_int=2)

try:
    ConstrainedExample(constrained_int=0)
except ValidationError as e:
    print(e.errors())
    '''
    [
        {
            'type': 'greater_than',
            'loc': ('constrained_int',),
            'msg': 'Input should be greater than 1',
            'input': 0,
            'ctx': {'gt': 1},
            'url': 'https://errors.pydantic.dev/2/v/greater_than',
        }
    ]
    '''
```

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L157-L241)

### `confloat` {#pydantic.types.confloat}

```python
confloat(
    *,
    strict: bool | None = None,
    gt: float | None = None,
    ge: float | None = None,
    lt: float | None = None,
    le: float | None = None,
    multiple_of: float | None = None,
    allow_inf_nan: bool | None = None,
) -> type[float]
```

!!! warning "권장하지 않음"
    이 함수는 **권장되지 않습니다**. 대신 [`Annotated`](https://docs.python.org/3/library/typing.html#typing.Annotated)를 [`Field`](fields.md#pydantic.fields.Field)와 함께 사용하세요.

    이 함수는 Pydantic 3.0에서 **사용 중단**될 예정입니다.

    그 이유는 `confloat`가 타입을 반환하며, 이것이 정적 분석 도구와 잘 맞지 않기 때문입니다.

    === "❌ 이렇게 하지 마세요"
        ```python
        from pydantic import BaseModel, confloat

        class Foo(BaseModel):
            bar: confloat(strict=True, gt=0)
        ```

    === "✅ 이렇게 하세요"
        ```python
        from typing import Annotated

        from pydantic import BaseModel, Field

        class Foo(BaseModel):
            bar: Annotated[float, Field(strict=True, gt=0)]
        ```

추가 제약 조건을 적용할 수 있는 `float`의 래퍼입니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `strict` | `bool \| None` | float를 엄격 모드에서 검증할지 여부입니다. | `None` |
| `gt` | `float \| None` | 값이 이보다 커야 합니다. | `None` |
| `ge` | `float \| None` | 값이 이보다 크거나 같아야 합니다. | `None` |
| `lt` | `float \| None` | 값이 이보다 작아야 합니다. | `None` |
| `le` | `float \| None` | 값이 이보다 작거나 같아야 합니다. | `None` |
| `multiple_of` | `float \| None` | 값이 이 수의 배수여야 합니다. | `None` |
| `allow_inf_nan` | `bool \| None` | `-inf`, `inf`, `nan`을 허용할지 여부입니다. | `None` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `type[float]` | 감싼 float 타입입니다. |

```python
from pydantic import BaseModel, ValidationError, confloat

class ConstrainedExample(BaseModel):
    constrained_float: confloat(gt=1.0)

m = ConstrainedExample(constrained_float=1.1)
print(repr(m))
#> ConstrainedExample(constrained_float=1.1)

try:
    ConstrainedExample(constrained_float=0.9)
except ValidationError as e:
    print(e.errors())
    '''
    [
        {
            'type': 'greater_than',
            'loc': ('constrained_float',),
            'msg': 'Input should be greater than 1',
            'input': 0.9,
            'ctx': {'gt': 1.0},
            'url': 'https://errors.pydantic.dev/2/v/greater_than',
        }
    ]
    '''
```

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L417-L503)

### `conbytes` {#pydantic.types.conbytes}

```python
conbytes(
    *,
    min_length: int | None = None,
    max_length: int | None = None,
    strict: bool | None = None,
) -> type[bytes]
```

추가 제약 조건을 적용할 수 있는 `bytes`의 래퍼입니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `min_length` | `int \| None` | bytes의 최소 길이입니다. | `None` |
| `max_length` | `int \| None` | bytes의 최대 길이입니다. | `None` |
| `strict` | `bool \| None` | bytes를 엄격 모드에서 검증할지 여부입니다. | `None` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `type[bytes]` | 감싼 bytes 타입입니다. |

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L669-L689)

### `constr` {#pydantic.types.constr}

```python
constr(
    *,
    strip_whitespace: bool | None = None,
    to_upper: bool | None = None,
    to_lower: bool | None = None,
    strict: bool | None = None,
    min_length: int | None = None,
    max_length: int | None = None,
    pattern: str | Pattern[str] | None = None,
    ascii_only: bool | None = None,
) -> type[str]
```

!!! warning "권장하지 않음"
    이 함수는 **권장되지 않습니다**. 대신 [`Annotated`](https://docs.python.org/3/library/typing.html#typing.Annotated)를 [`StringConstraints`](#pydantic.types.StringConstraints)와 함께 사용하세요.

    이 함수는 Pydantic 3.0에서 **사용 중단**될 예정입니다.

    그 이유는 `constr`이 타입을 반환하며, 이것이 정적 분석 도구와 잘 맞지 않기 때문입니다.

    === "❌ 이렇게 하지 마세요"
        ```python
        from pydantic import BaseModel, constr

        class Foo(BaseModel):
            bar: constr(strip_whitespace=True, to_upper=True, pattern=r'^[A-Z]+$')
        ```

    === "✅ 이렇게 하세요"
        ```python
        from typing import Annotated

        from pydantic import BaseModel, StringConstraints

        class Foo(BaseModel):
            bar: Annotated[
                str,
                StringConstraints(
                    strip_whitespace=True, to_upper=True, pattern=r'^[A-Z]+$'
                ),
            ]
        ```

추가 제약 조건을 적용할 수 있는 `str`의 래퍼입니다.

```python
from pydantic import BaseModel, constr

class Foo(BaseModel):
    bar: constr(strip_whitespace=True, to_upper=True)

foo = Foo(bar='  hello  ')
print(foo)
#> bar='HELLO'
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `strip_whitespace` | `bool \| None` | 앞뒤 공백을 제거할지 여부입니다. | `None` |
| `to_upper` | `bool \| None` | 모든 문자를 대문자로 바꿀지 여부입니다. | `None` |
| `to_lower` | `bool \| None` | 모든 문자를 소문자로 바꿀지 여부입니다. | `None` |
| `strict` | `bool \| None` | 문자열을 엄격 모드에서 검증할지 여부입니다. | `None` |
| `min_length` | `int \| None` | 문자열의 최소 길이입니다. | `None` |
| `max_length` | `int \| None` | 문자열의 최대 길이입니다. | `None` |
| `pattern` | `str \| Pattern[str] \| None` | 문자열을 검증할 정규식 패턴입니다. | `None` |
| `ascii_only` | `bool \| None` | 문자열이 ASCII 문자만 포함해야 하는지 여부입니다. | `None` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `type[str]` | 감싼 문자열 타입입니다. |

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L759-L841)

### `conset` {#pydantic.types.conset}

```python
conset(
    item_type: type[HashableItemType],
    *,
    min_length: int | None = None,
    max_length: int | None = None,
) -> type[set[HashableItemType]]
```

추가 제약 조건을 적용할 수 있는 `typing.Set`의 래퍼입니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `item_type` | `type[HashableItemType]` | set 항목의 타입입니다. | *필수* |
| `min_length` | `int \| None` | set의 최소 길이입니다. | `None` |
| `max_length` | `int \| None` | set의 최대 길이입니다. | `None` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `type[set[HashableItemType]]` | 감싼 set 타입입니다. |

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L852-L865)

### `confrozenset` {#pydantic.types.confrozenset}

```python
confrozenset(
    item_type: type[HashableItemType],
    *,
    min_length: int | None = None,
    max_length: int | None = None,
) -> type[frozenset[HashableItemType]]
```

추가 제약 조건을 적용할 수 있는 `typing.FrozenSet`의 래퍼입니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `item_type` | `type[HashableItemType]` | frozenset 항목의 타입입니다. | *필수* |
| `min_length` | `int \| None` | frozenset의 최소 길이입니다. | `None` |
| `max_length` | `int \| None` | frozenset의 최대 길이입니다. | `None` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `type[frozenset[HashableItemType]]` | 감싼 frozenset 타입입니다. |

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L868-L881)

### `conlist` {#pydantic.types.conlist}

```python
conlist(
    item_type: type[AnyItemType],
    *,
    min_length: int | None = None,
    max_length: int | None = None,
    unique_items: bool | None = None,
) -> type[list[AnyItemType]]
```

검증을 추가하는 [`list`](../../python/builtins/stdtypes.md#list)의 래퍼입니다.

**매개변수:**

- **`item_type`** (`type[AnyItemType]`)

    list 항목의 타입입니다.

- **`min_length`** (`int | None`) (기본값: `None`)

    list의 최소 길이입니다. 기본값은 None입니다.

- **`max_length`** (`int | None`) (기본값: `None`)

    list의 최대 길이입니다. 기본값은 None입니다.

- **`unique_items`** (`bool | None`) (기본값: `None`)

    list의 항목이 고유해야 하는지 여부입니다. 기본값은 None입니다.
    !!! warning "사용 중단"
        `unique_items` 매개변수는 사용 중단되었습니다. 대신 `Set`을 사용하세요.
        자세한 내용은 [이 이슈](https://github.com/pydantic/pydantic-core/issues/296)를 참고하세요.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `type[list[AnyItemType]]` | 감싼 list 타입입니다. |

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L887-L916)

### `condecimal` {#pydantic.types.condecimal}

```python
condecimal(
    *,
    strict: bool | None = None,
    gt: int | Decimal | None = None,
    ge: int | Decimal | None = None,
    lt: int | Decimal | None = None,
    le: int | Decimal | None = None,
    multiple_of: int | Decimal | None = None,
    max_digits: int | None = None,
    decimal_places: int | None = None,
    allow_inf_nan: bool | None = None,
) -> type[Decimal]
```

!!! warning "권장하지 않음"
    이 함수는 **권장되지 않습니다**. 대신 [`Annotated`](https://docs.python.org/3/library/typing.html#typing.Annotated)를 [`Field`](fields.md#pydantic.fields.Field)와 함께 사용하세요.

    이 함수는 Pydantic 3.0에서 **사용 중단**될 예정입니다.

    그 이유는 `condecimal`이 타입을 반환하며, 이것이 정적 분석 도구와 잘 맞지 않기 때문입니다.

    === "❌ 이렇게 하지 마세요"
        ```python
        from pydantic import BaseModel, condecimal

        class Foo(BaseModel):
            bar: condecimal(strict=True, allow_inf_nan=True)
        ```

    === "✅ 이렇게 하세요"
        ```python
        from decimal import Decimal
        from typing import Annotated

        from pydantic import BaseModel, Field

        class Foo(BaseModel):
            bar: Annotated[Decimal, Field(strict=True, allow_inf_nan=True)]
        ```

검증을 추가하는 Decimal의 래퍼입니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `strict` | `bool \| None` | 값을 엄격 모드에서 검증할지 여부입니다. 기본값은 `None`입니다. | `None` |
| `gt` | `int \| Decimal \| None` | 값이 이보다 커야 합니다. 기본값은 `None`입니다. | `None` |
| `ge` | `int \| Decimal \| None` | 값이 이보다 크거나 같아야 합니다. 기본값은 `None`입니다. | `None` |
| `lt` | `int \| Decimal \| None` | 값이 이보다 작아야 합니다. 기본값은 `None`입니다. | `None` |
| `le` | `int \| Decimal \| None` | 값이 이보다 작거나 같아야 합니다. 기본값은 `None`입니다. | `None` |
| `multiple_of` | `int \| Decimal \| None` | 값이 이 수의 배수여야 합니다. 기본값은 `None`입니다. | `None` |
| `max_digits` | `int \| None` | 최대 자릿수입니다. 기본값은 `None`입니다. | `None` |
| `decimal_places` | `int \| None` | 소수 자릿수입니다. 기본값은 `None`입니다. | `None` |
| `allow_inf_nan` | `bool \| None` | 무한대와 NaN을 허용할지 여부입니다. 기본값은 `None`입니다. | `None` |

```python
from decimal import Decimal

from pydantic import BaseModel, ValidationError, condecimal

class ConstrainedExample(BaseModel):
    constrained_decimal: condecimal(gt=Decimal('1.0'))

m = ConstrainedExample(constrained_decimal=Decimal('1.1'))
print(repr(m))
#> ConstrainedExample(constrained_decimal=Decimal('1.1'))

try:
    ConstrainedExample(constrained_decimal=Decimal('0.9'))
except ValidationError as e:
    print(e.errors())
    '''
    [
        {
            'type': 'greater_than',
            'loc': ('constrained_decimal',),
            'msg': 'Input should be greater than 1.0',
            'input': Decimal('0.9'),
            'ctx': {'gt': Decimal('1.0')},
            'url': 'https://errors.pydantic.dev/2/v/greater_than',
        }
    ]
    '''
```

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L1053-L1144)

### `condate` {#pydantic.types.condate}

```python
condate(
    *,
    strict: bool | None = None,
    gt: date | None = None,
    ge: date | None = None,
    lt: date | None = None,
    le: date | None = None,
) -> type[date]
```

제약 조건을 추가하는 date의 래퍼입니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `strict` | `bool \| None` | date 값을 엄격 모드에서 검증할지 여부입니다. 기본값은 `None`입니다. | `None` |
| `gt` | `date \| None` | 값이 이보다 커야 합니다. 기본값은 `None`입니다. | `None` |
| `ge` | `date \| None` | 값이 이보다 크거나 같아야 합니다. 기본값은 `None`입니다. | `None` |
| `lt` | `date \| None` | 값이 이보다 작아야 합니다. 기본값은 `None`입니다. | `None` |
| `le` | `date \| None` | 값이 이보다 작거나 같아야 합니다. 기본값은 `None`입니다. | `None` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `type[date]` | 지정된 제약 조건을 가진 date 타입입니다. |

소스 코드: [`pydantic/types.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/types.py#L2285-L2309)
