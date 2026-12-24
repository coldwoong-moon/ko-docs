<!-- 원문: https://docs.pydantic.dev/2.14/concepts/pydantic_settings/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->


# 설정 관리

[Pydantic Settings](https://github.com/pydantic/pydantic-settings)는 환경 변수나 시크릿 파일에서 설정 또는 구성 클래스를 불러오는 선택적 Pydantic 기능을 제공합니다.

설정은 환경 변수와 시크릿 파일에서 검증되므로, 여기서 발생하는
[`ValidationError`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.ValidationError)는 필드와 일치하지 않는 환경 값을 가리킵니다.
[Logfire](../errors/troubleshooting.md)는 실패한 검증과 그 구조화된 에러를 기록할 수 있으므로,
어떤 설정이 왜 실패했는지 볼 수 있습니다.

## 설치

설치는 다음과 같이 간단합니다:

```bash
pip install pydantic-settings
```

## 사용법

`BaseSettings`를 상속하는 모델을 만들면, 모델 초기화자는 키워드 인자로 전달되지 않은 모든 필드의 값을
환경에서 읽어 결정하려고 시도합니다. (일치하는 환경 변수가 설정되어 있지 않으면 여전히 기본값이
사용됩니다.)

이를 통해 다음을 쉽게 할 수 있습니다:

* 명확하게 정의되고 타입 힌트가 지정된 애플리케이션 구성 클래스 만들기
* 구성에 대한 수정 사항을 환경 변수에서 자동으로 읽기
* 원하는 경우(예: 단위 테스트) 초기화자에서 특정 설정을 수동으로 재정의하기

예를 들면 다음과 같습니다:

```py
from collections.abc import Callable
from typing import Any

from pydantic import (
    AliasChoices,
    AmqpDsn,
    BaseModel,
    Field,
    ImportString,
    PostgresDsn,
    RedisDsn,
)

from pydantic_settings import BaseSettings, SettingsConfigDict


class SubModel(BaseModel):
    foo: str = 'bar'
    apple: int = 1


class Settings(BaseSettings):
    auth_key: str = Field(validation_alias='my_auth_key')  # (1)!

    api_key: str = Field(alias='my_api_key')  # (2)!

    redis_dsn: RedisDsn = Field(
        'redis://user:pass@localhost:6379/1',
        validation_alias=AliasChoices('service_redis_dsn', 'redis_url'),  # (3)!
    )
    pg_dsn: PostgresDsn = 'postgres://user:pass@localhost:5432/foobar'
    amqp_dsn: AmqpDsn = 'amqp://user:pass@localhost:5672/'

    special_function: ImportString[Callable[[Any], Any]] = 'math.cos'  # (4)!

    # to override domains:
    # export my_prefix_domains='["foo.com", "bar.com"]'
    domains: set[str] = set()

    # to override more_settings:
    # export my_prefix_more_settings='{"foo": "x", "apple": 1}'
    more_settings: SubModel = SubModel()

    model_config = SettingsConfigDict(env_prefix='my_prefix_')  # (5)!


print(Settings().model_dump())
"""
{
    'auth_key': 'xxx',
    'api_key': 'xxx',
    'redis_dsn': RedisDsn('redis://user:pass@localhost:6379/1'),
    'pg_dsn': PostgresDsn('postgres://user:pass@localhost:5432/foobar'),
    'amqp_dsn': AmqpDsn('amqp://user:pass@localhost:5672/'),
    'special_function': math.cos,
    'domains': set(),
    'more_settings': {'foo': 'bar', 'apple': 1},
}
"""
```

1. `validation_alias`를 사용하여 환경 변수 이름을 재정의합니다. 이 경우 `auth_key` 대신
   환경 변수 `my_auth_key`를 읽습니다.

    자세한 내용은 [`Field` 문서](fields.md)를 확인하세요.

2. `alias`를 사용하여 환경 변수 이름을 재정의합니다. 이 경우 `api_key` 대신 환경 변수
   `my_api_key`가 검증과 직렬화 모두에 사용됩니다.

    자세한 내용은 [`Field` 문서](fields.md#field-aliases)를 확인하세요.

3. [`AliasChoices`](https://docs.pydantic.dev/2.14/api/aliases/#pydantic.AliasChoices) 클래스를 사용하면 하나의 필드에 여러 환경 변수 이름을 지정할 수 있습니다.
   가장 먼저 발견된 환경 변수가 사용됩니다.

    자세한 내용은 [별칭 선택지 문서](alias.md#aliaspath-and-aliaschoices)를 확인하세요.

4. [`ImportString`](https://docs.pydantic.dev/2.14/api/types/#pydantic.types.ImportString) 클래스를 사용하면 문자열에서 객체를 임포트할 수 있습니다.
   이 경우 환경 변수 `special_function`을 읽고 함수 [`math.cos`](../../python/library/math.md#math.cos)를 임포트합니다.

5. `env_prefix` 설정을 사용하면 모든 환경 변수에 접두사를 지정할 수 있습니다.

    자세한 내용은 [환경 변수 이름 문서](#environment-variable-names)를 확인하세요.

## 기본값 검증

pydantic `BaseModel`과 달리 `BaseSettings` 필드의 기본값은 기본적으로 검증됩니다.
`model_config`에서 `validate_default=False`를 설정하거나 필드 수준에서
`Field(validate_default=False)`를 사용하여 이 동작을 비활성화할 수 있습니다:

```py
from pydantic import Field

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(validate_default=False)

    # default won't be validated
    foo: int = 'test'


print(Settings())
#> foo='test'


class Settings1(BaseSettings):
    # default won't be validated
    foo: int = Field('test', validate_default=False)


print(Settings1())
#> foo='test'
```

자세한 내용은 [기본값 검증](fields.md#validate-default-values)을 확인하세요.

## 런타임 검증 인자

`BaseSettings`는 설정 소스에서 값을 불러오기 위해 사용자 정의 `__init__`을 정의하므로, `model_validate()`,
`model_validate_json()`, `model_validate_strings()`는 해당 `__init__`을 호출하여 인스턴스를 빌드합니다.
그 결과는 다음과 같습니다:

* 설정 소스가 여전히 적용되므로, 환경 변수, dotenv 파일 등의 값이 `Settings()`를 호출할 때와
  똑같이 불러와집니다.
* `extra`, `strict`, `context` 같은 런타임 검증 인자는 적용되지 **않습니다**. 대신 검증은
  `model_config`의 동작을 사용합니다(예: 기본값 `extra='forbid'`).

다른 동작이 필요하다면 `model_config`에서 설정하거나 검증하기 전에 입력 데이터를 준비하세요.
예를 들어 서브클래스의 인스턴스에서 부모 설정 클래스를 빌드하려면 부모의 필드만 유지합니다:

```py
from pydantic_settings import BaseSettings


class BaseAppSettings(BaseSettings):
    name: str = 'app'


class AppSettings(BaseAppSettings):
    debug: bool = False


settings = AppSettings(debug=True)

# `extra='ignore'` is not applied here, so `debug` is rejected as an extra input:
# BaseAppSettings.model_validate(settings.model_dump(), extra='ignore')

fields = BaseAppSettings.model_fields
data = {k: v for k, v in settings.model_dump().items() if k in fields}
print(BaseAppSettings.model_validate(data))
#> name='app'
```

## 환경 변수 이름

기본적으로 환경 변수 이름은 필드 이름과 같습니다.

`env_prefix` 설정을 지정하거나 인스턴스화할 때 `_env_prefix` 키워드 인자를 사용하여
모든 환경 변수의 접두사를 변경할 수 있습니다:

```py
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_prefix='my_prefix_')

    auth_key: str = 'xxx'  # will be read from `my_prefix_auth_key`
```

!!! note
    기본 `env_prefix`는 `''`(빈 문자열)입니다. `env_prefix`는 환경 설정뿐 아니라
    dotenv 파일, 시크릿, 기타 소스에도 적용됩니다.

단일 필드의 환경 변수 이름을 변경하려면 별칭을 사용할 수 있습니다.

이를 수행하는 방법은 두 가지입니다:

* `Field(alias=...)` 사용(위의 `api_key` 참조)
* `Field(validation_alias=...)` 사용(위의 `auth_key` 참조)

별칭에 대한 자세한 내용은 [`Field` 별칭 문서](fields.md#field-aliases)를 확인하세요.

!!! note
    기본적으로 중첩 모델 필드에 별칭을 설정하면 해당 필드에 도달할 수 있는 환경 변수가 *좁혀집니다*. 그러면 모든 소스에서
    그 별칭만 접두사로 사용하여 하위 필드를 조회합니다. `populate_by_name=True`(또는
    `validate_by_name=True`)를 활성화하지 않는 한, dotenv 파일과 기타 비환경 소스를 포함하여
    필드 자체의 이름은 조회 접두사로 허용되지 않습니다.

    이는 소스마다 이름이 다를 때 가장 중요합니다. 우선순위가 더 높은 소스가 별칭을 사용하고 더 낮은 소스가
    필드 이름을 사용하면 별칭 기반 값만 발견됩니다. 나머지는 필드와 연결된 적이 없으므로 병합할 것이 없으며,
    우선순위가 낮은 값은 무시되는 것처럼 보입니다. 그 값이 어떻게 되는지는 `extra`에 따라 다릅니다.
    기본값 `extra='forbid'`에서는 일치하지 않는 dotenv 항목이 추가 입력으로 유지되어 `ValidationError`를
    발생시키는 반면, 일반 환경 변수는 단순히 선택되지 않습니다. `extra='ignore'`에서는 둘 다 조용히 버려집니다.

    두 표기를 모두 받으려면 허용되는 이름의 집합을 넓히세요. `populate_by_name=True`(또는
    `validate_by_name=True`)로 전역적으로, 또는 [`AliasChoices`](https://docs.pydantic.dev/2.14/api/aliases/#pydantic.AliasChoices)로 필드별로 할 수
    있습니다. 둘 다 이름이 섞인 소스를 병합할 수 있게 해 줍니다:

    ```py
    import os
    from pathlib import Path

    from pydantic import BaseModel, Field

    from pydantic_settings import BaseSettings, SettingsConfigDict


    class SubModel(BaseModel):
        var1: str | None = None
        var2: str | None = None


    class Settings(BaseSettings):
        model_config = SettingsConfigDict(env_nested_delimiter='_', populate_by_name=True)
        submodel: SubModel | None = Field(alias='SUB', default=None)


    dotenv_file = Path('example.env')
    dotenv_file.write_text("SUBMODEL_VAR2='var2 from dotenv'")
    os.environ['SUB_VAR1'] = 'var1 from env'

    print(Settings(_env_file=dotenv_file).model_dump())
    #> {'submodel': {'var1': 'var1 from env', 'var2': 'var2 from dotenv'}}
    dotenv_file.unlink(missing_ok=True)
    del os.environ['SUB_VAR1']
    ```

    일부 필드에만 두 표기가 모두 필요할 때는 `AliasChoices`가 더 적합한 경우가 많습니다. 예를 들어 섹션 이름을
    전체로 쓰는 구성 파일과 축약된 환경 변수를 함께 사용하는 경우입니다.
    이는 모든 필드 이름을 전역적으로 허용하는 대신 정확히 어떤 이름이 허용되는지 필드별로 명시하며,
    각 중첩 수준에서 독립적으로 두 표기를 허용할 수 있게 해 줍니다:

    ```py
    import os
    from pathlib import Path

    from pydantic import AliasChoices, BaseModel, Field

    from pydantic_settings import BaseSettings, SettingsConfigDict


    class SubModel(BaseModel):
        var1: str | None = None
        var2: str | None = None


    class Settings(BaseSettings):
        model_config = SettingsConfigDict(env_nested_delimiter='_')
        submodel: SubModel | None = Field(
            validation_alias=AliasChoices('SUB', 'SUBMODEL'), default=None
        )


    dotenv_file = Path('example.env')
    dotenv_file.write_text("SUBMODEL_VAR2='var2 from dotenv'")
    os.environ['SUB_VAR1'] = 'var1 from env'

    print(Settings(_env_file=dotenv_file).model_dump())
    #> {'submodel': {'var1': 'var1 from env', 'var2': 'var2 from dotenv'}}
    dotenv_file.unlink(missing_ok=True)
    del os.environ['SUB_VAR1']
    ```

### 알 수 없는 환경 변수

설정 필드나 그 별칭과 일치하지 않는 환경 변수는 `env_prefix`로 시작하고 `extra='forbid'`가 설정되어 있더라도
무시됩니다. `extra` 설정은 모델에 전달된 입력을 검증하는 것이며, `os.environ`의 모든 이름을 확인하지는
않습니다. 따라서 필드 이름의 철자가 틀리면 에러가 발생하지 않은 채 기본값이 사용될 수
있습니다:

```py
import os

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_prefix='APP_', extra='forbid')
    port: int = 5432


os.environ['APP_PRT'] = '6543'  # (1)!
print(Settings().port)
#> 5432
del os.environ['APP_PRT']
```

1. 철자가 틀려 어떤 필드와도 일치하지 않으므로, 검증이 실행되기 전에 버려집니다.

중첩 모델에도 똑같이 적용됩니다. `env_nested_delimiter`가 잘못되면 변수가 필드와 일치하지 않게 됩니다.
그러나 변수가 알려진 필드의 중첩 접두사와 *일치하면*, 그 내용이 검증을 위해 해당 필드로 전달되므로,
중첩 모델에 `extra='forbid'`가 있으면 중첩 모델 안의 알 수 없는 키가 `ValidationError`를 발생시킬 수
있습니다:

```py
import os

from pydantic import BaseModel, ConfigDict, ValidationError

from pydantic_settings import BaseSettings, SettingsConfigDict


class Database(BaseModel):
    model_config = ConfigDict(extra='forbid')
    port: int = 5432


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_prefix='APP_', env_nested_delimiter='__', extra='forbid'
    )
    database: Database = Database()


# A single underscore does not match the database field's nested prefix.
os.environ['APP_DATABASE_PORT'] = '6543'
print(Settings().database.port)
#> 5432
del os.environ['APP_DATABASE_PORT']

# The nested prefix matches, so the unknown key reaches Database's validation.
os.environ['APP_DATABASE__PRT'] = '6543'
try:
    Settings()
except ValidationError as exc:
    print(exc.errors()[0]['type'])
    #> extra_forbidden
del os.environ['APP_DATABASE__PRT']
```

`.env` 파일에서 불러온 추가 변수와 `dotenv_filtering`의 효과에 대해서는
[Dotenv(.env) 지원](#dotenv-env-support)을 참조하세요.

### 환경 변수 접두사 대상

`env_prefix`를 변수 이름뿐 아니라 별칭에도 적용하려면 `env_prefix_target='all'`을 설정하세요.
`env_prefix`를 별칭에만 적용하고 변수 이름에는 적용하지 않으려면 `env_prefix_target='alias'`를 설정하세요.
`env_prefix`를 변수 이름에만 적용하려면(기본 동작) `env_prefix_target='variable'`을 설정하세요.


```py
import os

from pydantic import Field

from pydantic_settings import BaseSettings, SettingsConfigDict


class FooBarSettings(BaseSettings):
    # default
    model_config = SettingsConfigDict(env_prefix='TARGET_')
    foo: str = Field(alias='FooAlias')
    bar: str


os.environ['FooAlias'] = 'TARGET_FOO_VALUE'  # (1)!
os.environ['TARGET_BAR'] = 'TARGET_BAR_VALUE'
print(FooBarSettings().model_dump())
#> {'foo': 'TARGET_FOO_VALUE', 'bar': 'TARGET_BAR_VALUE'}


class TargetAllSettings(FooBarSettings):
    model_config = SettingsConfigDict(
        env_prefix='TARGET_ALL_',
        env_prefix_target='all',
    )


os.environ['TARGET_ALL_FooAlias'] = 'TARGET_ALL_FOO_VALUE'
os.environ['TARGET_ALL_BAR'] = 'TARGET_ALL_BAR_VALUE'
print(TargetAllSettings().model_dump())
#> {'foo': 'TARGET_ALL_FOO_VALUE', 'bar': 'TARGET_ALL_BAR_VALUE'}


class TargetAliasSettings(FooBarSettings):
    model_config = SettingsConfigDict(
        env_prefix='TARGET_ALIAS_',
        env_prefix_target='alias',
    )


os.environ['TARGET_ALIAS_FooAlias'] = 'TARGET_ALIAS_FOO_VALUE'
os.environ['BAR'] = 'TARGET_ALL_BAR_VALUE'
print(TargetAliasSettings().model_dump())
#> {'foo': 'TARGET_ALIAS_FOO_VALUE', 'bar': 'TARGET_ALL_BAR_VALUE'}


class TargetVarSettings(FooBarSettings):
    model_config = SettingsConfigDict(
        env_prefix='TARGET_VAR_',
        env_prefix_target='variable',
    )


os.environ['FooAlias'] = 'TARGET_VAR_FOO_VALUE'  # (1)!
os.environ['TARGET_VAR_BAR'] = 'TARGET_VAR_BAR_VALUE'
print(TargetVarSettings().model_dump())
#> {'foo': 'TARGET_VAR_FOO_VALUE', 'bar': 'TARGET_VAR_BAR_VALUE'}
```

1. `env_prefix`가 무시되고 `FooAlias` 환경 변수에서 값을 읽습니다.

중첩 모델 필드의 별칭에도 똑같이 적용됩니다:

```py
import os

from pydantic import BaseModel, Field

from pydantic_settings import BaseSettings, SettingsConfigDict


class SubModel(BaseModel):
    var1: str | None = None


class NestedSettings(BaseSettings):
    # default
    model_config = SettingsConfigDict(env_prefix='APP_', env_nested_delimiter='_')
    submodel: SubModel | None = Field(alias='SUB', default=None)


os.environ['APP_SUB_VAR1'] = 'ignored'  # (1)!
print(NestedSettings().model_dump())
#> {'submodel': {'var1': None}}
del os.environ['APP_SUB_VAR1']

os.environ['SUB_VAR1'] = 'unprefixed alias value'
print(NestedSettings().model_dump())
#> {'submodel': {'var1': 'unprefixed alias value'}}
del os.environ['SUB_VAR1']


class NestedTargetAllSettings(NestedSettings):
    model_config = SettingsConfigDict(
        env_prefix='APP_',
        env_nested_delimiter='_',
        env_prefix_target='all',
    )


os.environ['APP_SUB_VAR1'] = 'prefixed alias value'
print(NestedTargetAllSettings().model_dump())
#> {'submodel': {'var1': 'prefixed alias value'}}
del os.environ['APP_SUB_VAR1']
```

1. `env_prefix`가 무시되고 별칭은 `APP_SUB_VAR1`이 아니라 `SUB_VAR1`에서 조회됩니다.

### 대소문자 구분

기본적으로 환경 변수 이름은 대소문자를 구분하지 않습니다.

환경 변수 이름의 대소문자를 구분하게 하려면 `case_sensitive` 설정을 지정할 수 있습니다:

```py
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(case_sensitive=True)

    redis_host: str = 'localhost'
```

`case_sensitive`가 `True`이면 환경 변수 이름은 (선택적으로 접두사가 붙은) 필드 이름과 일치해야 합니다.
따라서 이 예제에서 `redis_host`는 `export redis_host`를 통해서만 수정할 수 있습니다. 환경 변수 이름을 모두 대문자로
지정하고 싶다면 어트리뷰트 이름도 모두 대문자로 지정해야 합니다. 그래도 `Field(validation_alias=...)`를 통해
환경 변수 이름을 원하는 대로 지정할 수 있습니다.

대소문자 구분은 인스턴스화할 때 `_case_sensitive` 키워드 인자를 통해서도 설정할 수 있습니다.

중첩 모델의 경우 `case_sensitive` 설정은 모든 중첩 모델에 적용됩니다.

```py
import os

from pydantic import BaseModel, ValidationError

from pydantic_settings import BaseSettings


class RedisSettings(BaseModel):
    host: str
    port: int


class Settings(BaseSettings, case_sensitive=True):
    redis: RedisSettings


os.environ['redis'] = '{"host": "localhost", "port": 6379}'
print(Settings().model_dump())
#> {'redis': {'host': 'localhost', 'port': 6379}}
os.environ['redis'] = '{"HOST": "localhost", "port": 6379}'  # (1)!
try:
    Settings()
except ValidationError as e:
    print(e)
    """
    1 validation error for Settings
    redis.host
      Field required [type=missing, input_value={'HOST': 'localhost', 'port': 6379}, input_type=dict]
        For further information visit https://errors.pydantic.dev/2/v/missing
    """
```

1. 환경 변수 이름이 `HOST`(모두 대문자)이므로 `host` 필드를 찾지 못한다는 점에 유의하세요.

!!! note
    Windows에서 Python의 `os` 모듈을 통해 노출되는 환경 변수 이름은 대소문자를 구분하지 않으며
    대문자로 정규화됩니다(예: `redis`를 설정하면 `REDIS`가 됩니다). 원래의 대소문자를 복구할 수
    없으므로 `case_sensitive` 설정은 Windows에서 **환경 변수에 아무런 효과가 없습니다**.
    환경 변수는 항상 대소문자를 무시하고 일치시킵니다.

    이는 환경 변수에만 적용됩니다. dotenv(`.env`) 파일에서 불러온 값은 대소문자를 유지하므로,
    Windows를 포함하여 `case_sensitive=True`가 여전히 존중됩니다.

## 환경 변수 값 구문 분석하기

기본적으로 환경 변수는 값이 비어 있는 경우를 포함하여 있는 그대로 구문 분석됩니다. `env_ignore_empty` 설정을
`True`로 지정하여 빈 환경 변수를 무시하도록 선택할 수 있습니다. 이는 환경의 빈 값 대신 필드의 기본값을
사용하고 싶을 때 유용할 수
있습니다.

대부분의 단순한 필드 타입(`int`, `float`, `str` 등)의 경우, 환경 변수 값은 초기화자에 (문자열로) 직접 전달된 것과
같은 방식으로 구문 분석됩니다.

`list`, `set`, `dict`, 하위 모델 같은 복잡한 타입은 환경 변수의 값을 JSON으로 인코딩된 문자열로 취급하여
환경에서 채워집니다.

!!! warning
    이러한 값은 JSON으로 디코딩되므로, 값이 유효한 JSON이 아닌 환경 변수는
    [`SettingsError`](https://docs.pydantic.dev/2.14/api/pydantic_settings/#pydantic_settings.SettingsError)를 발생시킵니다. 예를 들어
    `numbers: list[int]` 필드에 대한 `NUMBERS=1,2,3`은 `1,2,3`이 유효한 JSON이 아니므로 실패합니다. 이러한 값을 자체 로직으로
    구문 분석하려면 [JSON 구문 분석 비활성화하기](#disabling-json-parsing)를 참조하세요.

중첩된 복잡한 변수를 채우는 또 다른 방법은 모델에 `env_nested_delimiter` 설정을 지정한 다음,
중첩된 모듈 필드를 가리키는 이름의 환경 변수를 사용하는 것입니다.
이 설정은 단순히 변수를 중첩 모델이나 딕셔너리로 펼칩니다.
따라서 변수 `FOO__BAR__BAZ=123`을 정의하면 `FOO={'BAR': {'BAZ': 123}}`으로 변환됩니다.
같은 구조를 가진 변수가 여러 개 있으면 병합됩니다.

!!! note
    하위 모델은 `pydantic.BaseModel`을 상속해야 합니다. 그렇지 않으면 `pydantic-settings`가 하위 모델을 초기화하고
    하위 모델 필드의 값을 별도로 수집하므로 예상치 못한 결과를 얻을 수 있습니다.

!!! note
    `env_nested_delimiter` 옵션은 선언된 최상위 필드의 이름이나 별칭과 일치하는 변수에
    적용됩니다. 해당 필드의 중첩된 값 안에 있는 알 수 없는 키는 여전히 중첩 모델의
    검증 대상입니다. [알 수 없는 환경 변수](#unknown-environment-variables)를 참조하세요.

예를 들어 다음 환경 변수가 주어졌을 때:
```bash
# your environment
export V0=0
export SUB_MODEL='{"v1": "json-1", "v2": "json-2"}'
export SUB_MODEL__V2=nested-2
export SUB_MODEL__V3=3
export SUB_MODEL__DEEP__V4=v4
```

다음 설정 모델로 불러올 수 있습니다:

```py
from pydantic import BaseModel

from pydantic_settings import BaseSettings, SettingsConfigDict


class DeepSubModel(BaseModel):  # (1)!
    v4: str


class SubModel(BaseModel):  # (2)!
    v1: str
    v2: bytes
    v3: int
    deep: DeepSubModel


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_nested_delimiter='__')

    v0: str
    sub_model: SubModel


print(Settings().model_dump())
"""
{
    'v0': '0',
    'sub_model': {'v1': 'json-1', 'v2': b'nested-2', 'v3': 3, 'deep': {'v4': 'v4'}},
}
"""
```

1. 하위 모델은 `pydantic.BaseModel`을 상속해야 합니다.

2. 하위 모델은 `pydantic.BaseModel`을 상속해야 합니다.

`env_nested_delimiter`는 위와 같이 `model_config`를 통해 설정하거나,
인스턴스화할 때 `_env_nested_delimiter` 키워드 인자를 통해 설정할 수 있습니다.

기본적으로 환경 변수는 `env_nested_delimiter`에 의해 임의로 깊은 중첩 필드로 분할됩니다. `env_nested_max_split` 설정으로
중첩 필드의 깊이를 제한할 수 있습니다. 이것이 특히 유용한 일반적인 사용 사례는 두 수준 깊이의 설정으로,
`env_nested_delimiter`(보통 단일 `_`)가 모델 필드 이름의 부분 문자열일 수 있는 경우입니다.
예를 들면 다음과 같습니다:

```bash
# your environment
export GENERATION_LLM_PROVIDER='anthropic'
export GENERATION_LLM_API_KEY='your-api-key'
export GENERATION_LLM_API_VERSION='2024-03-15'
```

다음 설정 모델로 불러올 수 있습니다:

```py
from pydantic import BaseModel

from pydantic_settings import BaseSettings, SettingsConfigDict


class LLMConfig(BaseModel):
    provider: str = 'openai'
    api_key: str
    api_type: str = 'azure'
    api_version: str = '2023-03-15-preview'


class GenerationConfig(BaseSettings):
    model_config = SettingsConfigDict(
        env_nested_delimiter='_', env_nested_max_split=1, env_prefix='GENERATION_'
    )

    llm: LLMConfig


print(GenerationConfig().model_dump())
"""
{
    'llm': {
        'provider': 'anthropic',
        'api_key': 'your-api-key',
        'api_type': 'azure',
        'api_version': '2024-03-15',
    }
}
"""
```

`env_nested_max_split=1`을 설정하지 않으면 `GENERATION_LLM_API_KEY`가 `llm.api_key` 대신 `llm.api.key`로 구문 분석되어
`ValidationError`가 발생합니다.

중첩된 환경 변수는 최상위 환경 변수 JSON보다 우선합니다
(예: 위 예제에서 `SUB_MODEL__V2`가 `SUB_MODEL`보다 우선합니다).

자체 소스 클래스를 제공하여 복잡한 타입을 채울 수도 있습니다.

```py
import json
import os
from typing import Any

from pydantic.fields import FieldInfo

from pydantic_settings import (
    BaseSettings,
    EnvSettingsSource,
    PydanticBaseSettingsSource,
)


class MyCustomSource(EnvSettingsSource):
    def prepare_field_value(
        self, field_name: str, field: FieldInfo, value: Any, value_is_complex: bool
    ) -> Any:
        if field_name == 'numbers':
            return [int(x) for x in value.split(',')]
        return json.loads(value)


class Settings(BaseSettings):
    numbers: list[int]

    @classmethod
    def settings_customise_sources(
        cls,
        settings_cls: type[BaseSettings],
        init_settings: PydanticBaseSettingsSource,
        env_settings: PydanticBaseSettingsSource,
        dotenv_settings: PydanticBaseSettingsSource,
        file_secret_settings: PydanticBaseSettingsSource,
    ) -> tuple[PydanticBaseSettingsSource, ...]:
        return (MyCustomSource(settings_cls),)


os.environ['numbers'] = '1,2,3'
print(Settings().model_dump())
#> {'numbers': [1, 2, 3]}
```

### JSON 구문 분석 비활성화하기

pydantic-settings는 기본적으로 환경 변수의 복잡한 타입을 JSON 문자열로 구문 분석합니다. 즉 유효한 JSON이 아닌
값은 [`SettingsError`](https://docs.pydantic.dev/2.14/api/pydantic_settings/#pydantic_settings.SettingsError)를 발생시킵니다:

```py
import os

from pydantic_settings import BaseSettings, SettingsError


class Settings(BaseSettings):
    numbers: list[int]


os.environ['numbers'] = '1,2,3'
try:
    Settings()
except SettingsError as e:
    print(e)
    #> error parsing value for field "numbers" from source "EnvSettingsSource"
```

필드에 대해 이 동작을 비활성화하고 자체 검증기에서 값을 구문 분석하려면, 필드에
[`NoDecode`](https://docs.pydantic.dev/2.14/api/pydantic_settings/#pydantic_settings.NoDecode) 어노테이션을 지정할 수 있습니다:

```py
import os
from typing import Annotated

from pydantic import field_validator

from pydantic_settings import BaseSettings, NoDecode


class Settings(BaseSettings):
    numbers: Annotated[list[int], NoDecode]  # (1)!

    @field_validator('numbers', mode='before')
    @classmethod
    def decode_numbers(cls, v: str) -> list[int]:
        return [int(x) for x in v.split(',')]


os.environ['numbers'] = '1,2,3'
print(Settings().model_dump())
#> {'numbers': [1, 2, 3]}
```

1. `NoDecode` 어노테이션은 `numbers` 필드의 JSON 구문 분석을 비활성화합니다. 값을 구문 분석하기 위해
   `decode_numbers` 필드 검증기가 호출됩니다.

여러 필드에서 같은 구문 분석을 재사용하려면, 하나의 어노테이션된 타입에서 `NoDecode`를
[`BeforeValidator`](https://docs.pydantic.dev/latest/concepts/validators/#annotated-validators)와 결합하세요.
이는 CORS 오리진이나 허용된 호스트 등에 대해 쉼표로 구분된 값을 받는 일반적인
방법입니다:

```py
import os
from typing import Annotated, Any

from pydantic import BeforeValidator

from pydantic_settings import BaseSettings, NoDecode


def split_comma(value: Any) -> Any:
    if isinstance(value, str):
        return [item.strip() for item in value.split(',')]
    return value


CommaSeparated = Annotated[list[str], NoDecode, BeforeValidator(split_comma)]


class Settings(BaseSettings):
    cors_origins: CommaSeparated = []
    trusted_hosts: CommaSeparated = []


os.environ['cors_origins'] = 'https://a.com, https://b.com'
os.environ['trusted_hosts'] = 'a.internal'
print(Settings().model_dump())
"""
{'cors_origins': ['https://a.com', 'https://b.com'], 'trusted_hosts': ['a.internal']}
"""
```

`enable_decoding` 설정을 `False`로 지정하여 모든 필드의 JSON 구문 분석을 비활성화할 수도 있습니다:

```py
import os

from pydantic import field_validator

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(enable_decoding=False)

    numbers: list[int]

    @field_validator('numbers', mode='before')
    @classmethod
    def decode_numbers(cls, v: str) -> list[int]:
        return [int(x) for x in v.split(',')]


os.environ['numbers'] = '1,2,3'
print(Settings().model_dump())
#> {'numbers': [1, 2, 3]}
```

필드에 [`ForceDecode`](https://docs.pydantic.dev/2.14/api/pydantic_settings/#pydantic_settings.ForceDecode) 어노테이션을 지정하여 JSON 구문 분석을 강제할 수 있습니다.
이는 `enable_decoding` 설정을 우회합니다:

```py
import os
from typing import Annotated

from pydantic import field_validator

from pydantic_settings import BaseSettings, ForceDecode, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(enable_decoding=False)

    numbers: Annotated[list[int], ForceDecode]
    numbers1: list[int]  # (1)!

    @field_validator('numbers1', mode='before')
    @classmethod
    def decode_numbers1(cls, v: str) -> list[int]:
        return [int(x) for x in v.split(',')]


os.environ['numbers'] = '["1","2","3"]'
os.environ['numbers1'] = '1,2,3'
print(Settings().model_dump())
#> {'numbers': [1, 2, 3], 'numbers1': [1, 2, 3]}
```

1. `numbers1` 필드에는 `ForceDecode` 어노테이션이 없으므로 JSON으로 구문 분석되지 않으며,
   값을 구문 분석하려면 사용자 정의 검증기를 제공해야 합니다.

## 중첩 모델 기본값의 부분 업데이트

기본적으로 Pydantic settings는 중첩 모델의 기본 객체에 대한 부분 업데이트를 허용하지 않습니다. 이 동작은
`nested_model_default_partial_update` 플래그를 `True`로 설정하여 재정의할 수 있으며, 그러면 중첩 모델 기본 객체의 필드에
대한 부분 업데이트가 허용됩니다.

```py
import os

from pydantic import BaseModel

from pydantic_settings import BaseSettings, SettingsConfigDict


class SubModel(BaseModel):
    val: int = 0
    flag: bool = False


class SettingsPartialUpdate(BaseSettings):
    model_config = SettingsConfigDict(
        env_nested_delimiter='__', nested_model_default_partial_update=True
    )

    nested_model: SubModel = SubModel(val=1)


class SettingsNoPartialUpdate(BaseSettings):
    model_config = SettingsConfigDict(
        env_nested_delimiter='__', nested_model_default_partial_update=False
    )

    nested_model: SubModel = SubModel(val=1)


# Apply a partial update to the default object using environment variables
os.environ['NESTED_MODEL__FLAG'] = 'True'

# When partial update is enabled, the existing SubModel instance is updated
# with nested_model.flag=True change
assert SettingsPartialUpdate().model_dump() == {
    'nested_model': {'val': 1, 'flag': True}
}

# When partial update is disabled, a new SubModel instance is instantiated
# with nested_model.flag=True change
assert SettingsNoPartialUpdate().model_dump() == {
    'nested_model': {'val': 0, 'flag': True}
}
```

## Dotenv(.env) 지원 {#dotenv-env-support}

Dotenv 파일(일반적으로 `.env`라는 이름)은 플랫폼에 독립적인 방식으로 환경 변수를 쉽게 사용할 수 있게 해 주는
일반적인 패턴입니다.

dotenv 파일은 모든 환경 변수와 같은 일반 원칙을 따르며, 다음과 같은 모습입니다:

```bash title=".env"
# ignore comment
ENVIRONMENT="production"
REDIS_ADDRESS=localhost:6379
MEANING_OF_LIFE=42
MY_VAR='Hello world'
```

`.env` 파일을 변수로 채우고 나면, *pydantic*은 두 가지 방법으로 이를 불러올 수 있습니다:

1. `BaseSettings` 클래스의 `model_config`에 `env_file`(OS의 기본 인코딩을 원하지 않는다면 `env_file_encoding`도)을
설정하기:
   ````py hl_lines="4 5"
   from pydantic_settings import BaseSettings, SettingsConfigDict


   class Settings(BaseSettings):
       model_config = SettingsConfigDict(env_file='.env', env_file_encoding='utf-8')
   ````
2. `_env_file` 키워드 인자(필요한 경우 `_env_file_encoding`도)로 `BaseSettings` 파생 클래스를
인스턴스화하기:
   ````py hl_lines="8"
   from pydantic_settings import BaseSettings, SettingsConfigDict


   class Settings(BaseSettings):
       model_config = SettingsConfigDict(env_file='.env', env_file_encoding='utf-8')


   settings = Settings(_env_file='prod.env', _env_file_encoding='utf-8')
   ````
어느 경우든 전달된 인자의 값은 절대 경로이거나 현재 작업 디렉터리에 상대적인 유효한 경로 또는 파일 이름일 수
있습니다. 그다음부터는 *pydantic*이 변수를 불러오고 검증하는 모든 것을
처리합니다.

!!! note
    `env_file`에 파일 이름을 지정하면 Pydantic은 현재 작업 디렉터리만 확인하고
    부모 디렉터리에서는 `.env` 파일을 확인하지 않습니다. 현재 작업 디렉터리에서 **위로** 몇 단계의
    디렉터리도 확인해야 하는지 `env_file_depth`에 설정하세요:

    ```py
    from pydantic_settings import BaseSettings, SettingsConfigDict


    class Settings(BaseSettings):
        model_config = SettingsConfigDict(env_file='.env', env_file_depth=2)
    ```

    이는 현재 작업 디렉터리에서 파일을 찾지 못한 경우에만 사용되며, 상대 경로에만 적용됩니다.
    인스턴스화할 때 `_env_file_depth` 키워드 인자를 통해서도 설정할 수 있습니다.

!!! tip
    명명된 파이프(FIFO)도 dotenv 파일로 지원됩니다. 이는 시크릿을 디스크에 쓰지 않고 필요할 때 제공하기 위해
    `.env` 파일을 명명된 파이프로 마운트하는
    [1Password Environments](https://developer.1password.com/docs/environments) 같은 도구에 유용합니다.

dotenv 파일을 사용할 때도 *pydantic*은 dotenv 파일뿐 아니라 환경 변수도 읽으며,
**환경 변수는 항상 dotenv 파일에서 불러온 값보다 우선합니다**.

인스턴스화할 때 `_env_file` 키워드 인자를 통해 파일 경로를 전달하면(방법 2) `model_config` 클래스에 설정된 값(있는 경우)을
재정의합니다. 위의 코드 조각을 함께 사용하면 `prod.env`가 불러와지고 `.env`는
무시됩니다.

여러 dotenv 파일을 불러와야 한다면 여러 파일 경로를 튜플이나 리스트로 전달할 수 있습니다. 파일은 순서대로
불러와지며, 각 파일은 이전 파일을 재정의합니다.

```py
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        # `.env.prod` takes priority over `.env`
        env_file=('.env', '.env.prod')
    )
```

키워드 인자 재정의를 사용하여, 인스턴스화 키워드 인자로 `None`을 전달함으로써(예: `settings = Settings(_env_file=None)`)
(`model_config` 클래스에 파일이 설정되어 있더라도) Pydantic이 어떤 파일도 불러오지 않게 할 수도 있습니다.

파일을 구문 분석하는 데 python-dotenv가 사용되므로 `export` 같은 bash와 유사한 의미론을 사용할 수 있으며,
(OS와 환경에 따라) dotenv 파일을 `source`와 함께 사용할 수도 있습니다.
자세한 내용은 [python-dotenv 문서](https://saurabh-kumar.com/python-dotenv/#usages)를 참조하세요.

Pydantic settings는 dotenv 파일의 경우 `extra` 설정을 고려합니다. 즉 `model_config`에 `extra=forbid`(*기본값*)를 설정하고
dotenv 파일에 설정 모델에 정의되지 않은 필드에 대한 항목이 있으면,
설정을 생성할 때 `ValidationError`가 발생합니다.

이 동작은 두 가지 추가 대안 모드를 지원하는 `dotenv_filtering` 설정을 사용하여 사용자 정의할 수 있습니다:
- `'match_prefix'`: 접두사와 일치하는 변수만 모델에 전달됩니다. `env_prefix`와 함께 사용하여 단일 dotenv 파일의 "범위"를 특정 모델로 한정할 때 유용합니다.
- `'only_existing'`: 해당하는 필드가 있는 변수만 모델에 전달됩니다. 이 옵션을 사용하면 dotenv 설정 소스가 env 설정 소스처럼 동작합니다.

pydantic 1.x BaseSettings와의 호환성을 위해서는 `extra=ignore`를 사용해야 합니다:
```py
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file='.env', extra='ignore')
```


!!! note
    `dotenv_filtering`을 사용하지 않는 한, Pydantic settings는 모델의 `env_prefix`에 관계없이 dotenv 파일의 모든 값을 불러와 모델에 전달합니다.
    따라서 dotenv 파일에 추가 값을 제공하면, `env_prefix`로 시작하든 아니든
    `ValidationError`가 발생합니다.

    여기에는 한 가지 예외가 있습니다. `env_prefix`가 설정되어 있을 때, 이름이 필드 이름과 일치하는 *접두사 없는* dotenv 항목은
    추가 값으로 취급되지 않고 조용히 건너뜁니다. 예를 들어 `env_prefix='app_'`와 `debug` 필드가 있을 때,
    dotenv 파일의 `debug=...` 줄은 `debug`를 채우지도 않고(`app_debug`만 채웁니다) `ValidationError`를
    발생시키지도 않으며, 단순히 무시됩니다. 이러한 비대칭은 의외일 수 있습니다. `foo=...`처럼
    *일치하지 않는* 접두사 없는 항목은 기본값 `extra='forbid'`에서 `ValidationError`를
    **발생시키기** 때문입니다.

## 명령줄 지원 {#command-line-support}

Pydantic settings는 통합된 CLI 지원을 제공하여 Pydantic 모델을 사용해 CLI 애플리케이션을 쉽고 빠르게 정의할 수 있게
해 줍니다. Pydantic settings CLI에는 두 가지 주요 사용 사례가 있습니다:

1. CLI를 사용하여 Pydantic 모델의 필드를 재정의하는 경우.
2. Pydantic 모델을 사용하여 CLI를 정의하는 경우.

기본적으로 경험은 사용 사례 #1에 맞춰져 있으며 [환경 변수 구문 분석](#parsing-environment-variable-values)에서 확립한 기반
위에 구축됩니다. 사용 사례가 주로 #2에 해당한다면, [CLI 애플리케이션 만들기](#creating-cli-applications)의 끝에 설명된
대부분의 기본값을 활성화하는 것이 좋을 것입니다.

### 기본 사항

시작하기 위해 [환경 변수 구문 분석](#parsing-environment-variable-values)에서 제시한 예제를 Pydantic settings CLI를 사용하여
다시 살펴보겠습니다:

```py
import sys

from pydantic import BaseModel

from pydantic_settings import BaseSettings, SettingsConfigDict


class DeepSubModel(BaseModel):
    v4: str


class SubModel(BaseModel):
    v1: str
    v2: bytes
    v3: int
    deep: DeepSubModel


class Settings(BaseSettings):
    model_config = SettingsConfigDict(cli_parse_args=True)

    v0: str
    sub_model: SubModel


sys.argv = [
    'example.py',
    '--v0=0',
    '--sub_model={"v1": "json-1", "v2": "json-2"}',
    '--sub_model.v2=nested-2',
    '--sub_model.v3=3',
    '--sub_model.deep.v4=v4',
]

print(Settings().model_dump())
"""
{
    'v0': '0',
    'sub_model': {'v1': 'json-1', 'v2': b'nested-2', 'v3': 3, 'deep': {'v4': 'v4'}},
}
"""
```

CLI 구문 분석을 활성화하려면 `cli_parse_args` 플래그를 유효한 값으로 설정하기만 하면 되며, 이는 `argparse`에 정의된 것과
비슷한 의미를 유지합니다.

[우선순위 값을 사용자 정의](#customise-settings-sources)하지 않는 한, CLI 설정 소스는 기본적으로 [**최상위 소스**](#field-value-priority)라는
점에 유의하세요:

```py
import os
import sys

from pydantic_settings import (
    BaseSettings,
    CliSettingsSource,
    PydanticBaseSettingsSource,
)


class Settings(BaseSettings):
    my_foo: str

    @classmethod
    def settings_customise_sources(
        cls,
        settings_cls: type[BaseSettings],
        init_settings: PydanticBaseSettingsSource,
        env_settings: PydanticBaseSettingsSource,
        dotenv_settings: PydanticBaseSettingsSource,
        file_secret_settings: PydanticBaseSettingsSource,
    ) -> tuple[PydanticBaseSettingsSource, ...]:
        return env_settings, CliSettingsSource(settings_cls, cli_parse_args=True)


os.environ['MY_FOO'] = 'from environment'

sys.argv = ['example.py', '--my_foo=from cli']

print(Settings().model_dump())
#> {'my_foo': 'from environment'}
```

#### 리스트

리스트의 CLI 인자 구문 분석은 아래 세 가지 스타일을 섞어 사용하는 것을 지원합니다:

  * JSON 스타일 `--field='[1,2]'`
  * Argparse 스타일 `--field 1 --field 2`
  * 간편 스타일 `--field=1,2`

빈 리스트를 전달하려면 JSON 스타일 `--field='[]'`를 사용하세요. 빈 배열은 다른 리스트 인자와 섞이면 아무 항목도 추가하지 않습니다.

```py
import sys

from pydantic_settings import BaseSettings


class Settings(BaseSettings, cli_parse_args=True):
    my_list: list[int]


sys.argv = ['example.py', '--my_list', '[1,2]']
print(Settings().model_dump())
#> {'my_list': [1, 2]}

sys.argv = ['example.py', '--my_list', '1', '--my_list', '2']
print(Settings().model_dump())
#> {'my_list': [1, 2]}

sys.argv = ['example.py', '--my_list', '1,2']
print(Settings().model_dump())
#> {'my_list': [1, 2]}

sys.argv = ['example.py', '--my_list', '[]']
print(Settings().model_dump())
#> {'my_list': []}

sys.argv = ['example.py', '--my_list', '[]', '--my_list', '3']
print(Settings().model_dump())
#> {'my_list': [3]}
```

#### 딕셔너리

딕셔너리의 CLI 인자 구문 분석은 아래 두 가지 스타일을 섞어 사용하는 것을 지원합니다:

  * JSON 스타일 `--field='{"k1": 1, "k2": 2}'`
  * 환경 변수 스타일 `--field k1=1 --field k2=2`

이들은 리스트 형태와도 함께 사용할 수 있습니다. 예:

  * `--field k1=1,k2=2 --field k3=3 --field '{"k4": 4}'` 등.

```py
import sys

from pydantic_settings import BaseSettings


class Settings(BaseSettings, cli_parse_args=True):
    my_dict: dict[str, int]


sys.argv = ['example.py', '--my_dict', '{"k1":1,"k2":2}']
print(Settings().model_dump())
#> {'my_dict': {'k1': 1, 'k2': 2}}

sys.argv = ['example.py', '--my_dict', 'k1=1', '--my_dict', 'k2=2']
print(Settings().model_dump())
#> {'my_dict': {'k1': 1, 'k2': 2}}
```

#### 리터럴과 열거형

리터럴과 열거형의 CLI 인자 구문 분석은 CLI 선택지로 변환됩니다.

```py
import sys
from enum import IntEnum
from typing import Literal

from pydantic_settings import BaseSettings


class Fruit(IntEnum):
    pear = 0
    kiwi = 1
    lime = 2


class Settings(BaseSettings, cli_parse_args=True):
    fruit: Fruit
    pet: Literal['dog', 'cat', 'bird']


sys.argv = ['example.py', '--fruit', 'lime', '--pet', 'cat']
print(Settings().model_dump())
#> {'fruit': <Fruit.lime: 2>, 'pet': 'cat'}
```

#### 별칭

Pydantic 필드 별칭은 CLI 인자 별칭으로 추가됩니다. 길이가 1인 별칭은 짧은 옵션으로 변환됩니다.

```py
import sys

from pydantic import AliasChoices, AliasPath, Field

from pydantic_settings import BaseSettings


class User(BaseSettings, cli_parse_args=True):
    first_name: str = Field(
        validation_alias=AliasChoices('f', 'fname', AliasPath('fullname', 0))
    )
    last_name: str = Field(
        validation_alias=AliasChoices('l', 'lname', AliasPath('fullname', 1))
    )


sys.argv = ['example.py', '--fname', 'John', '--lname', 'Doe']
print(User().model_dump())
#> {'first_name': 'John', 'last_name': 'Doe'}

sys.argv = ['example.py', '-f', 'John', '-l', 'Doe']
print(User().model_dump())
#> {'first_name': 'John', 'last_name': 'Doe'}

sys.argv = ['example.py', '--fullname', 'John,Doe']
print(User().model_dump())
#> {'first_name': 'John', 'last_name': 'Doe'}

sys.argv = ['example.py', '--fullname', 'John', '--lname', 'Doe']
print(User().model_dump())
#> {'first_name': 'John', 'last_name': 'Doe'}
```

### 가변 이름 있는 옵션

컬렉션 필드는 기본적으로 반복 옵션입니다(`--param a --param b`). 이는 `tuple`, `frozenset`, `deque`,
`OrderedDict` 같은 서브클래스를 포함하여 모든 `Sequence`, `Set`, `Mapping` 타입에 해당합니다.
`str`, `bytes`, `bytearray`도 시퀀스이지만 단일 값을 받습니다.
단일 옵션 뒤의 나머지 값을 모두 받으려면(`--param a b c`) 컬렉션 필드를 `CliVariadicArg`로
감싸세요.

옵션을 반복하면 이전 값이 **대체됩니다**(`--param a b --param c`는 `['c']`가 됩니다). 이는
`action=append`와 반대입니다. `nargs='*'`는 탐욕적입니다. 다음 옵션 플래그가 나올 때까지 값을 소비하므로,
뒤따르는 하위 명령 이름이 삼켜질 수 있습니다.

`CliVariadicArg`는 `AliasPath` 필드에서 무시되며, 이러한 필드는 여전히 `action=append`를 사용합니다.

### 하위 명령과 위치 인자

하위 명령과 위치 인자는 `CliSubCommand`와 `CliPositionalArg` 어노테이션을 사용하여 표현합니다. 하위 명령 어노테이션은
필수 필드(즉 기본값이 없는 필드)에만 적용할 수 있습니다.
또한 하위 명령은 pydantic `BaseModel`이나 pydantic.dataclasses `dataclass`에서 파생된 유효한 타입이어야
합니다.

구문 분석된 하위 명령은 `get_subcommand` 유틸리티 함수를 사용하여 모델 인스턴스에서 가져올 수 있습니다. 하위 명령이 필수가
아니라면, `is_required` 플래그를 `False`로 설정하여 하위 명령을 찾지 못했을 때 에러가 발생하지 않게 하세요.

!!! note
    CLI 설정 하위 명령은 모델당 하나의 서브파서로 제한됩니다. 다시 말해 모델의 모든 하위 명령은
    단일 서브파서 아래에 묶이며, 각각 자체 하위 명령 집합을 가진 여러 서브파서를
    허용하지 않습니다. 서브파서에 대한 자세한 내용은 [argparse
    하위 명령](https://docs.python.org/3/library/argparse.html#sub-commands)을 참조하세요.

!!! note
    `CliSubCommand`와 `CliPositionalArg`는 항상 대소문자를 구분합니다.

```py
import sys

from pydantic import BaseModel

from pydantic_settings import (
    BaseSettings,
    CliPositionalArg,
    CliSubCommand,
    SettingsError,
    get_subcommand,
)


class Init(BaseModel):
    directory: CliPositionalArg[str]


class Clone(BaseModel):
    repository: CliPositionalArg[str]
    directory: CliPositionalArg[str]


class Git(BaseSettings, cli_parse_args=True, cli_exit_on_error=False):
    clone: CliSubCommand[Clone]
    init: CliSubCommand[Init]


# Run without subcommands
sys.argv = ['example.py']
cmd = Git()
assert cmd.model_dump() == {'clone': None, 'init': None}

try:
    # Will raise an error since no subcommand was provided
    get_subcommand(cmd).model_dump()
except SettingsError as err:
    assert str(err) == 'Error: CLI subcommand is required {clone, init}'

# Will not raise an error since subcommand is not required
assert get_subcommand(cmd, is_required=False) is None


# Run the clone subcommand
sys.argv = ['example.py', 'clone', 'repo', 'dest']
cmd = Git()
assert cmd.model_dump() == {
    'clone': {'repository': 'repo', 'directory': 'dest'},
    'init': None,
}

# Returns the subcommand model instance (in this case, 'clone')
assert get_subcommand(cmd).model_dump() == {
    'directory': 'dest',
    'repository': 'repo',
}
```

`CliSubCommand`와 `CliPositionalArg` 어노테이션은 유니언 연산과 별칭도 지원합니다. Pydantic 모델의 유니언의 경우,
검증 중에 발생할 수 있는 [미묘한 차이](https://docs.pydantic.dev/latest/concepts/unions/)를 기억하는 것이 중요합니다.
구체적으로, 내용이 동일한 하위 명령의 유니언의 경우 복잡한 문제를 피하기 위해 별도의 `CliSubCommand` 필드로
나누는 것이 좋습니다. 마지막으로, 유니언에서 파생된 하위 명령 이름은 Pydantic 모델 클래스 자체의
이름이 됩니다.

`CliSubCommand`나 `CliPositionalArg` 필드에 별칭을 지정할 때는 단일 별칭만 지정할 수 있습니다. 유니언이 아닌 하위 명령의
경우 별칭을 지정하면 표시되는 도움말 텍스트와 하위 명령 이름이 변경됩니다. 반대로 유니언 하위 명령의 경우
별칭을 지정해도 CLI 설정 소스의 관점에서는 실질적인 효과가 없습니다. 마지막으로 위치 인자의 경우
별칭을 지정하면 필드에 대해 표시되는 CLI 도움말 텍스트가 변경됩니다.

```py
import sys
from typing import Union

from pydantic import BaseModel, Field

from pydantic_settings import (
    BaseSettings,
    CliPositionalArg,
    CliSubCommand,
    get_subcommand,
)


class Alpha(BaseModel):
    """Apha Help"""

    cmd_alpha: CliPositionalArg[str] = Field(alias='alpha-cmd')


class Beta(BaseModel):
    """Beta Help"""

    opt_beta: str = Field(alias='opt-beta')


class Gamma(BaseModel):
    """Gamma Help"""

    opt_gamma: str = Field(alias='opt-gamma')


class Root(BaseSettings, cli_parse_args=True, cli_exit_on_error=False):
    alpha_or_beta: CliSubCommand[Union[Alpha, Beta]] = Field(alias='alpha-or-beta-cmd')
    gamma: CliSubCommand[Gamma] = Field(alias='gamma-cmd')


sys.argv = ['example.py', 'Alpha', 'hello']
assert get_subcommand(Root()).model_dump() == {'cmd_alpha': 'hello'}

sys.argv = ['example.py', 'Beta', '--opt-beta=hey']
assert get_subcommand(Root()).model_dump() == {'opt_beta': 'hey'}

sys.argv = ['example.py', 'gamma-cmd', '--opt-gamma=hi']
assert get_subcommand(Root()).model_dump() == {'opt_gamma': 'hi'}
```

### CLI 애플리케이션 만들기

`CliApp` 클래스는 Pydantic `BaseSettings`, `BaseModel`, `pydantic.dataclasses.dataclass`를 CLI 애플리케이션으로 실행하는 데
사용할 수 있는 두 가지 유틸리티 메서드 `CliApp.run`과 `CliApp.run_subcommand`를 제공합니다. 이 메서드들은 주로 모델과
연관된 `cli_cmd` 메서드를 실행하기 위한 구조를 제공합니다.

`CliApp.run`은 구문 분석할 `cli_args`를 직접 제공하는 데 사용할 수 있으며, 인스턴스화 후에 (정의되어 있다면) 모델의
`cli_cmd` 메서드를 실행합니다:

```py
from pydantic_settings import BaseSettings, CliApp


class Settings(BaseSettings):
    this_foo: str

    def cli_cmd(self) -> None:
        # Print the parsed data
        print(self.model_dump())
        #> {'this_foo': 'is such a foo'}

        # Update the parsed data showing cli_cmd ran
        self.this_foo = 'ran the foo cli cmd'


s = CliApp.run(Settings, cli_args=['--this_foo', 'is such a foo'])
print(s.model_dump())
#> {'this_foo': 'ran the foo cli cmd'}
```

마찬가지로 `CliApp.run_subcommand`는 재귀적인 방식으로 하위 명령의 `cli_cmd` 메서드를 실행하는 데 사용할 수 있습니다:

```py
from pydantic import BaseModel

from pydantic_settings import CliApp, CliPositionalArg, CliSubCommand


class Init(BaseModel):
    directory: CliPositionalArg[str]

    def cli_cmd(self) -> None:
        print(f'git init "{self.directory}"')
        #> git init "dir"
        self.directory = 'ran the git init cli cmd'


class Clone(BaseModel):
    repository: CliPositionalArg[str]
    directory: CliPositionalArg[str]

    def cli_cmd(self) -> None:
        print(f'git clone from "{self.repository}" into "{self.directory}"')
        self.directory = 'ran the clone cli cmd'


class Git(BaseModel):
    clone: CliSubCommand[Clone]
    init: CliSubCommand[Init]

    def cli_cmd(self) -> None:
        CliApp.run_subcommand(self)


cmd = CliApp.run(Git, cli_args=['init', 'dir'])
assert cmd.model_dump() == {
    'clone': None,
    'init': {'directory': 'ran the git init cli cmd'},
}
```

!!! note
    `CliApp.run`과 달리 `CliApp.run_subcommand`에서는 하위 명령 모델에 `cli_cmd` 메서드가 정의되어 있어야 합니다.

`BaseModel`과 `pydantic.dataclasses.dataclass` 타입의 경우, `CliApp.run`은 내부적으로 다음
`BaseSettings` 설정 기본값을 사용합니다:

* `nested_model_default_partial_update=True`
* `case_sensitive=True`
* `cli_hide_none_type=True`
* `cli_avoid_json=True`
* `cli_enforce_required=True`
* `cli_implicit_flags=True`
* `cli_kebab_case=True`

#### 비동기 명령

Pydantic settings는 `CliApp.run`과 `CliApp.run_subcommand`를 통해 비동기 CLI 명령을 실행하는 것을 지원합니다. 이 기능을 사용하면 (하위 명령을 포함한) Pydantic 모델 안에 async def 메서드를 정의하고 동기 메서드와 똑같이 실행할 수 있습니다. 구체적으로:

1. 비동기 메서드 지원: 이제 cli_cmd나 유사한 CLI 진입점 메서드를 async def로 표시하고 CliApp이 실행하게 할 수 있습니다.
2. 하위 명령도 비동기일 수 있음: 중첩된 CLI 하위 명령이 있다면, 최종(가장 낮은 수준) 하위 명령 메서드도 마찬가지로 비동기일 수 있습니다.
3. 비동기 메서드는 최종 하위 명령으로 제한: 추가 스레드와 이벤트 루프가 생성될 수 있으므로 부모 명령을 비동기로 정의하는 것은 권장하지 않습니다. 최상의 성능을 얻고 불필요한 리소스 사용을 피하려면 가장 깊은(자식) 하위 명령만 async def로 구현하세요.

아래는 비동기 최상위 명령을 보여 주는 간단한 예제입니다:

```py
from pydantic_settings import BaseSettings, CliApp


class AsyncSettings(BaseSettings):
    async def cli_cmd(self) -> None:
        print('Hello from an async CLI method!')
        #> Hello from an async CLI method!


# If an event loop is already running, a new thread will be used;
# otherwise, asyncio.run() is used to execute this async method.
assert CliApp.run(AsyncSettings, cli_args=[]).model_dump() == {}
```

#### 비동기 하위 명령

위에서 언급했듯이 하위 명령도 async로 정의할 수 있습니다. 다만 부모 명령에서 불필요하게 새 스레드와 이벤트 루프가 생성되는 것을 피하기 위해 리프(가장 낮은 수준) 하위 명령에만 그렇게 하세요:

```py
from pydantic import BaseModel

from pydantic_settings import (
    BaseSettings,
    CliApp,
    CliPositionalArg,
    CliSubCommand,
)


class Clone(BaseModel):
    repository: CliPositionalArg[str]
    directory: CliPositionalArg[str]

    async def cli_cmd(self) -> None:
        # Perform async tasks here, e.g. network or I/O operations
        print(f'Cloning async from "{self.repository}" into "{self.directory}"')
        #> Cloning async from "repo" into "dir"


class Git(BaseSettings):
    clone: CliSubCommand[Clone]

    def cli_cmd(self) -> None:
        # Run the final subcommand (clone/init). It is recommended to define async methods only at the deepest level.
        CliApp.run_subcommand(self)


assert CliApp.run(Git, cli_args=['clone', 'repo', 'dir']).model_dump() == {
    'clone': {'repository': 'repo', 'directory': 'dir'}
}
```

비동기 cli_cmd가 있는 하위 명령을 실행할 때, Pydantic settings는 현재 스레드에 이미 활성 이벤트 루프가 있는지 자동으로 감지합니다. 있다면 충돌을 피하기 위해 비동기 명령을 새 스레드에서 실행합니다. 그렇지 않으면 현재 스레드에서 asyncio.run()을 사용합니다. 이러한 처리 덕분에 추가적인 수동 설정 없이도 비동기 하위 명령이 "그냥 동작"합니다.

#### 도움말 출력하기

도움말을 출력하거나 형식을 지정하는 데 `print_help`와 `format_help` 메서드를 사용할 수 있습니다.

```python
from pydantic_settings import BaseSettings, CliApp


class Settings(BaseSettings, cli_prog_name='example'):

    def cli_cmd(self) -> None:
        # Will print help for the current command or subcommand instance.
        CliApp.print_help(self)

        # Will return formatted help for the current command or subcommand instance.
        CliApp.format_help(self)


CliApp.run(Settings, cli_args=[])
"""
usage: example [-h]

options:
  -h, --help  show this help message and exit
"""

# You can also print or format help on the class itself.
print(CliApp.format_help(Settings))
"""
usage: example [-h]

options:
  -h, --help  show this help message and exit
"""
```

#### 인자 직렬화하기

인스턴스화된 Pydantic 모델은 `CliApp.serialize` 메서드를 사용하여 CLI 인자로 직렬화할 수 있습니다. 직렬화 스타일은 `list_style`, `dict_style`, `positionals_first` 플래그를 사용하여 제어할 수 있습니다.

```py
from pydantic import BaseModel

from pydantic_settings import CliApp, CliPositionalArg


class Nested(BaseModel):
    that: dict[str, int]


class Settings(BaseModel):
    positional_arg: CliPositionalArg[str]
    this: list[str]
    nested: Nested


settings = Settings(
    positional_arg='arg', this=['hello', 'world'], nested=Nested(that={'a': 1, 'b': 2})
)

print(CliApp.serialize(settings))
#> ['--this', '["hello", "world"]', '--nested.that', '{"a": 1, "b": 2}', 'arg']

print(CliApp.serialize(settings, positionals_first=True))
#> ['arg', '--this', '["hello", "world"]', '--nested.that', '{"a": 1, "b": 2}']

print(CliApp.serialize(settings, list_style='lazy'))
#> ['--this', 'hello,world', '--nested.that', '{"a": 1, "b": 2}', 'arg']

print(CliApp.serialize(settings, list_style='argparse'))
#> ['--this', 'hello', '--this', 'world', '--nested.that', '{"a": 1, "b": 2}', 'arg']

print(CliApp.serialize(settings, dict_style='env'))
"""
['--this', '["hello", "world"]', '--nested.that', 'a=1', '--nested.that', 'b=2', 'arg']
"""
```

### 상호 배타적 그룹

`CliMutuallyExclusiveGroup` 클래스를 상속하여 CLI 상호 배타적 그룹을 만들 수 있습니다.

!!! note
    `CliMutuallyExclusiveGroup`은 유니언에서 사용하거나 중첩 모델을 포함할 수 없습니다.

```py
from typing import Optional

from pydantic import BaseModel

from pydantic_settings import CliApp, CliMutuallyExclusiveGroup, SettingsError


class Circle(CliMutuallyExclusiveGroup):
    radius: Optional[float] = None
    diameter: Optional[float] = None
    perimeter: Optional[float] = None


class Settings(BaseModel):
    circle: Circle


try:
    CliApp.run(
        Settings,
        cli_args=['--circle.radius=1', '--circle.diameter=2'],
        cli_exit_on_error=False,
    )
except SettingsError as e:
    print(e)
    """
    error parsing CLI: argument --circle.diameter: not allowed with argument --circle.radius
    """
```

### CLI 경험 사용자 정의하기

아래 플래그를 사용하여 필요에 맞게 CLI 경험을 사용자 정의할 수 있습니다.

#### 표시되는 프로그램 이름 변경하기

`cli_prog_name`을 설정하여 도움말 텍스트의 사용법에 표시되는 기본 프로그램 이름을 변경합니다. 기본적으로 argparse와
마찬가지로 `sys.argv[0]`에서 현재 실행 중인 프로그램의 이름을 가져옵니다.

```py
import sys

from pydantic_settings import BaseSettings


class Settings(BaseSettings, cli_parse_args=True, cli_prog_name='appdantic'):
    pass


try:
    sys.argv = ['example.py', '--help']
    Settings()
except SystemExit as e:
    print(e)
    #> 0
"""
usage: appdantic [-h]

options:
  -h, --help  show this help message and exit
"""
```

#### CLI 불리언 플래그

`cli_implicit_flags` 설정을 사용하여 불리언 필드가 기본적으로 명시적이어야 하는지 암묵적이어야 하는지 변경합니다. 기본적으로
불리언 필드는 "명시적"이며, 이는 CLI에서 `--flag=True`처럼 불리언 값을 명시적으로 제공해야 한다는 의미입니다.
반대로 "암묵적"인 불리언 필드는 `--flag,--no-flag`처럼 플래그 자체에서 값을 도출하므로,
명시적인 값을 전달할 필요가 없습니다.

추가로, 필요한 경우 더 세밀한 제어를 위해 제공되는 `CliImplicitFlag`와 `CliExplicitFlag` 어노테이션을 사용할 수
있습니다.

```py
from pydantic_settings import BaseSettings, CliExplicitFlag, CliImplicitFlag


class ExplicitSettings(BaseSettings, cli_parse_args=True):
    """Boolean fields are explicit by default."""

    explicit_req: bool
    """
    --explicit_req bool   (required)
    """

    explicit_opt: bool = False
    """
    --explicit_opt bool   (default: False)
    """

    # Booleans are explicit by default, so must override implicit flags with annotation
    implicit_req: CliImplicitFlag[bool]
    """
    --implicit_req, --no-implicit_req (required)
    """

    implicit_opt: CliImplicitFlag[bool] = False
    """
    --implicit_opt, --no-implicit_opt (default: False)
    """


class ImplicitSettings(BaseSettings, cli_parse_args=True, cli_implicit_flags=True):
    """With cli_implicit_flags=True, boolean fields are implicit by default."""

    # Booleans are implicit by default, so must override explicit flags with annotation
    explicit_req: CliExplicitFlag[bool]
    """
    --explicit_req bool   (required)
    """

    explicit_opt: CliExplicitFlag[bool] = False
    """
    --explicit_opt bool   (default: False)
    """

    implicit_req: bool
    """
    --implicit_req, --no-implicit_req (required)
    """

    implicit_opt: bool = False
    """
    --implicit_opt, --no-implicit_opt (default: False)
    """
```

암묵적 플래그의 동작은 "toggle" 또는 "dual" 모드 설정을 사용하여 더 세밀하게 조정할 수 있습니다. 마찬가지로 더 세밀한
제어를 위해 제공되는 `CliToggleFlag`와 `CliDualFlag` 어노테이션을 사용할 수 있습니다.

"toggle" 플래그의 경우, default=`False`이면 `--flag`는 `True`를 저장합니다. 그렇지 않고 default=`True`이면 `--no-flag`는
`False`를 저장합니다.

```py
from pydantic_settings import BaseSettings, CliDualFlag, CliToggleFlag


class ImplicitDualSettings(
    BaseSettings, cli_parse_args=True, cli_implicit_flags='dual'
):
    """With cli_implicit_flags='dual', implicit flags are dual by default."""

    implicit_req: bool
    """
    --implicit_req, --no-implicit_req (required)
    """

    implicit_dual_opt: bool = False
    """
    --implicit_dual_opt, --no-implicit_dual_opt (default: False)
    """

    # Implicit flags are dual by default, so must override toggle flags with annotation
    flag_a: CliToggleFlag[bool] = False
    """
    --flag_a (default: False)
    """

    # Implicit flags are dual by default, so must override toggle flags with annotation
    flag_b: CliToggleFlag[bool] = True
    """
    --no-flag_b (default: True)
    """


class ImplicitToggleSettings(
    BaseSettings, cli_parse_args=True, cli_implicit_flags='toggle'
):
    """With cli_implicit_flags='toggle', implicit flags are toggle by default."""

    implicit_req: bool
    """
    --implicit_req, --no-implicit_req (required)
    """

    # Implicit flags are toggle by default, so must override dual flags with annotation
    implicit_dual_opt: CliDualFlag[bool] = False
    """
    --implicit_dual_opt, --no-implicit_dual_opt (default: False)
    """

    flag_a: bool = False
    """
    --flag_a (default: False)
    """

    flag_b: bool = True
    """
    --no-flag_b (default: True)
    """
```

#### 알 수 없는 인자 무시하고 가져오기

`cli_ignore_unknown_args`를 사용하여 알 수 없는 CLI 인자를 무시하고 알려진 인자만 구문 분석할지 여부를 변경합니다. 기본적으로 CLI는
어떤 인자도 무시하지 않습니다. 무시된 인자는 `CliUnknownArgs` 어노테이션을 사용하여 가져올 수 있습니다.

```py
import sys

from pydantic_settings import BaseSettings, CliUnknownArgs


class Settings(BaseSettings, cli_parse_args=True, cli_ignore_unknown_args=True):
    good_arg: str
    ignored_args: CliUnknownArgs


sys.argv = ['example.py', '--bad-arg=bad', 'ANOTHER_BAD_ARG', '--good_arg=hello world']
print(Settings().model_dump())
#> {'good_arg': 'hello world', 'ignored_args': ['--bad-arg=bad', 'ANOTHER_BAD_ARG']}
```

하위 명령이 있는 경우, 알 수 없는 인자는 `CliUnknownArgs` 필드를 선언한 가장 안쪽 파서가 포착합니다.
하위 명령 앞에 나타나는 인자는 부모 파서에 남습니다. 자식 파서에 포착 필드가 없으면
남은 인자는 부모에게 다시 전달됩니다. 포착된 리스트는 `CliSettingsSource`가 새 인자를 구문 분석할 때 초기화됩니다.

일반적인 중첩 모델은 부모의 파서를 공유합니다. 같은 파서에 여러 `CliUnknownArgs` 필드를 선언하면
여전히 남은 인자가 중복되며, 이 경우는 위의 하위 명령 동작에서 다루지 않습니다. `parse_known_args` 메서드를 교체할 수
없는 사용자 정의 파서도 하위 명령의 남은 인자를 독립적으로 포착할 수 없습니다.

#### 인자에 CLI 케밥 케이스 사용하기

`cli_kebab_case`를 활성화하여 CLI 인자가 케밥 케이스를 사용해야 하는지 여부를 변경합니다. 기본적으로 `cli_kebab_case=True`는
열거형 필드를 무시하며 `cli_kebab_case='no_enums'`와 동등합니다. 열거형을 포함한 모든 것에 케밥 케이스를
적용하려면 `cli_kebab_case='all'`을 사용하세요.

```py
import sys

from pydantic import Field

from pydantic_settings import BaseSettings


class Settings(BaseSettings, cli_parse_args=True, cli_kebab_case=True):
    my_option: str = Field(description='will show as kebab case on CLI')


try:
    sys.argv = ['example.py', '--help']
    Settings()
except SystemExit as e:
    print(e)
    #> 0
"""
usage: example.py [-h] [--my-option str]

options:
  -h, --help       show this help message and exit
  --my-option str  will show as kebab case on CLI (required)
"""
```

#### 에러 발생 시 CLI 종료 여부 변경하기

`cli_exit_on_error`를 사용하여 CLI 내부 파서가 에러 발생 시 종료할지 아니면 `SettingsError` 예외를 발생시킬지
변경합니다. 기본적으로 CLI 내부 파서는 에러 발생 시 종료합니다.

```py
import sys

from pydantic_settings import BaseSettings, SettingsError


class Settings(BaseSettings, cli_parse_args=True, cli_exit_on_error=False): ...


try:
    sys.argv = ['example.py', '--bad-arg']
    Settings()
except SettingsError as e:
    print(e)
    #> error parsing CLI: unrecognized arguments: --bad-arg
```

#### CLI에서 필수 인자 강제하기

Pydantic settings는 모델을 인스턴스화할 때 여러 소스에서 값을 가져오도록 설계되었습니다. 즉 필수 필드가 어떤 단일 소스(예:
CLI)에서 엄격하게 필수인 것은 아닙니다. 중요한 것은 소스 중 하나가 필요한 값을 제공하는
것뿐입니다.

그러나 Pydantic 모델을 사용하여 CLI를 정의하는 [#2에 더 가까운](#command-line-support) 사용 사례라면,
필수 필드가 _CLI에서 엄격하게 필수_이기를 원할 것입니다. `cli_enforce_required`를 사용하여 이 동작을
활성화할 수 있습니다.

!!! note
    필수 `CliPositionalArg` 필드는 항상 CLI에서 엄격하게 필수입니다(강제됨).

```py
import os
import sys

from pydantic import Field

from pydantic_settings import BaseSettings, SettingsError


class Settings(
    BaseSettings,
    cli_parse_args=True,
    cli_enforce_required=True,
    cli_exit_on_error=False,
):
    my_required_field: str = Field(description='a top level required field')


os.environ['MY_REQUIRED_FIELD'] = 'hello from environment'

try:
    sys.argv = ['example.py']
    Settings()
except SettingsError as e:
    print(e)
    #> error parsing CLI: the following arguments are required: --my_required_field
```

#### None 타입 구문 분석 문자열 변경하기

`cli_parse_none_str`을 설정하여 `None`으로 구문 분석될 CLI 문자열 값(예: "null", "void", "None" 등)을 변경합니다.
기본적으로 `env_parse_none_str` 값이 설정되어 있으면 그것을 사용합니다. 그렇지 않으면 `cli_avoid_json`이 `False`일 때는 "null",
`cli_avoid_json`이 `True`일 때는 "None"이 기본값입니다.

```py
import sys
from typing import Optional

from pydantic import Field

from pydantic_settings import BaseSettings


class Settings(BaseSettings, cli_parse_args=True, cli_parse_none_str='void'):
    v1: Optional[int] = Field(description='the top level v0 option')


sys.argv = ['example.py', '--v1', 'void']
print(Settings().model_dump())
#> {'v1': None}
```

#### None 타입 값 숨기기

`cli_hide_none_type`을 활성화하여 CLI 도움말 텍스트에서 `None` 값을 숨깁니다.

```py
import sys
from typing import Optional

from pydantic import Field

from pydantic_settings import BaseSettings


class Settings(BaseSettings, cli_parse_args=True, cli_hide_none_type=True):
    v0: Optional[str] = Field(description='the top level v0 option')


try:
    sys.argv = ['example.py', '--help']
    Settings()
except SystemExit as e:
    print(e)
    #> 0
"""
usage: example.py [-h] [--v0 str]

options:
  -h, --help  show this help message and exit
  --v0 str    the top level v0 option (required)
"""
```

#### JSON CLI 옵션 추가 피하기

`cli_avoid_json`을 활성화하여 CLI에서 JSON 문자열이 되는 복잡한 필드를 추가하지 않게 합니다.

```py
import sys

from pydantic import BaseModel, Field

from pydantic_settings import BaseSettings


class SubModel(BaseModel):
    v1: int = Field(description='the sub model v1 option')


class Settings(BaseSettings, cli_parse_args=True, cli_avoid_json=True):
    sub_model: SubModel = Field(
        description='The help summary for SubModel related options'
    )


try:
    sys.argv = ['example.py', '--help']
    Settings()
except SystemExit as e:
    print(e)
    #> 0
"""
usage: example.py [-h] [--sub_model.v1 int]

options:
  -h, --help          show this help message and exit

sub_model options:
  The help summary for SubModel related options

  --sub_model.v1 int  the sub model v1 option (required)
"""
```

#### 그룹 도움말 텍스트에 클래스 독스트링 사용하기

기본적으로 중첩 모델의 그룹 도움말 텍스트를 채울 때는 필드 설명에서 가져옵니다.
대신 클래스 독스트링에서 가져오도록 CLI 설정을 구성할 수도 있습니다.

!!! note
    필드가 중첩 모델의 유니언이면, `cli_use_class_docs_for_groups`가 `True`로 설정되어 있더라도
    그룹 도움말 텍스트는 항상 필드 설명에서 가져옵니다.

```py
import sys

from pydantic import BaseModel, Field

from pydantic_settings import BaseSettings


class SubModel(BaseModel):
    """The help text from the class docstring."""

    v1: int = Field(description='the sub model v1 option')


class Settings(BaseSettings, cli_parse_args=True, cli_use_class_docs_for_groups=True):
    """My application help text."""

    sub_model: SubModel = Field(description='The help text from the field description')


try:
    sys.argv = ['example.py', '--help']
    Settings()
except SystemExit as e:
    print(e)
    #> 0
"""
usage: example.py [-h] [--sub_model JSON] [--sub_model.v1 int]

My application help text.

options:
  -h, --help          show this help message and exit

sub_model options:
  The help text from the class docstring.

  --sub_model JSON    set sub_model from JSON string
  --sub_model.v1 int  the sub model v1 option (required)
"""
```

#### CLI 도움말에 환경 변수 표시하기

`cli_show_env_vars`를 활성화하여 도움말 텍스트에서 각 CLI 옵션에 해석된 환경 변수 이름을 덧붙입니다. 이는
같은 설정을 CLI 플래그나 환경 변수로 제공할 수 있는 운영 런북, 구성 탐색, 12-factor 앱에
유용합니다.

```py
from pydantic import Field

from pydantic_settings import BaseSettings, CliApp, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        cli_parse_args=True,
        cli_show_env_vars=True,
        cli_prog_name='example.py',
        env_prefix='MYAPP_',
    )

    redis_host: str = Field(description='Redis hostname')


print(CliApp.format_help(Settings))
"""
usage: example.py [-h] [--redis_host str]

options:
  -h, --help        show this help message and exit
  --redis_host str  Redis hostname (required) [env: MYAPP_REDIS_HOST]
"""
```

필드가 `AliasChoices`를 사용하면, 해석된 모든 환경 변수 이름이 순서대로 렌더링됩니다. 예:
`[env: API_KEY | LEGACY_API_KEY]`. `cli_show_env_vars=True`로 `CliSettingsSource`를 직접 생성하면,
같은 이름을 CLI 대상을 키로 하는 단순한 `env_var_names` 매핑으로도 사용할 수 있습니다.

`_env_settings_source`를 전달하지 않고 `CliSettingsSource`를 직접 생성하면, 도움말 텍스트를 해석하는 데 대체
`EnvSettingsSource(settings_cls)`가 사용됩니다. 이는 모델 설정 값을 반영하지만, 사용자 정의된 소스를 명시적으로
전달하지 않는 한 소스 수준의 생성자 재정의(예: 사용자 정의 `env_prefix`나 `env_nested_delimiter`)는
포함하지 않습니다.

#### CLI 플래그 접두사 문자 변경하기

`cli_flag_prefix_char`를 설정하여 CLI 선택적 인자에 사용되는 CLI 플래그 접두사 문자를 변경합니다.

```py
import sys

from pydantic import AliasChoices, Field

from pydantic_settings import BaseSettings


class Settings(BaseSettings, cli_parse_args=True, cli_flag_prefix_char='+'):
    my_arg: str = Field(validation_alias=AliasChoices('m', 'my-arg'))


sys.argv = ['example.py', '++my-arg', 'hi']
print(Settings().model_dump())
#> {'my_arg': 'hi'}

sys.argv = ['example.py', '+m', 'hi']
print(Settings().model_dump())
#> {'my_arg': 'hi'}
```

#### CLI 도움말 텍스트에서 필드 숨기기

CLI 도움말 텍스트에서 필드를 숨기려면, 필드 타입에 `CliSuppress` 어노테이션을 사용하거나 필드 설명에
`CLI_SUPPRESS` 문자열 상수를 사용할 수 있습니다.

```py
import sys

from pydantic import Field

from pydantic_settings import CLI_SUPPRESS, BaseSettings, CliSuppress


class Settings(BaseSettings, cli_parse_args=True):
    """Suppress fields from CLI help text."""

    field_a: CliSuppress[int] = 0
    field_b: str = Field(default=1, description=CLI_SUPPRESS)


try:
    sys.argv = ['example.py', '--help']
    Settings()
except SystemExit as e:
    print(e)
    #> 0
"""
usage: example.py [-h]

Suppress fields from CLI help text.

options:
  -h, --help          show this help message and exit
"""
```

#### 인자의 CLI 단축키

`SettingsConfigDict`의 `cli_shortcuts` 옵션을 사용하여 필드에 대체 CLI 인자 이름(단축키)을 추가합니다. 이를 통해 CLI 인자의 추가 이름을 정의할 수 있으며, 깊이 중첩되거나 장황한 필드 이름에 더 사용자 친화적이거나 짧은 별칭을 제공하는 데 특히 유용할 수 있습니다.

`cli_shortcuts` 옵션은 대상 필드 이름(중첩 필드에는 점 표기법 사용)을 하나 이상의 단축키 이름에 매핑하는 딕셔너리를 받습니다. 여러 필드가 같은 단축키를 공유하면 첫 번째로 일치하는 필드가 우선합니다.

**평면 예제:**

```py
from pydantic import Field

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    option: str = Field(default='foo')
    list_option: str = Field(default='fizz')

    model_config = SettingsConfigDict(
        cli_shortcuts={'option': 'option2', 'list_option': ['list_option2']}
    )


# Now you can use the shortcuts on the CLI:
# --option2 sets 'option', --list_option2 sets 'list_option'
```

**중첩 예제:**

```py
from pydantic import BaseModel, Field

from pydantic_settings import BaseSettings, SettingsConfigDict


class TwiceNested(BaseModel):
    option: str = Field(default='foo')


class Nested(BaseModel):
    twice_nested_option: TwiceNested = TwiceNested()
    option: str = Field(default='foo')


class Settings(BaseSettings):
    nested: Nested = Nested()
    model_config = SettingsConfigDict(
        cli_shortcuts={
            'nested.option': 'option2',
            'nested.twice_nested_option.option': 'twice_nested_option',
        }
    )


# Now you can use --option2 to set nested.option and --twice_nested_option to set nested.twice_nested_option.option
```

단축키가 충돌하면(여러 필드에 매핑되면) 모델에서 첫 번째로 일치하는 필드에 적용됩니다.

### 기존 파서와 통합하기

`root_parser` 객체를 지정하는 사용자 정의 CLI 설정 소스로 기본 CLI 설정 소스를 재정의하여, CLI 설정 소스를
기존 파서와 통합할 수 있습니다.

```py
import sys
from argparse import ArgumentParser

from pydantic_settings import BaseSettings, CliApp, CliSettingsSource

parser = ArgumentParser()
parser.add_argument('--food', choices=['pear', 'kiwi', 'lime'])


class Settings(BaseSettings):
    name: str = 'Bob'


# Set existing `parser` as the `root_parser` object for the user defined settings source
cli_settings = CliSettingsSource(Settings, root_parser=parser)

# Parse and load CLI settings from the command line into the settings source.
sys.argv = ['example.py', '--food', 'kiwi', '--name', 'waldo']
s = CliApp.run(Settings, cli_settings_source=cli_settings)
print(s.model_dump())
#> {'name': 'waldo'}

# Load CLI settings from pre-parsed arguments. i.e., the parsing occurs elsewhere and we
# just need to load the pre-parsed args into the settings source.
parsed_args = parser.parse_args(['--food', 'kiwi', '--name', 'ralph'])
s = CliApp.run(Settings, cli_args=parsed_args, cli_settings_source=cli_settings)
print(s.model_dump())
#> {'name': 'ralph'}
```

`CliSettingsSource`는 파서 메서드를 사용하여 `settings_cls` 필드를 명령줄 인자로 추가함으로써 `root_parser` 객체와
연결됩니다. `CliSettingsSource`의 내부 파서 표현은 `argparse` 라이브러리를 기반으로 하므로,
해당 `argparse` 메서드와 같은 어트리뷰트를 지원하는 파서 메서드가 필요합니다. 사용자 정의할 수 있는 파서 메서드와
해당하는 argparse 메서드(기본값)는 아래에 나열되어 있습니다:

* `parse_args_method` - (`argparse.ArgumentParser.parse_args`)
* `add_argument_method` - (`argparse.ArgumentParser.add_argument`)
* `add_argument_group_method` - (`argparse.ArgumentParser.add_argument_group`)
* `add_parser_method` - (`argparse._SubParsersAction.add_parser`)
* `add_subparsers_method` - (`argparse.ArgumentParser.add_subparsers`)
* `format_help_method` - (`argparse.ArgumentParser.format_help`)
* `formatter_class` - (`argparse.RawDescriptionHelpFormatter`)

argparse가 아닌 파서의 경우, 지원되지 않는 파서 메서드는 `None`으로 설정할 수 있습니다. CLI 설정은 파서 메서드가 필요한데
`None`으로 설정된 경우에만 루트 파서에 연결할 때 에러를 발생시킵니다.

!!! note
    `formatter_class`는 하위 명령에만 적용됩니다. `CliSettingsSource`는 호환성을 깨는 변경을 피하기 위해
    외부 파서 설정을 건드리거나 수정하지 않습니다. 하위 명령은 자체 내부 파서 트리에 있으므로,
    외부 파서 로직을 깨뜨리지 않고 `formatter_class` 설정을 안전하게 적용할 수 있습니다.

## 시크릿

시크릿 값을 파일에 두는 것은 애플리케이션에 민감한 구성을 제공하는 일반적인 패턴입니다.

시크릿 파일은 단일 값만 포함하고 파일 이름이 키로 사용된다는 점을 제외하면 dotenv 파일과 같은 원칙을
따릅니다. 시크릿 파일은 다음과 같은 모습입니다:

``` title="/var/run/database_password"
super_secret_database_password
```

시크릿 파일이 준비되면, *pydantic*은 두 가지 방법으로 이를 불러올 수 있습니다:

1. `BaseSettings` 클래스의 `model_config`에 있는 `secrets_dir`을 시크릿 파일이 저장된 디렉터리로 설정하기.
   ````py hl_lines="4 5 6 7"
   from pydantic_settings import BaseSettings, SettingsConfigDict


   class Settings(BaseSettings):
       model_config = SettingsConfigDict(secrets_dir='/var/run')

       database_password: str
   ````
2. `_secrets_dir` 키워드 인자로 `BaseSettings` 파생 클래스를 인스턴스화하기:
   ````
   settings = Settings(_secrets_dir='/var/run')
   ````

어느 경우든 전달된 인자의 값은 절대 경로이거나 현재 작업 디렉터리에 상대적인 유효한 디렉터리일 수
있습니다. **존재하지 않는 디렉터리는 경고만 발생시킨다는 점에 유의하세요**.
그다음부터는 *pydantic*이 변수를 불러오고 검증하는 모든 것을 처리합니다.

시크릿 디렉터리를 사용할 때도 *pydantic*은 dotenv 파일이나 환경에서 환경 변수를 읽으며,
**dotenv 파일과 환경 변수는 항상 시크릿 디렉터리에서 불러온 값보다 우선합니다**.

인스턴스화할 때 `_secrets_dir` 키워드 인자를 통해 파일 경로를 전달하면(방법 2) `model_config` 클래스에
설정된 값(있는 경우)을 재정의합니다.

여러 시크릿 디렉터리에서 설정을 불러와야 한다면 여러 경로를 튜플이나 리스트로 전달할 수 있습니다. `env_file`과 마찬가지로 뒤에 오는 경로의 값이 이전 값을 재정의합니다.

````python
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # files in '/run/secrets' take priority over '/var/run'
    model_config = SettingsConfigDict(secrets_dir=('/var/run', '/run/secrets'))

    database_password: str
````

`secrets_dir` 중 하나가 없으면 무시되고 경고가 표시됩니다. `secrets_dir` 중 하나가 파일이면 에러가 발생합니다.

심볼릭 링크인 시크릿 파일은 Kubernetes 시크릿 볼륨 레이아웃(`passwd`가 `..data/passwd`를 가리킴)처럼 자신의 `secrets_dir`
안에 있는 파일로 해석되는 경우에만 읽습니다. `secrets_dir` 밖으로 해석되거나 완전히 해석할 수 없는 링크는
경고와 함께 건너뜁니다. 파일은 해석된 위치에서 읽습니다.


### 사용 사례: Docker 시크릿

Docker 시크릿은 Docker 컨테이너에서 실행되는 애플리케이션에 민감한 구성을 제공하는 데 사용할 수 있습니다.
*pydantic* 애플리케이션에서 이러한 시크릿을 사용하는 과정은 간단합니다. Docker에서 시크릿을 생성, 관리,
사용하는 방법에 대한 자세한 내용은 공식
[Docker 문서](https://docs.docker.com/engine/reference/commandline/secret/)를 참조하세요.

먼저 시크릿 디렉터리를 지정하는 `SettingsConfigDict`로 `Settings` 클래스를 정의합니다.

```py hl_lines="4 5 6 7"
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(secrets_dir='/run/secrets')

    my_secret_data: str
```

!!! note
    기본적으로 [Docker는 `/run/secrets`를](https://docs.docker.com/engine/swarm/secrets/#how-docker-manages-secrets)
    대상 마운트 지점으로 사용합니다. 다른 위치를 사용하려면 `Config.secrets_dir`을 그에 맞게 변경하세요.

그런 다음 Docker CLI를 통해 시크릿을 만듭니다
```bash
printf "This is a secret" | docker secret create my_secret_data -
```

마지막으로 Docker 컨테이너 안에서 애플리케이션을 실행하고 새로 만든 시크릿을 제공합니다
```bash
docker service create --name pydantic-with-secrets --secret my_secret_data pydantic-app:latest
```

## 중첩 시크릿

기본 시크릿 구현인 `SecretsSettingsSource`의 동작은 항상 바람직하거나 충분하지는 않습니다.
예를 들어 기본 구현은 중첩된 하위 모델의 시크릿 필드를 지원하지 않습니다.

기본 동작을 조정하기 위해 `NestedSecretsSettingsSource`를 `SecretsSettingsSource`의 드롭인 대체로 사용할 수 있습니다.
이는 옵트인 방식입니다. `settings_customise_sources` 훅을 통해 명시적으로 설정해야 하며(아래 예제 참조),
그렇지 않으면 `BaseSettings`는 기본 `SecretsSettingsSource`를 계속 사용합니다.
모든 차이점은 아래 표에 요약되어 있습니다.

| `SecretsSettingsSource` | `NestedSecretsSettingsSource` |
|---|---|
| 시크릿 필드는 최상위 모델에 속해야 합니다. | 시크릿은 중첩 모델의 필드일 수 있습니다. |
| 시크릿 파일은 `secrets_dir`에만 둘 수 있습니다. | 중첩 모델의 경우 시크릿 파일을 하위 디렉터리에 둘 수 있습니다. |
| 시크릿 파일 탐색은 `EnvSettingsSource`가 사용하는 것과 같은 설정 옵션 `case_sensitive`, `env_nested_delimiter`, `env_prefix`에 기반합니다. | 기본 옵션이 존중되지만 `secrets_case_sensitive`, `secrets_nested_delimiter`, `secrets_prefix`로 재정의할 수 있습니다. |
| 파일 시스템에 `secrets_dir`이 없으면 경고가 발생합니다. | `secrets_dir_missing` 옵션을 사용하여 경고를 표시할지, 에러를 발생시킬지, 조용히 무시할지 선택할 수 있습니다. |

### 사용 사례: 평면 디렉터리 레이아웃

```text
📂 secrets
├── 📄 app_key
└── 📄 db_passwd
```

아래 예제에서 시크릿 중첩 구분자 `'_'`는 환경 중첩 구분자 `'__'`와 다릅니다.
`Settings.db.user`의 값은 환경 변수 `MY_DB__USER`로 전달할 수 있습니다.

```py
from pydantic import BaseModel, SecretStr

from pydantic_settings import (
    BaseSettings,
    NestedSecretsSettingsSource,
    SettingsConfigDict,
)


class AppSettings(BaseModel):
    key: SecretStr


class DbSettings(BaseModel):
    user: str
    passwd: SecretStr


class Settings(BaseSettings):
    app: AppSettings
    db: DbSettings

    model_config = SettingsConfigDict(
        env_prefix='MY_',
        env_nested_delimiter='__',
        secrets_dir='secrets',
        secrets_nested_delimiter='_',
    )

    @classmethod
    def settings_customise_sources(
        cls,
        settings_cls,
        init_settings,
        env_settings,
        dotenv_settings,
        file_secret_settings,
    ):
        return (
            init_settings,
            env_settings,
            dotenv_settings,
            NestedSecretsSettingsSource(file_secret_settings),
        )
```

### 사용 사례: 중첩 디렉터리 레이아웃

```text
📂 secrets
├── 📂 app
│   └── 📄 key
└── 📂 db
    └── 📄 passwd
```
```py
from pydantic import BaseModel, SecretStr

from pydantic_settings import (
    BaseSettings,
    NestedSecretsSettingsSource,
    SettingsConfigDict,
)


class AppSettings(BaseModel):
    key: SecretStr


class DbSettings(BaseModel):
    user: str
    passwd: SecretStr


class Settings(BaseSettings):
    app: AppSettings
    db: DbSettings

    model_config = SettingsConfigDict(
        env_prefix='MY_',
        env_nested_delimiter='__',
        secrets_dir='secrets',
        secrets_nested_subdir=True,
    )

    @classmethod
    def settings_customise_sources(
        cls,
        settings_cls,
        init_settings,
        env_settings,
        dotenv_settings,
        file_secret_settings,
    ):
        return (
            init_settings,
            env_settings,
            dotenv_settings,
            NestedSecretsSettingsSource(file_secret_settings),
        )
```

### 사용 사례: 여러 중첩 디렉터리

```text
📂 secrets
├── 📂 default
│   ├── 📂 app
│   │   └── 📄 key
│   └── 📂 db
│       └── 📄 passwd
└── 📂 override
    ├── 📂 app
    │   └── 📄 key
    └── 📂 db
        └── 📄 passwd
```
```py
from pydantic import BaseModel, SecretStr

from pydantic_settings import (
    BaseSettings,
    NestedSecretsSettingsSource,
    SettingsConfigDict,
)


class AppSettings(BaseModel):
    key: SecretStr


class DbSettings(BaseModel):
    user: str
    passwd: SecretStr


class Settings(BaseSettings):
    app: AppSettings
    db: DbSettings

    model_config = SettingsConfigDict(
        env_prefix='MY_',
        env_nested_delimiter='__',
        secrets_dir=['secrets/default', 'secrets/override'],
        secrets_nested_subdir=True,
    )

    @classmethod
    def settings_customise_sources(
        cls,
        settings_cls,
        init_settings,
        env_settings,
        dotenv_settings,
        file_secret_settings,
    ):
        return (
            init_settings,
            env_settings,
            dotenv_settings,
            NestedSecretsSettingsSource(file_secret_settings),
        )
```

### 설정 옵션

!!! note
    `SecretsSettingsSource`와 공유되는 `secrets_dir`을 제외하고, 아래의 모든 옵션은
    `NestedSecretsSettingsSource`만 읽습니다. 위의 예제처럼 `settings_customise_sources` 훅을 통해 해당 소스를
    설정 소스에 추가하지 않으면 아무런 효과가 없으며, 기본 `SecretsSettingsSource`는 이를
    무시합니다. 소스를 설정하지 않고 이 중 하나를 설정하면 무시될 것임을 알려 주는
    `UserWarning`이 발생합니다.

아래의 `secrets_*` 옵션이 기본값으로 사용하는 `env_prefix`, `env_prefix_target`, `case_sensitive`, `env_nested_delimiter`,
`env_nested_max_split` 옵션은 감싸진 `SecretsSettingsSource`에서 가져오므로, `Settings(_env_prefix='ADMIN_')`처럼
인스턴스화할 때 전달된 값도 `NestedSecretsSettingsSource`에 적용됩니다.

#### secrets_dir

시크릿 디렉터리의 경로로, `SecretsSettingsSource.secrets_dir`과 같습니다. `list`이면 마지막 일치가 우선합니다.
`secrets_dir`이 소스 생성자와 모델 설정 모두에 전달되면 값은 병합되지 않습니다(생성자가 우선).
`SecretsSettingsSource`를 감쌀 때 명시적인 `secrets_dir`은 `Settings(_secrets_dir=...)`를 포함하여 감싸진 소스의
디렉터리보다 우선하며, 상속하려면 생략하세요.
시크릿 디렉터리에서 불러오는 것을 비활성화하려면 빈 리스트를 전달하세요.

#### secrets_dir_missing

`secrets_dir`이 존재하지 않으면 원래의 `SecretsSettingsSource`는 경고를 표시합니다.
그러나 예를 들어 개발 환경에서 Docker 시크릿을 마운트하지 않는 경우처럼 이것이 바람직하지 않을 수 있습니다.
`secrets_dir_missing`을 사용하여 선택하세요:

* `'ok'` — `secrets_dir`이 존재하지 않으면 아무것도 하지 않습니다
* `'warn'`(기본값) — 경고를 출력합니다. `SecretsSettingsSource`와 같습니다
* `'error'` — `SettingsError`를 발생시킵니다

여러 `secrets_dir`이 전달되면 각각에 같은 `secrets_dir_missing` 동작이 적용됩니다.

#### secrets_dir_max_size

보안상의 이유로 `secrets_dir`의 크기를 제한합니다. 기본값은 16 MiB인 `SECRETS_DIR_MAX_SIZE`입니다.

`NestedSecretsSettingsSource`는 `EnvSettingsSource`를 감싼 얇은 래퍼로,
초기화할 때 모든 잠재적 시크릿을 불러옵니다. 이로 인해 `secrets_dir` 아래에 큰 파일을 마운트하면
`MemoryError`가 발생할 수 있습니다.

여러 `secrets_dir`이 전달되면 제한은 각 디렉터리에 독립적으로 적용됩니다.
불러오기 전에 확인하고 읽은 바이트에 대해서도 다시 확인하므로, 그 사이에 커진 파일도 제한을 초과할 수 없습니다.

심볼릭 링크는 `secrets_dir` 안에 머무는 동안에만 따라가며, 여러 링크를 통해 도달한 디렉터리는 각각의 이름으로
불러와집니다. 숨김 항목(`.`로 시작하는 이름)은 건너뜁니다. 숨김 항목을 포함하여 `SECRETS_DIR_MAX_ENTRIES`(10,000)개의
항목을 넘으면 순회도 `SettingsError`와 함께 중단되므로, 반복되는 링크의 트리로 인해 불러오기가 멈추는 일은
없습니다. 운영 체제가 따라가는 것보다 많은 링크의 사슬처럼 운영 체제가 열 수 없는 항목은
건너뜁니다.

#### secrets_case_sensitive

`case_sensitive`와 같지만 시크릿에만 적용됩니다. 지정하지 않으면 `case_sensitive`가 기본값입니다.

환경 변수에 대한 `case_sensitive`와 달리 이 옵션은 모든 플랫폼에서 존중됩니다.
`os.environ`은 Windows에서 대소문자를 구분하지 않으므로 `EnvSettingsSource`는 거기서 대소문자를 구분하지 않는
일치로 대체합니다. 시크릿은 파일이며 대소문자를 유지하므로 그러한 대체가
적용되지 않습니다.

#### secrets_nested_delimiter

`env_nested_delimiter`와 같지만 시크릿에만 적용됩니다. 지정하지 않으면 `env_nested_delimiter`가 기본값입니다.
이 옵션은 _중첩 시크릿 디렉터리_ 레이아웃을 구현하는 데 사용되며, `/run/secrets/model/delim/nested1/delim/nested2`
같은 고약한 것까지도 할 수 있게 해 줍니다.

#### secrets_nested_subdir

_중첩 시크릿 디렉터리_ 모드를 켜는 불리언 플래그로, 기본값은 `False`입니다. `True`이면 `secrets_nested_delimiter`를
`os.sep`로 설정합니다. `secrets_nested_delimiter`가 이미 지정되어 있으면 `SettingsError`를 발생시킵니다.

#### secrets_prefix

시크릿 경로 접두사로, `env_prefix`와 비슷하지만 시크릿에만 적용됩니다. 지정하지 않으면 `env_prefix`가
기본값입니다. `'/run/secrets/prefix_model__nested'`와 `'/run/secrets/prefix_model/nested'`처럼
평면 및 중첩 디렉터리 모드 모두에서 동작합니다.


## AWS Secrets Manager

하나의 매개변수를 설정해야 합니다:

- `secret_id`: AWS 시크릿 id

시크릿의 키 값과 필드 이름의 명명 규칙이 같아야 합니다. 예를 들어 시크릿의 키 이름이 `SqlServerPassword`라면 필드 이름도 같아야 합니다. 별칭을 사용할 수도 있습니다.

AWS Secrets Manager에서는 키 이름에 `--` 구분자를 사용하여 중첩 모델을 지원합니다. 예: `SqlServer--Password`.

배열(예: `MySecret--0`, `MySecret--1`)은 지원되지 않습니다.

```py
import os

from pydantic import BaseModel

from pydantic_settings import (
    AWSSecretsManagerSettingsSource,
    BaseSettings,
    PydanticBaseSettingsSource,
)


class SubModel(BaseModel):
    a: str


class AWSSecretsManagerSettings(BaseSettings):
    foo: str
    bar: int
    sub: SubModel

    @classmethod
    def settings_customise_sources(
        cls,
        settings_cls: type[BaseSettings],
        init_settings: PydanticBaseSettingsSource,
        env_settings: PydanticBaseSettingsSource,
        dotenv_settings: PydanticBaseSettingsSource,
        file_secret_settings: PydanticBaseSettingsSource,
    ) -> tuple[PydanticBaseSettingsSource, ...]:
        aws_secrets_manager_settings = AWSSecretsManagerSettingsSource(
            settings_cls,
            os.environ['AWS_SECRETS_MANAGER_SECRET_ID'],
        )
        return (
            init_settings,
            env_settings,
            dotenv_settings,
            file_secret_settings,
            aws_secrets_manager_settings,
        )
```

## AWS Systems Manager Parameter Store

다음 매개변수를 설정할 수 있습니다:

- `ssm_path`: 매개변수가 위치한 경로 계층으로, 예를 들어 `/prod/my-app`입니다. `/`로 시작해야 하며 기본값은 `/`입니다.

`ssm_path` 아래의 모든 매개변수는 [`get_parameters_by_path`](https://boto3.amazonaws.com/v1/documentation/api/latest/reference/services/ssm/client/get_parameters_by_path.html)
API로 재귀적으로 읽습니다(`WithDecryption=True`를 사용하므로 `SecureString` 매개변수가 복호화됩니다). 각 매개변수 이름에서 `ssm_path` 접두사가
제거되고, 나머지 경로가 필드 이름으로 사용됩니다.

Parameter Store는 이미 `/`로 구분된 계층을 사용하므로, `/` 구분자로 중첩 모델을 지원합니다.
예를 들어 이름이 `/prod/my-app/sub/a`인 매개변수는 `sub` 모델의 `a` 필드를 채웁니다. 필드 이름과 매개변수 이름의
명명 규칙이 같아야 하며, 그렇지 않으면 별칭을 사용하세요.

```py
import os

from pydantic import BaseModel

from pydantic_settings import (
    AWSSystemsManagerSettingsSource,
    BaseSettings,
    PydanticBaseSettingsSource,
)


class SubModel(BaseModel):
    a: str


class AWSSystemsManagerSettings(BaseSettings):
    foo: str
    bar: int
    sub: SubModel

    @classmethod
    def settings_customise_sources(
        cls,
        settings_cls: type[BaseSettings],
        init_settings: PydanticBaseSettingsSource,
        env_settings: PydanticBaseSettingsSource,
        dotenv_settings: PydanticBaseSettingsSource,
        file_secret_settings: PydanticBaseSettingsSource,
    ) -> tuple[PydanticBaseSettingsSource, ...]:
        aws_systems_manager_settings = AWSSystemsManagerSettingsSource(
            settings_cls,
            os.environ['AWS_SSM_PATH'],
        )
        return (
            init_settings,
            env_settings,
            dotenv_settings,
            file_secret_settings,
            aws_systems_manager_settings,
        )
```

## Azure Key Vault

두 개의 매개변수를 설정해야 합니다:

- `url`: 예: `https://my-resource.vault.azure.net/`.
- `credential`: `DefaultAzureCredential`을 사용한다면 로컬에서 `az login`을 실행하여 ID 자격 증명을 얻을 수 있습니다. 시크릿에 접근하려면 ID에 역할 할당(권장되는 것은 `Key Vault Secrets User`)이 있어야 합니다.

필드 이름과 Key Vault 시크릿 이름의 명명 규칙이 같아야 합니다. 예를 들어 시크릿 이름이 `SqlServerPassword`라면 필드 이름도 같아야 합니다. 별칭을 사용할 수도 있습니다.

Key Vault에서는 `--` 구분자로 중첩 모델을 지원합니다. 예: `SqlServer--Password`.

Key Vault 배열(예: `MySecret--0`, `MySecret--1`)은 지원되지 않습니다.

```py
import os

from azure.identity import DefaultAzureCredential
from pydantic import BaseModel

from pydantic_settings import (
    AzureKeyVaultSettingsSource,
    BaseSettings,
    PydanticBaseSettingsSource,
)


class SubModel(BaseModel):
    a: str


class AzureKeyVaultSettings(BaseSettings):
    foo: str
    bar: int
    sub: SubModel

    @classmethod
    def settings_customise_sources(
        cls,
        settings_cls: type[BaseSettings],
        init_settings: PydanticBaseSettingsSource,
        env_settings: PydanticBaseSettingsSource,
        dotenv_settings: PydanticBaseSettingsSource,
        file_secret_settings: PydanticBaseSettingsSource,
    ) -> tuple[PydanticBaseSettingsSource, ...]:
        az_key_vault_settings = AzureKeyVaultSettingsSource(
            settings_cls,
            os.environ['AZURE_KEY_VAULT_URL'],
            DefaultAzureCredential(),
        )
        return (
            init_settings,
            env_settings,
            dotenv_settings,
            file_secret_settings,
            az_key_vault_settings,
        )
```

### 스네이크 케이스 변환

Azure Key Vault 소스는 기본적으로 비활성화된 `snake_case_conversion` 옵션을 받으며, 별칭을 사용하지 않고도 Key Vault 시크릿 이름을 Python의 snake_case 필드 이름에 매핑하여 변환합니다.

```py
import os

from azure.identity import DefaultAzureCredential

from pydantic_settings import (
    AzureKeyVaultSettingsSource,
    BaseSettings,
    PydanticBaseSettingsSource,
)


class AzureKeyVaultSettings(BaseSettings):
    my_setting: str

    @classmethod
    def settings_customise_sources(
        cls,
        settings_cls: type[BaseSettings],
        init_settings: PydanticBaseSettingsSource,
        env_settings: PydanticBaseSettingsSource,
        dotenv_settings: PydanticBaseSettingsSource,
        file_secret_settings: PydanticBaseSettingsSource,
    ) -> tuple[PydanticBaseSettingsSource, ...]:
        az_key_vault_settings = AzureKeyVaultSettingsSource(
            settings_cls,
            os.environ['AZURE_KEY_VAULT_URL'],
            DefaultAzureCredential(),
            snake_case_conversion=True,
        )
        return (az_key_vault_settings,)
```

이 설정은 Azure Key Vault 시크릿(예: `MySetting`, `mySetting`, `my-secret`, `MY-SECRET`)을 불러와 스네이크 케이스 버전(이 경우 `my_setting`)에 매핑합니다.

### 대시를 밑줄로 매핑하기

Azure Key Vault 소스는 기본적으로 비활성화된 `dash_to_underscore` 옵션을 받으며, Key Vault의 케밥 케이스 시크릿 이름을 Python의 snake_case 필드 이름에 매핑하여 지원합니다. 활성화하면 검증 중에 시크릿 이름의 대시(`-`)가 필드 이름의 밑줄(`_`)에 매핑됩니다.

이 매핑은 별칭이 아니라 *필드 이름*에만 적용됩니다. 중첩 모델 필드를 구분하려면 `--`를 사용하세요. 그 이름의 대시도 같은 방식으로 매핑되지만, 딕셔너리 키는 그대로 유지됩니다.

```py
import os

from azure.identity import DefaultAzureCredential
from pydantic import BaseModel, Field

from pydantic_settings import (
    AzureKeyVaultSettingsSource,
    BaseSettings,
    PydanticBaseSettingsSource,
)


class DatabaseSettings(BaseModel):
    sql_password: str


class AzureKeyVaultSettings(BaseSettings):
    field_with_underscore: str
    field_with_alias: str = Field(..., alias='Alias-With-Dashes')
    database: DatabaseSettings

    @classmethod
    def settings_customise_sources(
        cls,
        settings_cls: type[BaseSettings],
        init_settings: PydanticBaseSettingsSource,
        env_settings: PydanticBaseSettingsSource,
        dotenv_settings: PydanticBaseSettingsSource,
        file_secret_settings: PydanticBaseSettingsSource,
    ) -> tuple[PydanticBaseSettingsSource, ...]:
        az_key_vault_settings = AzureKeyVaultSettingsSource(
            settings_cls,
            os.environ['AZURE_KEY_VAULT_URL'],
            DefaultAzureCredential(),
            dash_to_underscore=True,
        )
        return (az_key_vault_settings,)
```

이 설정은 `field-with-underscore`, `Alias-With-Dashes`, `database--sql-password`라는 이름의 Azure Key Vault 시크릿을 불러와 각각 `field_with_underscore`, `field_with_alias`, `database.sql_password` 필드에 매핑합니다.

!!! tip
    또는 [alias_generator](alias.md#using-alias-generators)를 설정하여 PascalCase 시크릿을 매핑할 수 있습니다.

## Google Cloud Secret Manager

Google Cloud Secret Manager를 사용하면 Google Cloud Platform에서 민감한 정보를 시크릿으로 저장, 관리, 접근할 수 있습니다. 이 통합을 통해 Pydantic settings에서 사용할 시크릿을 GCP Secret Manager에서 직접 가져올 수 있습니다.

### 설치 {#google-installation}

Google Cloud Secret Manager 통합에는 추가 의존성이 필요합니다:

```bash
pip install "pydantic-settings[gcp-secret-manager]"
```

### 기본 사용법

Google Cloud Secret Manager를 사용하려면 다음이 필요합니다:

1. `GoogleSecretManagerSettingsSource`를 만듭니다. (인증 옵션은 [GCP 인증](#gcp-authentication)을 참조하세요.)
2. 이 소스를 설정 사용자 정의 파이프라인에 추가합니다

   ```py
   from pydantic import BaseModel

   from pydantic_settings import (
       BaseSettings,
       GoogleSecretManagerSettingsSource,
       PydanticBaseSettingsSource,
       SettingsConfigDict,
   )


   class Database(BaseModel):
       password: str
       user: str


   class Settings(BaseSettings):
       database: Database

       model_config = SettingsConfigDict(env_nested_delimiter='__')

       @classmethod
       def settings_customise_sources(
           cls,
           settings_cls: type[BaseSettings],
           init_settings: PydanticBaseSettingsSource,
           env_settings: PydanticBaseSettingsSource,
           dotenv_settings: PydanticBaseSettingsSource,
           file_secret_settings: PydanticBaseSettingsSource,
       ) -> tuple[PydanticBaseSettingsSource, ...]:
           # Create the GCP Secret Manager settings source
           gcp_settings = GoogleSecretManagerSettingsSource(
               settings_cls,
               # If not provided, will use google.auth.default()
               # to get credentials from the environment
               # credentials=your_credentials,
               # If not provided, will use google.auth.default()
               # to get project_id from the environment
               project_id='your-gcp-project-id',
           )

           return (
               init_settings,
               env_settings,
               dotenv_settings,
               file_secret_settings,
               gcp_settings,
           )
   ```

### GCP 인증 {#gcp-authentication}

`GoogleSecretManagerSettingsSource`는 여러 인증 방법을 지원합니다:

1. **기본 자격 증명** - 자격 증명이나 프로젝트 ID를 제공하지 않으면 [`google.auth.default()`](https://google-auth.readthedocs.io/en/master/reference/google.auth.html#google.auth.default)를 사용하여 얻습니다. 이는 다음과 함께 동작합니다:

   - `GOOGLE_APPLICATION_CREDENTIALS` 환경 변수의 서비스 계정 자격 증명
   - `gcloud auth application-default login`의 사용자 자격 증명
   - Compute Engine, GKE, Cloud Run 또는 Cloud Functions의 기본 서비스 계정

2. **명시적 자격 증명** - `credentials`를 직접 제공할 수도 있습니다. 예: `sa_credentials = google.oauth2.service_account.Credentials.from_service_account_file('path/to/service-account.json')` 다음에 `GoogleSecretManagerSettingsSource(credentials=sa_credentials)`

### 프로젝트 ID 해석

`project_id`는 소스를 읽을 때 다음 우선순위에 따라 지연 해석됩니다:

1. 전달된 경우 명시적인 `project_id` 인자
2. 이전(우선순위가 더 높은) 설정 소스가 해석한 값 - 기본적으로 `project_id` 필드이며, `project_id_field` 인자를 통해 설정할 수 있습니다
3. [`google.auth.default()`](https://google-auth.readthedocs.io/en/master/reference/google.auth.html#google.auth.default)

이를 통해 프로젝트를 하드코딩하는 대신 다른 설정 소스(예: 환경 변수나 초기화 인자)가 제공하게 할 수 있습니다. 예를 들어 `GoogleSecretManagerSettingsSource(settings_cls, project_id_field='gcp_project')`를 사용하면 소스는 앞선 소스가 해석한 `gcp_project` 값을 프로젝트로 사용합니다.

`project_id_field`는 앞선 소스가 `current_state`에서 사용하는 키와 일치해야 하며, 이는 일반적으로 필드의 기본 별칭입니다. 예를 들어 설정 모델에 `gcp_project: str = Field(alias='GCP_PROJECT')`가 있다면, `'gcp_project'`(Python 어트리뷰트 이름)가 아니라 `project_id_field='GCP_PROJECT'`(별칭)를 사용하세요.

### 중첩 모델

중첩 모델의 경우, Secret Manager는 [명명 규칙](https://cloud.google.com/secret-manager/docs/creating-and-accessing-secrets#create-a-secret)을 준수하는 한 `env_nested_delimiter` 설정을 지원합니다. 위 예제에서는 Secret Manager에 `database__password`와 `database__user`라는 이름의 시크릿을 만듭니다.

### 시크릿 버전

기본적으로 `GoogleSecretManagerSettingsSource`는 시크릿의 "latest" 버전을 사용합니다.
`SecretVersion` 어노테이션을 사용하여 다른 버전을 지정할 수 있습니다.

```py
from typing import Annotated

from pydantic import Field

from pydantic_settings import (
    BaseSettings,
    GoogleSecretManagerSettingsSource,
    PydanticBaseSettingsSource,
)
from pydantic_settings.sources.types import SecretVersion


class Settings(BaseSettings):
    # This will use the "latest" version
    my_secret: str = Field(alias='my-secret')
    # This will use version "1"
    my_secret_v1: Annotated[str, Field(alias='my-secret'), SecretVersion('1')]

    @classmethod
    def settings_customise_sources(
        cls,
        settings_cls: type[BaseSettings],
        init_settings: PydanticBaseSettingsSource,
        env_settings: PydanticBaseSettingsSource,
        dotenv_settings: PydanticBaseSettingsSource,
        file_secret_settings: PydanticBaseSettingsSource,
    ) -> tuple[PydanticBaseSettingsSource, ...]:
        return (
            GoogleSecretManagerSettingsSource(settings_cls, project_id='my-project'),
            init_settings,
            env_settings,
            dotenv_settings,
            file_secret_settings,
        )
```

!!! note
    같은 시크릿(별칭)을 가리키지만 버전이 다른 필드가 여러 개 있다면, `SettingsConfigDict`에서 반드시 `populate_by_name=True`(또는 `validate_by_name=True`)를 활성화해야 합니다.


### 중요 참고 사항

1. **대소문자 구분**: 기본적으로 시크릿 이름은 대소문자를 구분합니다.
    *   `case_sensitive=False`를 설정하면 `pydantic-settings`는 대소문자를 구분하지 않는 방식으로 시크릿을 해석하려고 합니다. 대소문자를 구분하지 않는 일치보다 정확한 일치를 우선합니다. 예를 들어 `case_sensitive=False`이고 모델 어트리뷰트의 이름이 `my_secret`이라고 해 봅시다:
        * Google Secret Manager에 `MY_SECRET`과 `my_secret`이 모두 정의되어 있으면 - `my_secret`의 값이 반환됩니다.
        * Google Secret Manager에 `MY_SECRET`, `My_Secret`, `my_Secret`이 정의되어 있으면 - 경고가 발생하고 `my_Secret`의 값이 반환됩니다. 시크릿 이름을 먼저 ASCII 정렬 순서(소문자가 대문자보다 큼)로 정렬한 다음 마지막 것(이 경우 `my_Secret`)을 선택하기 때문입니다.
2. **시크릿 이름 지정**: Google Secret Manager에서 (접두사를 포함하여) 필드 이름과 일치하는 이름으로 시크릿을 만드세요. [Secret Manager 문서](https://cloud.google.com/secret-manager/docs/creating-and-accessing-secrets#create-a-secret)에 따르면 시크릿 이름에는 대문자와 소문자, 숫자, 하이픈, 밑줄을 포함할 수 있습니다. 이름의 최대 허용 길이는 255자입니다.

Google Cloud Secret Manager에서 시크릿을 만들고 관리하는 방법에 대한 자세한 내용은 [공식 Google Cloud 문서](https://cloud.google.com/secret-manager/docs)를 참조하세요.

## 기타 설정 소스

일반적인 구성 파일을 위한 다른 설정 소스를 사용할 수 있습니다:

- `JsonConfigSettingsSource`: `json_file`과 `json_file_encoding` 인자 사용
- `PyprojectTomlConfigSettingsSource`: *(선택적)* `pyproject_toml_depth`와 *(선택적)* `pyproject_toml_table_header` 인자 사용
- `TomlConfigSettingsSource`: `toml_file` 인자와 *(선택적)* `toml_table_header` 인자 사용
- `YamlConfigSettingsSource`: `yaml_file`과 yaml_file_encoding 인자 사용

이를 사용하려면 [여기](#customise-settings-sources)에 설명된 것과 같은 메커니즘을 사용할 수 있습니다.

```py
from pydantic import BaseModel

from pydantic_settings import (
    BaseSettings,
    PydanticBaseSettingsSource,
    SettingsConfigDict,
    TomlConfigSettingsSource,
)


class Nested(BaseModel):
    nested_field: str


class Settings(BaseSettings):
    foobar: str
    nested: Nested
    model_config = SettingsConfigDict(toml_file='config.toml')

    @classmethod
    def settings_customise_sources(
        cls,
        settings_cls: type[BaseSettings],
        init_settings: PydanticBaseSettingsSource,
        env_settings: PydanticBaseSettingsSource,
        dotenv_settings: PydanticBaseSettingsSource,
        file_secret_settings: PydanticBaseSettingsSource,
    ) -> tuple[PydanticBaseSettingsSource, ...]:
        return (TomlConfigSettingsSource(settings_cls),)
```

이는 작업 디렉터리에 있는 다음 "config.toml" 파일을 읽을 수 있습니다:

```toml
foobar = "Hello"
[nested]
nested_field = "world!"
```

경로 리스트를 제공하여 여러 파일을 지정할 수도 있습니다.

```py
from pydantic import BaseModel

from pydantic_settings import (
    BaseSettings,
    PydanticBaseSettingsSource,
    SettingsConfigDict,
    TomlConfigSettingsSource,
)


class Nested(BaseModel):
    foo: int
    bar: int = 0


class Settings(BaseSettings):
    hello: str
    nested: Nested
    model_config = SettingsConfigDict(
        toml_file=['config.default.toml', 'config.custom.toml']
    )

    @classmethod
    def settings_customise_sources(
        cls,
        settings_cls: type[BaseSettings],
        init_settings: PydanticBaseSettingsSource,
        env_settings: PydanticBaseSettingsSource,
        dotenv_settings: PydanticBaseSettingsSource,
        file_secret_settings: PydanticBaseSettingsSource,
    ) -> tuple[PydanticBaseSettingsSource, ...]:
        return (TomlConfigSettingsSource(settings_cls),)
```

다음 두 구성 파일은

```toml
# config.default.toml
hello = "World"

[nested]
foo = 1
bar = 2
```

```toml
# config.custom.toml
[nested]
foo = 3
```

다음과 동등합니다

```toml
hello = "world"

[nested]
foo = 3
```

파일은 우선순위가 높아지는 순서로 얕게 병합됩니다. 깊은 병합을 활성화하려면 소스에 직접 `deep_merge=True`를 설정하세요.

!!! warning
    `deep_merge` 옵션은 `SettingsConfigDict`를 통해서는 **사용할 수 없습니다**.

!!! note
    `str`과 `pathlib.Path` 외에도 `json_file`, `toml_file`, `yaml_file` 옵션은
    `importlib.resources.files(...).joinpath(...)`의 결과 같은 [`Traversable`](../../python/library/importlib.resources.abc.md#importlib.resources.abc.Traversable)도 받습니다.
    이를 통해 리소스가 파일 시스템에 존재하지 않는 경우(예: zip/wheel 안)를 포함하여, 배포판 안에 패키징된
    구성 파일을 불러올 수 있습니다.

```py
from pydantic import BaseModel

from pydantic_settings import (
    BaseSettings,
    PydanticBaseSettingsSource,
    SettingsConfigDict,
    TomlConfigSettingsSource,
)


class Nested(BaseModel):
    foo: int
    bar: int = 0


class Settings(BaseSettings):
    hello: str
    nested: Nested
    model_config = SettingsConfigDict(
        toml_file=['config.default.toml', 'config.custom.toml']
    )

    @classmethod
    def settings_customise_sources(
        cls,
        settings_cls: type[BaseSettings],
        init_settings: PydanticBaseSettingsSource,
        env_settings: PydanticBaseSettingsSource,
        dotenv_settings: PydanticBaseSettingsSource,
        file_secret_settings: PydanticBaseSettingsSource,
    ) -> tuple[PydanticBaseSettingsSource, ...]:
        return (TomlConfigSettingsSource(settings_cls, deep_merge=True),)
```

깊은 병합을 활성화하면 다음 두 구성 파일은

```toml
# config.default.toml
hello = "World"

[nested]
foo = 1
bar = 2
```

```toml
# config.custom.toml
[nested]
foo = 3
```

다음과 동등합니다

```toml
hello = "world"

[nested]
foo = 3
bar = 2
```

파일의 특정 테이블에서 불러오려면, 헤더 부분의 튜플로 `toml_table_header`를 제공할 수 있습니다. 예를 들어 `toml_table_header=('my-table',)`은 `[my-table]` 테이블에서 변수를 불러옵니다.

`toml_table_header`를 `TomlConfigSettingsSource`에 직접 전달하면 모델 설정을 재정의합니다. 모델이 테이블 헤더를 설정하더라도 파일의 루트에서 불러오려면 `toml_table_header=()`를 사용하세요. 인자를 생략하거나 `None`을 전달하면 모델 설정을 사용합니다.

```python
from pydantic_settings import (
    BaseSettings,
    PydanticBaseSettingsSource,
    SettingsConfigDict,
    TomlConfigSettingsSource,
)


class Settings(BaseSettings):
    field: str

    model_config = SettingsConfigDict(
        toml_file='config.toml', toml_table_header=('my-table',)
    )

    @classmethod
    def settings_customise_sources(
        cls,
        settings_cls: type[BaseSettings],
        init_settings: PydanticBaseSettingsSource,
        env_settings: PydanticBaseSettingsSource,
        dotenv_settings: PydanticBaseSettingsSource,
        file_secret_settings: PydanticBaseSettingsSource,
    ) -> tuple[PydanticBaseSettingsSource, ...]:
        return (TomlConfigSettingsSource(settings_cls),)
```

이를 통해 다음 TOML 파일을 읽을 수 있습니다:
```toml
# config.toml
[my-table]
field = "value from my-table"
```

### pyproject.toml

"pyproject.toml"은 Python 프로젝트에서 구성 값을 제공하기 위한 표준화된 파일입니다.
[PEP 518](https://peps.python.org/pep-0518/#tool-table)은 임의의 도구 구성을 제공하는 데 사용할 수 있는 `[tool]` 테이블을 정의합니다.
`[tool]` 테이블을 사용하는 것이 권장되지만, `PyprojectTomlConfigSettingsSource`를 사용하여 "pyproject.toml" 파일의 어느 위치에서든 변수를 불러올 수 있습니다.

이는 값이 헤더 부분의 튜플인 `SettingsConfigDict(pyproject_toml_table_header=tuple[str, ...])`를 제공하여 제어합니다.
기본적으로 `pyproject_toml_table_header=('tool', 'pydantic-settings')`이며, `[tool.pydantic-settings]` 테이블에서 변수를 불러옵니다.

```python
from pydantic_settings import (
    BaseSettings,
    PydanticBaseSettingsSource,
    PyprojectTomlConfigSettingsSource,
    SettingsConfigDict,
)


class Settings(BaseSettings):
    """Example loading values from the table used by default."""

    field: str

    @classmethod
    def settings_customise_sources(
        cls,
        settings_cls: type[BaseSettings],
        init_settings: PydanticBaseSettingsSource,
        env_settings: PydanticBaseSettingsSource,
        dotenv_settings: PydanticBaseSettingsSource,
        file_secret_settings: PydanticBaseSettingsSource,
    ) -> tuple[PydanticBaseSettingsSource, ...]:
        return (PyprojectTomlConfigSettingsSource(settings_cls),)


class SomeTableSettings(Settings):
    """Example loading values from a user defined table."""

    model_config = SettingsConfigDict(
        pyproject_toml_table_header=('tool', 'some-table')
    )


class RootSettings(Settings):
    """Example loading values from the root of a pyproject.toml file."""

    model_config = SettingsConfigDict(extra='ignore', pyproject_toml_table_header=())
```

이는 작업 디렉터리에 있는 다음 "pyproject.toml" 파일을 읽을 수 있으며, 결과는 `Settings(field='default-table')`, `SomeTableSettings(field='some-table')`, `RootSettings(field='root')`입니다:

```toml
field = "root"

[tool.pydantic-settings]
field = "default-table"

[tool.some-table]
field = "some-table"
```

기본적으로 `PyprojectTomlConfigSettingsSource`는 현재 작업 디렉터리에서만 "pyproject.toml"을 찾습니다.
그러나 이 동작을 변경하는 두 가지 옵션이 있습니다.

* `SettingsConfigDict(pyproject_toml_depth=<int>)`를 제공하여, 현재 작업 디렉터리에서 찾지 못한 경우 디렉터리 트리에서 **위로** `<int>`개의 디렉터리까지 "pyproject.toml"을 확인할 수 있습니다.
  기본적으로 부모 디렉터리는 확인하지 않습니다.
* 소스를 인스턴스화할 때 명시적인 파일 경로를 제공할 수 있습니다(예: `PyprojectTomlConfigSettingsSource(settings_cls, Path('~/.config').resolve() / 'pyproject.toml')`).
  이렇게 파일 경로를 제공하면 절대 경로로 취급됩니다(다른 위치는 확인하지 않습니다).

```python
from pathlib import Path

from pydantic_settings import (
    BaseSettings,
    PydanticBaseSettingsSource,
    PyprojectTomlConfigSettingsSource,
    SettingsConfigDict,
)


class DiscoverSettings(BaseSettings):
    """Example of discovering a pyproject.toml in parent directories in not in `Path.cwd()`."""

    model_config = SettingsConfigDict(pyproject_toml_depth=2)

    @classmethod
    def settings_customise_sources(
        cls,
        settings_cls: type[BaseSettings],
        init_settings: PydanticBaseSettingsSource,
        env_settings: PydanticBaseSettingsSource,
        dotenv_settings: PydanticBaseSettingsSource,
        file_secret_settings: PydanticBaseSettingsSource,
    ) -> tuple[PydanticBaseSettingsSource, ...]:
        return (PyprojectTomlConfigSettingsSource(settings_cls),)


class ExplicitFilePathSettings(BaseSettings):
    """Example of explicitly providing the path to the file to load."""

    field: str

    @classmethod
    def settings_customise_sources(
        cls,
        settings_cls: type[BaseSettings],
        init_settings: PydanticBaseSettingsSource,
        env_settings: PydanticBaseSettingsSource,
        dotenv_settings: PydanticBaseSettingsSource,
        file_secret_settings: PydanticBaseSettingsSource,
    ) -> tuple[PydanticBaseSettingsSource, ...]:
        return (
            PyprojectTomlConfigSettingsSource(
                settings_cls, Path('~/.config').resolve() / 'pyproject.toml'
            ),
        )
```

## 필드 값 우선순위

같은 `Settings` 필드에 대해 여러 방법으로 값이 지정된 경우,
선택되는 값은 다음과 같이 결정됩니다(우선순위가 높은 순서):

1. `cli_parse_args`가 활성화된 경우 CLI에서 전달된 인자.
2. `Settings` 클래스 초기화자에 전달된 인자.
3. 환경 변수. 예: 위에서 설명한 `my_prefix_special_function`.
4. dotenv(`.env`) 파일에서 불러온 변수.
5. 시크릿 디렉터리에서 불러온 변수.
6. `Settings` 모델의 기본 필드 값.

## 설정 소스 디버깅하기

여러 소스가 활성화되어 있으면 주어진 값이 어느 소스에서, 왜 왔는지 알기 어려울 수 있습니다.
`PYDANTIC_SETTINGS_DEBUG` 환경 변수를 참으로 평가되는 값(`1`, `true`, `yes`, `on`)으로 설정하면,
pydantic-settings는 모든 소스가 수집한 딕셔너리를 우선순위 순서(높은 것부터)로
`DEBUG` 수준에서 로깅합니다:

```bash
PYDANTIC_SETTINGS_DEBUG=1 python your_app.py
```

출력은 `pydantic_settings` 로거로 내보내지므로, `DEBUG` 수준 로깅이 활성화되어 있는지 확인하세요
(예: `logging.basicConfig(level=logging.DEBUG)`). 일반적인 보고서는 다음과 같습니다:

```
Resolving settings for 'Settings' (sources in priority order, highest first):
  InitSettingsSource: {'port': 9000}
  EnvSettingsSource: {'name': 'from_env'}
  DotEnvSettingsSource: {}
  SecretsSettingsSource: {}
  DefaultSettingsSource: {}
```

소스는 우선순위가 높은 것부터 낮은 것 순으로 나열되고 깊은 업데이트를 사용하여 병합됩니다. 우선순위가 높은 소스가 낮은 소스를 재정의합니다.
중첩 구조의 경우, 최상위 키가 우선순위가 높은 소스에 있더라도 우선순위가 낮은 소스가 누락된 하위 키를 여전히 제공할 수 있습니다.

같은 플래그는 파일 해석도 추적하므로, 어떤 dotenv 및 시크릿 파일이 실제로 발견되고 불러와졌는지 볼 수 있습니다.
이는 상대 `.env` 경로가 해석되지 않아서 다른 작업 디렉터리에서 같은 코드를 실행하면 조용히
기본값이 나오는 경우에 도움이 됩니다:

```
Env file not found, skipping: /home/app/.env.production
Loading env file: /home/app/.env
Secret file not found, skipping: /run/secrets/api_key
```

!!! warning
    디버그 출력에는 모든 소스에서 불러온 값이 포함되며, 여기에는 환경 변수, dotenv 파일, 시크릿 디렉터리에서
    불러온 시크릿이 포함될 수 있습니다. 신뢰할 수 있는 디버깅 상황에서만 활성화하고,
    프로덕션에서는 켜 두지 마세요.

## 설정 소스 사용자 정의하기 {#customise-settings-sources}

기본 우선순위 순서가 필요에 맞지 않다면, `Settings`의 `settings_customise_sources` 메서드를
재정의하여 변경할 수 있습니다.

`settings_customise_sources`는 네 개의 콜러블을 인자로 받아 임의의 수의 콜러블을 튜플로 반환합니다.
그런 다음 이 콜러블들이 호출되어 설정 클래스의 필드에 대한 입력을 빌드합니다.

각 콜러블은 설정 클래스의 인스턴스를 유일한 인자로 받아 `dict`를 반환해야 합니다.

### 우선순위 변경하기

반환된 콜러블의 순서가 입력의 우선순위를 결정하며, 첫 번째 항목의 우선순위가 가장 높습니다.

```py
from pydantic import PostgresDsn

from pydantic_settings import BaseSettings, PydanticBaseSettingsSource


class Settings(BaseSettings):
    database_dsn: PostgresDsn

    @classmethod
    def settings_customise_sources(
        cls,
        settings_cls: type[BaseSettings],
        init_settings: PydanticBaseSettingsSource,
        env_settings: PydanticBaseSettingsSource,
        dotenv_settings: PydanticBaseSettingsSource,
        file_secret_settings: PydanticBaseSettingsSource,
    ) -> tuple[PydanticBaseSettingsSource, ...]:
        return env_settings, init_settings, file_secret_settings


print(Settings(database_dsn='postgres://postgres@localhost:5432/kwargs_db'))
#> database_dsn=PostgresDsn('postgres://postgres@localhost:5432/kwargs_db')
```

`env_settings`와 `init_settings`를 뒤바꾸면, 이제 환경 변수가 `__init__` 키워드 인자보다 우선합니다.

### 소스 추가하기

앞에서 설명했듯이 *pydantic*에는 여러 내장 설정 소스가 함께 제공됩니다. 그러나 때로는 자체 사용자 정의 소스를
추가해야 할 수 있으며, `settings_customise_sources`를 사용하면 매우 쉽습니다:

```py
import json
from pathlib import Path
from typing import Any

from pydantic.fields import FieldInfo

from pydantic_settings import (
    BaseSettings,
    PydanticBaseSettingsSource,
    SettingsConfigDict,
)


class JsonConfigSettingsSource(PydanticBaseSettingsSource):
    """
    A simple settings source class that loads variables from a JSON file
    at the project's root.

    Here we happen to choose to use the `env_file_encoding` from Config
    when reading `config.json`
    """

    def get_field_value(
        self, field: FieldInfo, field_name: str
    ) -> tuple[Any, str, bool]:
        encoding = self.config.get('env_file_encoding')
        file_content_json = json.loads(
            Path('tests/example_test_config.json').read_text(encoding)
        )
        field_value = file_content_json.get(field_name)
        return field_value, field_name, False

    def prepare_field_value(
        self, field_name: str, field: FieldInfo, value: Any, value_is_complex: bool
    ) -> Any:
        return value

    def __call__(self) -> dict[str, Any]:
        d: dict[str, Any] = {}

        for field_name, field in self.settings_cls.model_fields.items():
            field_value, field_key, value_is_complex = self.get_field_value(
                field, field_name
            )
            field_value = self.prepare_field_value(
                field_name, field, field_value, value_is_complex
            )
            if field_value is not None:
                d[field_key] = field_value

        return d


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file_encoding='utf-8')

    foobar: str

    @classmethod
    def settings_customise_sources(
        cls,
        settings_cls: type[BaseSettings],
        init_settings: PydanticBaseSettingsSource,
        env_settings: PydanticBaseSettingsSource,
        dotenv_settings: PydanticBaseSettingsSource,
        file_secret_settings: PydanticBaseSettingsSource,
    ) -> tuple[PydanticBaseSettingsSource, ...]:
        return (
            init_settings,
            JsonConfigSettingsSource(settings_cls),
            env_settings,
            file_secret_settings,
        )


print(Settings())
#> foobar='test'
```

#### 이전 소스의 결과에 접근하기

각 설정 소스는 이전 소스의 출력에 접근할 수 있습니다.

```python
from typing import Any

from pydantic.fields import FieldInfo

from pydantic_settings import PydanticBaseSettingsSource


class MyCustomSource(PydanticBaseSettingsSource):
    def get_field_value(
        self, field: FieldInfo, field_name: str
    ) -> tuple[Any, str, bool]: ...

    def __call__(self) -> dict[str, Any]:
        # Retrieve the aggregated settings from previous sources
        current_state = self.current_state
        current_state.get('some_setting')

        # Retrieve settings from all sources individually
        # self.settings_sources_data["SettingsSourceName"]: dict[str, Any]
        settings_sources_data = self.settings_sources_data
        settings_sources_data['SomeSettingsSource'].get('some_setting')

        # Your code here...
```

### 소스 제거하기

소스를 비활성화하고 싶을 수도 있습니다:

```py
from pydantic import ValidationError

from pydantic_settings import BaseSettings, PydanticBaseSettingsSource


class Settings(BaseSettings):
    my_api_key: str

    @classmethod
    def settings_customise_sources(
        cls,
        settings_cls: type[BaseSettings],
        init_settings: PydanticBaseSettingsSource,
        env_settings: PydanticBaseSettingsSource,
        dotenv_settings: PydanticBaseSettingsSource,
        file_secret_settings: PydanticBaseSettingsSource,
    ) -> tuple[PydanticBaseSettingsSource, ...]:
        # here we choose to ignore arguments from init_settings
        return env_settings, file_secret_settings


try:
    Settings(my_api_key='this is ignored')
except ValidationError as exc_info:
    print(exc_info)
    """
    1 validation error for Settings
    my_api_key
      Field required [type=missing, input_value={}, input_type=dict]
        For further information visit https://errors.pydantic.dev/2/v/missing
    """
```


## 제자리에서 다시 불러오기 {#in-place-reloading}

기존 설정을 제자리에서 다시 불러오려면 `__init__` 메서드를 사용하면 됩니다:

```py
import os

from pydantic import Field

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    foo: str = Field('foo')


mutable_settings = Settings()

print(mutable_settings.foo)
#> foo

os.environ['foo'] = 'bar'
print(mutable_settings.foo)
#> foo

mutable_settings.__init__()
print(mutable_settings.foo)
#> bar

os.environ.pop('foo')
mutable_settings.__init__()
print(mutable_settings.foo)
#> foo
```


## 설정 캐싱

설정 모델을 생성할 때마다 설정된 설정 소스를 읽고 검증합니다. dotenv, 시크릿, JSON, TOML, YAML 파일처럼 소스가
디스크에서 읽거나 클라우드 시크릿 관리자와 매개변수 저장소에서 시크릿을 가져올 때는 비용이 클 수 있습니다.
애플리케이션에 설정 클래스와 프로세스당 하나의 기본 설정 인스턴스가 필요하다면
`settings_cached()`를 사용하세요:

```py
import os

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    foo: str = 'foo'


settings = Settings.settings_cached()

print(settings.foo)
#> foo

os.environ['foo'] = 'bar'
print(Settings.settings_cached().foo)
#> foo

print(Settings().foo)
#> bar

Settings.settings_clear_cache()
reloaded_settings = Settings.settings_cached()

print(reloaded_settings.foo)
#> bar

os.environ.pop('foo')
Settings.settings_clear_cache()
```

설정 클래스를 직접 호출하면 계속해서 새 인스턴스가 생성됩니다. `settings_clear_cache()`를 호출하면 해당 클래스의 캐시된
인스턴스가 제거되어, 다음 `settings_cached()` 호출이 설정 소스를 다시 불러옵니다.

각 클래스는 자체 키로 캐시되므로 서브클래스는 부모와 인스턴스를 공유하지 않습니다. 이는 캐시를 지울 때도 적용됩니다.
`settings_clear_cache()`는 호출된 바로 그 클래스의 항목만 제거합니다. 베이스 클래스를 통해 설정을 다시
불러온다면, 캐시한 각 서브클래스도 지우세요. 그렇지 않으면 그 서브클래스들은 계속해서 기존 인스턴스를
제공합니다.

캐시는 각 프로세스에 국한됩니다. 캐시된 객체는 공유되므로 변경 사항은 모든 호출자에게 보입니다.
모델을 동결되도록 설정하면 어트리뷰트에 대입하는 것만 방지하며 값 자체를 동결하지는 않습니다. 따라서
리스트나 딕셔너리 같은 가변 필드는 여전히 제자리에서 업데이트될 수 있고 그 변경은 프로세스 전체에서 공유됩니다. 캐시된
인스턴스는 프로세스의 수명 동안 자신의 클래스를 살아 있게 유지하며, 이것이 싱글턴이 되게 하는 이유입니다. 설정 클래스를
동적으로 빌드하고 이를 수거해야 한다면, 사용을 마쳤을 때 `settings_clear_cache()`를 호출하세요. 그러면 캐시 항목이
버려집니다.

`settings_cached`와 `settings_clear_cache`는 `protected_namespaces`에 추가되므로, 이름이 둘 중 하나로 시작하는 필드를
정의하면 `UserWarning`이 발생합니다. 이미 그러한 필드가 있다면 이름을 바꾸거나 모델 설정에서
`protected_namespaces`를 재정의하세요.


## 비동기 환경

설정은 동기적으로 불러와집니다. dotenv, 시크릿, JSON, TOML, YAML 파일처럼 디스크에서 읽는 소스를 사용하면,
비동기 애플리케이션에서 설정 객체를 생성할 때 그 파일들을 읽는 동안 이벤트 루프가 차단될 수 있습니다.
비동기 컨텍스트에서 설정을 불러오거나 다시 불러오려면 워커 스레드에서 생성을 실행하세요:

```py
import asyncio
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

env_path = Path('example.env')
env_path.write_text('api_key=secret\n', encoding='utf-8')


class Settings(BaseSettings):
    api_key: str

    model_config = SettingsConfigDict(env_file=env_path)


async def load_settings() -> Settings:
    return await asyncio.to_thread(Settings)


settings = asyncio.run(load_settings())
print(settings.api_key)
#> secret

env_path.unlink(missing_ok=True)
```

캐시된 설정 객체를 다시 불러오려면, 공유 인스턴스를 제자리에서 변경하는 것보다 워커 스레드에서 새 인스턴스를 생성하고
캐시된 참조를 교체하는 것이 좋습니다:

```py
import asyncio
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

env_path = Path('example.env')
env_path.write_text('api_key=secret\n', encoding='utf-8')


class Settings(BaseSettings):
    api_key: str

    model_config = SettingsConfigDict(env_file=env_path)


cached_settings = Settings()


async def reload_settings() -> None:
    global cached_settings
    cached_settings = await asyncio.to_thread(Settings)


asyncio.run(reload_settings())
print(cached_settings.api_key)
#> secret

env_path.unlink(missing_ok=True)
```

참조를 다시 바인딩하는 것은 원자적이므로, 동시 독자는 항상 완전히 초기화된 객체를 관찰합니다. 반면
[제자리에서 다시 불러오기](#in-place-reloading)(`settings.__init__()`)는 실행되는 동안 객체를 변경하므로, 다시 불러오는 동안
설정을 읽는 코루틴은 부분적으로 업데이트된 상태를 볼 수 있습니다. 이에 의존한다면 애플리케이션 수준의 잠금으로
다시 불러오기와 모든 읽기를 보호하세요.

