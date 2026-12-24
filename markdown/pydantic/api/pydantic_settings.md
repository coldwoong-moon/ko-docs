<!-- 원문: https://docs.pydantic.dev/2.14/api/pydantic_settings/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

# Pydantic Settings

<a id="pydantic_settings"></a>

<a id="pydantic_settings.exceptions.SettingsError"></a>

## `SettingsError` {#pydantic_settings.SettingsError}

기반 클래스: `ValueError`

설정 관련 오류의 기반 예외입니다.

<a id="pydantic_settings.exceptions.IncompleteFieldDefinitionWarning"></a>

## `IncompleteFieldDefinitionWarning` {#pydantic_settings.IncompleteFieldDefinitionWarning}

기반 클래스: `UserWarning`

설정을 해석하는 동안 정의가 불완전한 필드가 사용되면 발생하는 경고입니다.

필드의 어노테이션에 해석되지 않은 전방 참조가 있으면 필드 정의가 불완전한 것이며, 이 경우 설정 소스가 그 값을 올바르게 해석하지 못할 수 있습니다.

<a id="pydantic_settings.sources.providers.pyproject.PyprojectTomlConfigSettingsSource"></a>

## `PyprojectTomlConfigSettingsSource` {#pydantic_settings.PyprojectTomlConfigSettingsSource}

```python
PyprojectTomlConfigSettingsSource(
    settings_cls: type[BaseSettings],
    toml_file: Path | None = None,
    _init_state: InitState | None = None,
)
```

기반 클래스: `TomlConfigSettingsSource`

`pyproject.toml` 파일에서 변수를 로드하는 소스 클래스입니다.

소스 코드: [`pydantic_settings/sources/providers/pyproject.py`](https://github.com/pydantic/pydantic-settings/blob/v2.16.4/pydantic_settings/sources/providers/pyproject.py#L22-L37)

<a id="pydantic_settings.sources.providers.json.JsonConfigSettingsSource"></a>

## `JsonConfigSettingsSource` {#pydantic_settings.JsonConfigSettingsSource}

```python
JsonConfigSettingsSource(
    settings_cls: type[BaseSettings],
    json_file: ConfigFileSourceType | None = DEFAULT_PATH,
    json_file_encoding: str | None = None,
    deep_merge: bool = False,
    _init_state: InitState | None = None,
)
```

기반 클래스: `InitSettingsSource`, `ConfigFileSourceMixin`

JSON 파일에서 변수를 로드하는 소스 클래스입니다.

소스 코드: [`pydantic_settings/sources/providers/json.py`](https://github.com/pydantic/pydantic-settings/blob/v2.16.4/pydantic_settings/sources/providers/json.py#L28-L43)

<a id="pydantic_settings.sources.providers.nested_secrets.NestedSecretsSettingsSource"></a>

## `NestedSecretsSettingsSource` {#pydantic_settings.NestedSecretsSettingsSource}

```python
NestedSecretsSettingsSource(
    file_secret_settings: PydanticBaseSettingsSource | SecretsSettingsSource,
    secrets_dir: Optional[PathType] = None,
    secrets_dir_missing: Literal['ok', 'warn', 'error'] | None = None,
    secrets_dir_max_size: int | None = None,
    secrets_case_sensitive: bool | None = None,
    secrets_prefix: str | None = None,
    secrets_nested_delimiter: str | None = None,
    secrets_nested_subdir: bool | None = None,
    case_sensitive: bool | None = None,
    env_prefix: str | None = None,
    _init_state: InitState | None = None,
)
```

기반 클래스: `EnvSettingsSource`

소스 코드: [`pydantic_settings/sources/providers/nested_secrets.py`](https://github.com/pydantic/pydantic-settings/blob/v2.16.4/pydantic_settings/sources/providers/nested_secrets.py#L24-L126)

<a id="pydantic_settings.sources.types.NoDecode"></a>

## `NoDecode` {#pydantic_settings.NoDecode}

필드 값의 디코딩을 막는 어노테이션입니다.

<a id="pydantic_settings.sources.types.ForceDecode"></a>

## `ForceDecode` {#pydantic_settings.ForceDecode}

필드 값의 디코딩을 강제하는 어노테이션입니다.

<a id="pydantic_settings.sources.providers.secrets.SecretsSettingsSource"></a>

## `SecretsSettingsSource` {#pydantic_settings.SecretsSettingsSource}

```python
SecretsSettingsSource(
    settings_cls: type[BaseSettings],
    secrets_dir: PathType | None = None,
    case_sensitive: bool | None = None,
    env_prefix: str | None = None,
    env_prefix_target: EnvPrefixTarget | None = None,
    env_ignore_empty: bool | None = None,
    env_parse_none_str: str | None = None,
    env_parse_enums: bool | None = None,
    _init_state: InitState | None = None,
    env_nested_delimiter: str | None = None,
    env_nested_max_split: int | None = None,
)
```

기반 클래스: `PydanticBaseEnvSettingsSource`

비밀 파일에서 설정 값을 로드하는 소스 클래스입니다.

소스 코드: [`pydantic_settings/sources/providers/secrets.py`](https://github.com/pydantic/pydantic-settings/blob/v2.16.4/pydantic_settings/sources/providers/secrets.py#L33-L64)

<a id="pydantic_settings.sources.providers.secrets.SecretsSettingsSource.find_case_path"></a>

### `find_case_path` {#pydantic_settings.SecretsSettingsSource.find_case_path}

`classmethod`

```python
find_case_path(
    dir_path: Path,
    file_name: str,
    case_sensitive: bool,
) -> Path | None
```

path 디렉터리 안에서 파일 이름과 일치하는 파일을 찾으며, 선택적으로 대소문자를 무시합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `dir_path` | `Path` | 디렉터리 경로입니다. | *필수* |
| `file_name` | `str` | 파일 이름입니다. | *필수* |
| `case_sensitive` | `bool` | 파일 이름을 대소문자를 구분하여 검색할지 여부입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `Path \| None` | 파일 경로이며, 디렉터리에 파일이 없으면 `None`입니다. |

소스 코드: [`pydantic_settings/sources/providers/secrets.py`](https://github.com/pydantic/pydantic-settings/blob/v2.16.4/pydantic_settings/sources/providers/secrets.py#L101-L117)

<a id="pydantic_settings.sources.providers.secrets.SecretsSettingsSource.get_field_value"></a>

### `get_field_value` {#pydantic_settings.SecretsSettingsSource.get_field_value}

```python
get_field_value(field: FieldInfo, field_name: str) -> tuple[Any, str, bool]
```

비밀 파일에서 필드의 값과, 값이 복합 값인지 판단하는 플래그를 가져옵니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `field` | `FieldInfo` | 필드입니다. | *필수* |
| `field_name` | `str` | 필드 이름입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `tuple[Any, str, bool]` | 값(파일이 없으면 `None`), 키, 값이 복합 값인지 판단하는 플래그를 담은 튜플입니다. |

소스 코드: [`pydantic_settings/sources/providers/secrets.py`](https://github.com/pydantic/pydantic-settings/blob/v2.16.4/pydantic_settings/sources/providers/secrets.py#L119-L174)

<a id="pydantic_settings.sources.providers.toml.TomlConfigSettingsSource"></a>

## `TomlConfigSettingsSource` {#pydantic_settings.TomlConfigSettingsSource}

```python
TomlConfigSettingsSource(
    settings_cls: type[BaseSettings],
    toml_file: ConfigFileSourceType | None = DEFAULT_PATH,
    toml_table_header: tuple[str, ...] | None = None,
    deep_merge: bool = False,
    _init_state: InitState | None = None,
)
```

기반 클래스: `InitSettingsSource`, `ConfigFileSourceMixin`

TOML 파일에서 변수를 로드하는 소스 클래스입니다.

소스 코드: [`pydantic_settings/sources/providers/toml.py`](https://github.com/pydantic/pydantic-settings/blob/v2.16.4/pydantic_settings/sources/providers/toml.py#L37-L59)

<a id="pydantic_settings.sources.providers.dotenv.DotEnvSettingsSource"></a>

## `DotEnvSettingsSource` {#pydantic_settings.DotEnvSettingsSource}

```python
DotEnvSettingsSource(
    settings_cls: type[BaseSettings],
    env_file: DotenvType | None = ENV_FILE_SENTINEL,
    env_file_encoding: str | None = None,
    dotenv_filtering: DotenvFiltering | None = None,
    case_sensitive: bool | None = None,
    env_prefix: str | None = None,
    env_prefix_target: EnvPrefixTarget | None = None,
    env_nested_delimiter: str | None = None,
    env_nested_max_split: int | None = None,
    env_ignore_empty: bool | None = None,
    env_parse_none_str: str | None = None,
    env_parse_enums: bool | None = None,
    env_file_depth: int | None = None,
    _init_state: InitState | None = None,
)
```

기반 클래스: `EnvSettingsSource`

env 파일에서 설정 값을 로드하는 소스 클래스입니다.

소스 코드: [`pydantic_settings/sources/providers/dotenv.py`](https://github.com/pydantic/pydantic-settings/blob/v2.16.4/pydantic_settings/sources/providers/dotenv.py#L39-L77)

<a id="pydantic_settings.sources.providers.yaml.YamlConfigSettingsSource"></a>

## `YamlConfigSettingsSource` {#pydantic_settings.YamlConfigSettingsSource}

```python
YamlConfigSettingsSource(
    settings_cls: type[BaseSettings],
    yaml_file: ConfigFileSourceType | None = DEFAULT_PATH,
    yaml_file_encoding: str | None = None,
    yaml_config_section: str | None = None,
    deep_merge: bool = False,
    _init_state: InitState | None = None,
)
```

기반 클래스: `InitSettingsSource`, `ConfigFileSourceMixin`

yaml 파일에서 변수를 로드하는 소스 클래스입니다.

소스 코드: [`pydantic_settings/sources/providers/yaml.py`](https://github.com/pydantic/pydantic-settings/blob/v2.16.4/pydantic_settings/sources/providers/yaml.py#L41-L79)

<a id="pydantic_settings.sources.providers.env.EnvSettingsSource"></a>

## `EnvSettingsSource` {#pydantic_settings.EnvSettingsSource}

```python
EnvSettingsSource(
    settings_cls: type[BaseSettings],
    case_sensitive: bool | None = None,
    env_prefix: str | None = None,
    env_prefix_target: EnvPrefixTarget | None = None,
    env_nested_delimiter: str | None = None,
    env_nested_max_split: int | None = None,
    env_ignore_empty: bool | None = None,
    env_parse_none_str: str | None = None,
    env_parse_enums: bool | None = None,
    _init_state: InitState | None = None,
)
```

기반 클래스: `PydanticBaseEnvSettingsSource`

환경 변수에서 설정 값을 로드하는 소스 클래스입니다.

소스 코드: [`pydantic_settings/sources/providers/env.py`](https://github.com/pydantic/pydantic-settings/blob/v2.16.4/pydantic_settings/sources/providers/env.py#L57-L89)

<a id="pydantic_settings.sources.providers.env.EnvSettingsSource.get_field_value"></a>

### `get_field_value` {#pydantic_settings.EnvSettingsSource.get_field_value}

```python
get_field_value(field: FieldInfo, field_name: str) -> tuple[Any, str, bool]
```

환경 변수에서 필드의 값과, 값이 복합 값인지 판단하는 플래그를 가져옵니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `field` | `FieldInfo` | 필드입니다. | *필수* |
| `field_name` | `str` | 필드 이름입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `tuple[Any, str, bool]` | 값(찾지 못하면 `None`), 키, 값이 복합 값인지 판단하는 플래그를 담은 튜플입니다. |

소스 코드: [`pydantic_settings/sources/providers/env.py`](https://github.com/pydantic/pydantic-settings/blob/v2.16.4/pydantic_settings/sources/providers/env.py#L101-L122)

<a id="pydantic_settings.sources.providers.env.EnvSettingsSource.prepare_field_value"></a>

### `prepare_field_value` {#pydantic_settings.EnvSettingsSource.prepare_field_value}

```python
prepare_field_value(
    field_name: str,
    field: FieldInfo,
    value: Any,
    value_is_complex: bool,
) -> Any
```

필드의 값을 준비합니다.

* 중첩 필드의 값을 추출합니다.
* 복합 필드의 값을 Python 객체로 역직렬화합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `field` | `FieldInfo` | 필드입니다. | *필수* |
| `field_name` | `str` | 필드 이름입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `Any` | 필드에 맞게 준비된 값을 담은 튜플입니다. |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `ValuesError` | 복합 필드의 값을 역직렬화하는 중에 오류가 있는 경우입니다. |

소스 코드: [`pydantic_settings/sources/providers/env.py`](https://github.com/pydantic/pydantic-settings/blob/v2.16.4/pydantic_settings/sources/providers/env.py#L124-L170)

<a id="pydantic_settings.sources.providers.env.EnvSettingsSource.next_field"></a>

### `next_field` {#pydantic_settings.EnvSettingsSource.next_field}

```python
next_field(
    field: FieldInfo | Any | None,
    key: str,
    case_sensitive: bool | None = None,
) -> FieldInfo | None
```

키(환경 변수 이름)로 하위 모델에서 필드를 찾습니다.

다음과 같은 모델이 있다고 하겠습니다.

    ```py
    class SubSubModel(BaseSettings):
        dvals: Dict

    class SubModel(BaseSettings):
        vals: list[str]
        sub_sub_model: SubSubModel

    class Cfg(BaseSettings):
        sub_model: SubModel
    ```

!!! then "그러면 다음과 같습니다."
    next_field(sub_model, 'vals')는 `SubModel` 클래스의 `vals` 필드를 반환하고, next_field(sub_model, 'sub_sub_model')은 `SubModel` 클래스의 `sub_sub_model` 필드를 반환합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `field` | `FieldInfo \| Any \| None` | 필드입니다. | *필수* |
| `key` | `str` | 키(환경 변수 이름)입니다. | *필수* |
| `case_sensitive` | `bool \| None` | 키를 대소문자를 구분하여 검색할지 여부입니다. | `None` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `FieldInfo \| None` | 다음 필드를 찾으면 그 필드, 그렇지 않으면 `None`입니다. |

소스 코드: [`pydantic_settings/sources/providers/env.py`](https://github.com/pydantic/pydantic-settings/blob/v2.16.4/pydantic_settings/sources/providers/env.py#L241-L297)

<a id="pydantic_settings.sources.providers.env.EnvSettingsSource.explode_env_vars"></a>

### `explode_env_vars` {#pydantic_settings.EnvSettingsSource.explode_env_vars}

```python
explode_env_vars(
    field_name: str,
    field: FieldInfo,
    env_vars: Mapping[str, str | None],
) -> dict[str, Any]
```

env_vars를 처리하여 env_nested_delimiter를 포함하는 키의 값을 중첩 딕셔너리로 추출합니다.

단일 필드에 적용되므로 env_var 접두사로 필터링합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `field_name` | `str` | 필드 이름입니다. | *필수* |
| `field` | `FieldInfo` | 필드입니다. | *필수* |
| `env_vars` | `Mapping[str, str \| None]` | 환경 변수입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `dict[str, Any]` | 중첩된 환경 변수 값에서 추출한 값을 담은 딕셔너리입니다. |

소스 코드: [`pydantic_settings/sources/providers/env.py`](https://github.com/pydantic/pydantic-settings/blob/v2.16.4/pydantic_settings/sources/providers/env.py#L299-L376)

<a id="pydantic_settings.main.SettingsConfigDict"></a>

## `SettingsConfigDict` {#pydantic_settings.SettingsConfigDict}

기반 클래스: `ConfigDict`

<a id="pydantic_settings.main.SettingsConfigDict.yaml_config_section"></a>

### `yaml_config_section` {#pydantic_settings.SettingsConfigDict.yaml_config_section}

`instance-attribute`

```python
yaml_config_section: str | None
```

YAML 파일에서 설정을 로드할 섹션을 지정합니다. 중첩 경로에 점 표기법을 지원합니다(예: 'config.app.settings'). 제공하면 지정된 섹션에서 설정이 로드됩니다. YAML 파일에 여러 구성 섹션이 있고 그중 특정 부분만 설정 모델에 로드하려는 경우에 유용합니다.

<a id="pydantic_settings.main.SettingsConfigDict.env_file_depth"></a>

### `env_file_depth` {#pydantic_settings.SettingsConfigDict.env_file_depth}

`instance-attribute`

```python
env_file_depth: int
```

env 파일을 찾기 위해 현재 작업 디렉터리에서 **위로** 올라갈 수준의 수입니다.

현재 작업 디렉터리에서 env 파일을 찾지 못한 경우에만 사용됩니다.

<a id="pydantic_settings.main.SettingsConfigDict.pyproject_toml_depth"></a>

### `pyproject_toml_depth` {#pydantic_settings.SettingsConfigDict.pyproject_toml_depth}

`instance-attribute`

```python
pyproject_toml_depth: int
```

pyproject.toml 파일을 찾기 위해 현재 작업 디렉터리에서 **위로** 올라갈 수준의 수입니다.

현재 작업 디렉터리에서 pyproject.toml 파일을 찾지 못한 경우에만 사용됩니다.

<a id="pydantic_settings.main.SettingsConfigDict.pyproject_toml_table_header"></a>

### `pyproject_toml_table_header` {#pydantic_settings.SettingsConfigDict.pyproject_toml_table_header}

`instance-attribute`

```python
pyproject_toml_table_header: tuple[str, ...]
```

변수를 채울 때 사용할 pyproject.toml 파일 안의 TOML 테이블 헤더입니다. `.`이 포함된 헤더를 처리할 수 있도록 `str`이 아니라 `tuple[str, ...]`로 제공합니다.

예를 들어 `toml_table_header = ("tool", "my.tool", "foo")`를 사용하면 헤더가 `[tool."my.tool".foo]`인 테이블에서 변수 값을 채울 수 있습니다.

루트 테이블을 사용하려면 이 구성 설정을 제외하거나 빈 튜플을 제공하세요.

<a id="pydantic_settings.main.SettingsConfigDict.toml_table_header"></a>

### `toml_table_header` {#pydantic_settings.SettingsConfigDict.toml_table_header}

`instance-attribute`

```python
toml_table_header: tuple[str, ...]
```

변수를 채울 때 사용할 TOML 파일 안의 TOML 테이블 헤더입니다. `pyproject_toml_table_header`와 비슷하지만 일반적인 TOML 파일 처리를 위한 것입니다.

기본값은 루트 테이블을 사용하는 것, 즉 테이블 헤더가 없는 것입니다.

<a id="pydantic_settings.sources.base.PydanticBaseSettingsSource"></a>

## `PydanticBaseSettingsSource` {#pydantic_settings.PydanticBaseSettingsSource}

```python
PydanticBaseSettingsSource(
    settings_cls: type[BaseSettings],
    _init_state: InitState | None = None,
)
```

기반 클래스: `ABC`

설정 소스의 추상 기반 클래스이며, 모든 설정 소스 클래스는 이 클래스를 상속해야 합니다.

소스 코드: [`pydantic_settings/sources/base.py`](https://github.com/pydantic/pydantic-settings/blob/v2.16.4/pydantic_settings/sources/base.py#L115-L120)

<a id="pydantic_settings.sources.base.PydanticBaseSettingsSource.current_state"></a>

### `current_state` {#pydantic_settings.PydanticBaseSettingsSource.current_state}

`property`

```python
current_state: dict[str, Any]
```

이전 설정 소스들이 채운, 설정의 현재 상태입니다.

<a id="pydantic_settings.sources.base.PydanticBaseSettingsSource.settings_sources_data"></a>

### `settings_sources_data` {#pydantic_settings.PydanticBaseSettingsSource.settings_sources_data}

`property`

```python
settings_sources_data: dict[str, dict[str, Any]]
```

모든 이전 설정 소스의 상태입니다.

<a id="pydantic_settings.sources.base.PydanticBaseSettingsSource.get_field_value"></a>

### `get_field_value` {#pydantic_settings.PydanticBaseSettingsSource.get_field_value}

`abstractmethod`

```python
get_field_value(field: FieldInfo, field_name: str) -> tuple[Any, str, bool]
```

값, 모델 생성을 위한 키, 값이 복합 값인지 판단하는 플래그를 가져옵니다.

모든 설정 소스 클래스에서 재정의해야 하는 추상 메서드입니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `field` | `FieldInfo` | 필드입니다. | *필수* |
| `field_name` | `str` | 필드 이름입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `tuple[Any, str, bool]` | 값, 키, 값이 복합 값인지 판단하는 플래그를 담은 튜플입니다. |

소스 코드: [`pydantic_settings/sources/base.py`](https://github.com/pydantic/pydantic-settings/blob/v2.16.4/pydantic_settings/sources/base.py#L150-L163)

<a id="pydantic_settings.sources.base.PydanticBaseSettingsSource.field_is_complex"></a>

### `field_is_complex` {#pydantic_settings.PydanticBaseSettingsSource.field_is_complex}

```python
field_is_complex(field: FieldInfo) -> bool
```

필드가 복합 필드인지 확인합니다. 복합 필드이면 JSON으로 파싱을 시도합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `field` | `FieldInfo` | 필드입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `bool` | 필드가 복합 필드인지 여부입니다. |

소스 코드: [`pydantic_settings/sources/base.py`](https://github.com/pydantic/pydantic-settings/blob/v2.16.4/pydantic_settings/sources/base.py#L165-L175)

<a id="pydantic_settings.sources.base.PydanticBaseSettingsSource.prepare_field_value"></a>

### `prepare_field_value` {#pydantic_settings.PydanticBaseSettingsSource.prepare_field_value}

```python
prepare_field_value(
    field_name: str,
    field: FieldInfo,
    value: Any,
    value_is_complex: bool,
) -> Any
```

필드의 값을 준비합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `field_name` | `str` | 필드 이름입니다. | *필수* |
| `field` | `FieldInfo` | 필드입니다. | *필수* |
| `value` | `Any` | 준비해야 하는 필드의 값입니다. | *필수* |
| `value_is_complex` | `bool` | 값이 복합 값인지 판단하는 플래그입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `Any` | 준비된 값입니다. |

소스 코드: [`pydantic_settings/sources/base.py`](https://github.com/pydantic/pydantic-settings/blob/v2.16.4/pydantic_settings/sources/base.py#L177-L192)

<a id="pydantic_settings.sources.base.PydanticBaseSettingsSource.decode_complex_value"></a>

### `decode_complex_value` {#pydantic_settings.PydanticBaseSettingsSource.decode_complex_value}

```python
decode_complex_value(field_name: str, field: FieldInfo, value: Any) -> Any
```

복합 필드의 값을 디코딩합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `field_name` | `str` | 필드 이름입니다. | *필수* |
| `field` | `FieldInfo` | 필드입니다. | *필수* |
| `value` | `Any` | 준비해야 하는 필드의 값입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `Any` | 이후 준비 과정에 사용할 디코딩된 값입니다. |

소스 코드: [`pydantic_settings/sources/base.py`](https://github.com/pydantic/pydantic-settings/blob/v2.16.4/pydantic_settings/sources/base.py#L194-L212)

<a id="pydantic_settings.sources.providers.azure.AzureKeyVaultSettingsSource"></a>

## `AzureKeyVaultSettingsSource` {#pydantic_settings.AzureKeyVaultSettingsSource}

```python
AzureKeyVaultSettingsSource(
    settings_cls: type[BaseSettings],
    url: str,
    credential: TokenCredential,
    dash_to_underscore: bool = False,
    case_sensitive: bool | None = None,
    snake_case_conversion: bool = False,
    env_prefix: str | None = None,
    env_parse_none_str: str | None = None,
    env_parse_enums: bool | None = None,
    _init_state: InitState | None = None,
)
```

기반 클래스: `EnvSettingsSource`

소스 코드: [`pydantic_settings/sources/providers/azure.py`](https://github.com/pydantic/pydantic-settings/blob/v2.16.4/pydantic_settings/sources/providers/azure.py#L138-L165)

<a id="pydantic_settings.main.BaseSettings"></a>

## `BaseSettings` {#pydantic_settings.BaseSettings}

```python
BaseSettings(
    _case_sensitive: bool | None = None,
    _nested_model_default_partial_update: bool | None = None,
    _env_prefix: str | None = None,
    _env_prefix_target: EnvPrefixTarget | None = None,
    _env_file: DotenvType | None = ENV_FILE_SENTINEL,
    _env_file_encoding: str | None = None,
    _env_file_depth: int | None = None,
    _env_ignore_empty: bool | None = None,
    _env_nested_delimiter: str | None = None,
    _env_nested_max_split: int | None = None,
    _env_parse_none_str: str | None = None,
    _env_parse_enums: bool | None = None,
    _cli_prog_name: str | None = None,
    _cli_parse_args: bool | list[str] | tuple[str, ...] | None = None,
    _cli_settings_source: CliSettingsSource[Any] | None = None,
    _cli_parse_none_str: str | None = None,
    _cli_hide_none_type: bool | None = None,
    _cli_avoid_json: bool | None = None,
    _cli_enforce_required: bool | None = None,
    _cli_use_class_docs_for_groups: bool | None = None,
    _cli_show_env_vars: bool | None = None,
    _cli_exit_on_error: bool | None = None,
    _cli_prefix: str | None = None,
    _cli_flag_prefix_char: str | None = None,
    _cli_implicit_flags: bool | Literal['dual', 'toggle'] | None = None,
    _cli_ignore_unknown_args: bool | None = None,
    _cli_kebab_case: bool | Literal['all', 'no_enums'] | None = None,
    _cli_shortcuts: Mapping[str, str | list[str]] | None = None,
    _secrets_dir: PathType | None = None,
    _build_sources: tuple[tuple[PydanticBaseSettingsSource, ...], dict[str, Any]] | None = None,
    **values: Any,
)
```

기반 클래스: `BaseModel`

환경 변수로 값을 재정의할 수 있게 하는, 설정의 기반 클래스입니다.

프로덕션에서 코드에 저장하고 싶지 않은 비밀 값에 유용하며, docker(-compose), Heroku, 모든 12 factor 앱 설계와 잘 어울립니다.

아래의 모든 어트리뷰트는 `model_config`를 통해 설정할 수 있습니다.

**매개변수:**

- **`_case_sensitive`** (`bool | None`) (기본값: `None`)

    환경 변수와 CLI 변수 이름을 대소문자를 구분하여 읽을지 여부입니다. 기본값은 `None`입니다.

- **`_nested_model_default_partial_update`** (`bool | None`) (기본값: `None`)

    중첩 모델의 기본 객체 필드에 부분 업데이트를 허용할지 여부입니다. 기본값은 `False`입니다.

- **`_env_prefix`** (`str | None`) (기본값: `None`)

    모든 환경 변수의 접두사입니다. 기본값은 `None`입니다.

- **`_env_prefix_target`** (`EnvPrefixTarget | None`) (기본값: `None`)

    `_env_prefix`가 적용되는 대상입니다. 기본값: `variable`.

- **`_env_file`** (`DotenvType | None`) (기본값: `ENV_FILE_SENTINEL`)

    설정 값을 로드할 env 파일(하나 또는 여러 개)입니다. 기본값은 `Path('')`이며, 이는 `model_config['env_file']`의 값을 사용해야 함을 의미합니다. env 파일에서 환경 변수를 로드하지 않음을 나타내기 위해 `None`을 전달할 수도 있습니다.

- **`_env_file_encoding`** (`str | None`) (기본값: `None`)

    env 파일의 인코딩입니다(예: `'latin-1'`). 기본값은 `None`입니다.

- **`_env_file_depth`** (`int | None`) (기본값: `None`)

    현재 작업 디렉터리에서 env 파일을 찾지 못한 경우 검색할 부모 디렉터리의 수입니다. 기본값은 `0`(검색하지 않음)입니다.

- **`_env_ignore_empty`** (`bool | None`) (기본값: `None`)

    값이 빈 문자열인 환경 변수를 무시합니다. 기본값은 `False`입니다.

- **`_env_nested_delimiter`** (`str | None`) (기본값: `None`)

    중첩된 환경 변수 값의 구분자입니다. 기본값은 `None`입니다.

- **`_env_nested_max_split`** (`int | None`) (기본값: `None`)

    중첩된 환경 변수 값의 최대 중첩 깊이입니다. 기본값은 `None`이며, 제한이 없음을 의미합니다.

- **`_env_parse_none_str`** (`str | None`) (기본값: `None`)

    `None` type(None)으로 파싱해야 하는 환경 변수 문자열 값입니다(예: "null", "void", "None" 등). 기본값은 `None` type(None)이며, 파싱하지 않아야 함을 의미합니다.

- **`_env_parse_enums`** (`bool | None`) (기본값: `None`)

    열거형 필드 이름을 값으로 파싱합니다. 기본값은 `None.`이며, 파싱하지 않아야 함을 의미합니다.

- **`_cli_prog_name`** (`str | None`) (기본값: `None`)

    도움말 텍스트에 표시할 CLI 프로그램 이름입니다. _cli_parse_args가 `None`이면 기본값은 `None`입니다. 그렇지 않으면 기본값은 sys.argv[0]입니다.

- **`_cli_parse_args`** (`bool | list[str] | tuple[str, ...] | None`) (기본값: `None`)

    파싱할 CLI 인수의 리스트입니다. 기본값은 None입니다. `True`로 설정하면 기본값은 sys.argv[1:]입니다.

- **`_cli_settings_source`** (`CliSettingsSource[Any] | None`) (기본값: `None`)

    기본 CLI 설정 소스를 사용자가 정의한 인스턴스로 재정의합니다. 기본값은 None입니다.

- **`_cli_parse_none_str`** (`str | None`) (기본값: `None`)

    `None` type(None)으로 파싱해야 하는 CLI 문자열 값입니다(예: "null", "void", "None" 등). 기본값은 _env_parse_none_str이 설정된 경우 그 값입니다. 그렇지 않으면 _cli_avoid_json이 `False`일 때 "null", _cli_avoid_json이 `True`일 때 "None"입니다.

- **`_cli_hide_none_type`** (`bool | None`) (기본값: `None`)

    CLI 도움말 텍스트에서 `None` 값을 숨깁니다. 기본값은 `False`입니다.

- **`_cli_avoid_json`** (`bool | None`) (기본값: `None`)

    CLI 도움말 텍스트에서 복잡한 JSON 객체를 피합니다. 기본값은 `False`입니다.

- **`_cli_enforce_required`** (`bool | None`) (기본값: `None`)

    CLI에서 필수 필드를 강제합니다. 기본값은 `False`입니다.

- **`_cli_use_class_docs_for_groups`** (`bool | None`) (기본값: `None`)

    CLI 그룹 도움말 텍스트에 필드 설명 대신 클래스 docstring을 사용합니다. 기본값은 `False`입니다.

- **`_cli_show_env_vars`** (`bool | None`) (기본값: `None`)

    CLI 도움말 텍스트에 해석된 환경 변수 이름을 표시합니다. 기본값은 `False`입니다.

- **`_cli_exit_on_error`** (`bool | None`) (기본값: `None`)

    오류가 발생했을 때 내부 파서가 오류 정보와 함께 종료할지 결정합니다. 기본값은 `True`입니다.

- **`_cli_prefix`** (`str | None`) (기본값: `None`)

    루트 파서 명령줄 인수의 접두사입니다. 기본값은 ""입니다.

- **`_cli_flag_prefix_char`** (`str | None`) (기본값: `None`)

    CLI 선택적 인수에 사용할 플래그 접두 문자입니다. 기본값은 '-'입니다.

- **`_cli_implicit_flags`** (`bool | Literal['dual', 'toggle'] | None`) (기본값: `None`)

    `bool` 필드가 CLI 플래그로 노출되는 방식을 제어합니다.

    - False(기본값): 암시적 플래그가 생성되지 않으며, 불리언은 명시적으로 설정해야 합니다(예: --flag=true).
    - True / 'dual': 선택적 불리언 필드가 긍정 형태와 부정 형태를 모두 생성합니다(--flag 및 --no-flag).
    - 'toggle': 필수 불리언 필드는 'dual' 모드로 유지되고, 선택적 불리언 필드는 기본값에 맞춘 단일
      플래그를 생성합니다(default=False이면 --flag를, default=True이면 --no-flag를 노출).

- **`_cli_ignore_unknown_args`** (`bool | None`) (기본값: `None`)

    알 수 없는 CLI 인수를 무시하고 알려진 인수만 파싱할지 여부입니다. 기본값은 `False`입니다.

- **`_cli_kebab_case`** (`bool | Literal['all', 'no_enums'] | None`) (기본값: `None`)

    CLI 인수에 케밥 표기법을 사용합니다. 기본값은 `False`입니다.

- **`_cli_shortcuts`** (`Mapping[str, str | list[str]] | None`) (기본값: `None`)

    대상 필드 이름과 별칭 이름의 매핑입니다. 기본값은 `None`입니다.

- **`_secrets_dir`** (`PathType | None`) (기본값: `None`)

    비밀 파일 디렉터리 또는 디렉터리의 시퀀스입니다. 기본값은 `None`입니다.

- **`_build_sources`** (`tuple[tuple[PydanticBaseSettingsSource, ...], dict[str, Any]] | None`) (기본값: `None`)

    인스턴스 생성 값을 구성하는 데 사용할, 미리 초기화된 소스와 init 키워드 인수입니다. 기본값은 `None`입니다.

소스 코드: [`pydantic_settings/main.py`](https://github.com/pydantic/pydantic-settings/blob/v2.16.4/pydantic_settings/main.py#L221-L292)

<a id="pydantic_settings.main.BaseSettings.settings_cached"></a>

### `settings_cached` {#pydantic_settings.BaseSettings.settings_cached}

`classmethod`

```python
settings_cached() -> Self
```

이 설정 클래스의 캐시된 기본 설정 인스턴스를 반환합니다.

인스턴스는 처음 사용할 때 생성되고 이후에 재사용됩니다. 서브클래스는 별도로 캐시되므로, 어떤 클래스를 캐시해도 그 부모나 자식에는 영향을 주지 않습니다.

소스 코드: [`pydantic_settings/main.py`](https://github.com/pydantic/pydantic-settings/blob/v2.16.4/pydantic_settings/main.py#L294-L320)

<a id="pydantic_settings.main.BaseSettings.settings_clear_cache"></a>

### `settings_clear_cache` {#pydantic_settings.BaseSettings.settings_clear_cache}

`classmethod`

```python
settings_clear_cache() -> None
```

이 설정 클래스의 캐시된 기본 설정 인스턴스가 있으면 제거합니다.

정확히 이 클래스의 캐시 항목만 제거됩니다. 서브클래스는 자체 캐시된 인스턴스를 유지하므로 개별적으로 지워야 합니다.

이미 진행 중인 `settings_cached()` 호출은 빌드 중이던 인스턴스를 여전히 반환할 수 있으므로, 캐시를 지워도 다른 스레드가 가진 참조가 소급하여 무효화되지는 않습니다.

소스 코드: [`pydantic_settings/main.py`](https://github.com/pydantic/pydantic-settings/blob/v2.16.4/pydantic_settings/main.py#L322-L333)

<a id="pydantic_settings.main.BaseSettings.settings_customise_sources"></a>

### `settings_customise_sources` {#pydantic_settings.BaseSettings.settings_customise_sources}

`classmethod`

```python
settings_customise_sources(
    settings_cls: type[BaseSettings],
    init_settings: PydanticBaseSettingsSource,
    env_settings: PydanticBaseSettingsSource,
    dotenv_settings: PydanticBaseSettingsSource,
    file_secret_settings: PydanticBaseSettingsSource,
) -> tuple[PydanticBaseSettingsSource, ...]
```

설정 값을 로드하는 소스와 그 순서를 정의합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `settings_cls` | `type[BaseSettings]` | Settings 클래스입니다. | *필수* |
| `init_settings` | `PydanticBaseSettingsSource` | `InitSettingsSource` 인스턴스입니다. | *필수* |
| `env_settings` | `PydanticBaseSettingsSource` | `EnvSettingsSource` 인스턴스입니다. | *필수* |
| `dotenv_settings` | `PydanticBaseSettingsSource` | `DotEnvSettingsSource` 인스턴스입니다. | *필수* |
| `file_secret_settings` | `PydanticBaseSettingsSource` | `SecretsSettingsSource` 인스턴스입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `tuple[PydanticBaseSettingsSource, ...]` | 설정 값을 로드하는 소스와 그 순서를 담은 튜플입니다. |

소스 코드: [`pydantic_settings/main.py`](https://github.com/pydantic/pydantic-settings/blob/v2.16.4/pydantic_settings/main.py#L335-L357)

<a id="pydantic_settings.sources.providers.gcp.GoogleSecretManagerSettingsSource"></a>

## `GoogleSecretManagerSettingsSource` {#pydantic_settings.GoogleSecretManagerSettingsSource}

```python
GoogleSecretManagerSettingsSource(
    settings_cls: type[BaseSettings],
    credentials: Credentials | None = None,
    project_id: str | None = None,
    env_prefix: str | None = None,
    env_parse_none_str: str | None = None,
    env_parse_enums: bool | None = None,
    secret_client: SecretManagerServiceClient | None = None,
    case_sensitive: bool | None = True,
    project_id_field: str = 'project_id',
    _init_state: InitState | None = None,
)
```

기반 클래스: `EnvSettingsSource`

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `project_id` | `str \| None` | 비밀 값을 읽을 GCP 프로젝트입니다. 제공하지 않으면 지연 해석됩니다(아래 참고). | `None` |
| `project_id_field` | `str` | ``project_id``가 명시적으로 전달되지 않은 경우 ``project_id``로 사용할, 이전(우선순위가 더 높은) 설정 소스가 채운 키입니다. 이 값은 이전 소스가 ``current_state``에서 사용한 키(일반적으로 필드 이름 또는 선호하는 별칭)와 일치해야 합니다. 예를 들어 ``some_field: str = Field(alias='GCP_PROJECT')``이면 이전 환경 변수 소스가 ``'GCP_PROJECT'`` 아래에 값을 노출합니다. 기본값은 ``'project_id'``입니다. | `'project_id'` |

``project_id``는 이전 소스가 해석한 설정에서 가져올 수 있도록 생성 시점이 아니라 :meth:`__call__`에서 지연 해석됩니다(이 설정은 소스가 호출된 후에만 ``current_state``를 통해 사용할 수 있습니다). 해석 순서는 다음과 같습니다.

1. 명시적인 ``project_id`` 인수
2. 이전 설정 소스의 ``project_id_field`` 값
3. ``google.auth.default()``

소스 코드: [`pydantic_settings/sources/providers/gcp.py`](https://github.com/pydantic/pydantic-settings/blob/v2.16.4/pydantic_settings/sources/providers/gcp.py#L189-L248)

<a id="pydantic_settings.sources.providers.gcp.GoogleSecretManagerSettingsSource.get_field_value"></a>

### `get_field_value` {#pydantic_settings.GoogleSecretManagerSettingsSource.get_field_value}

```python
get_field_value(field: FieldInfo, field_name: str) -> tuple[Any, str, bool]
```

GCP Secret Manager에서 비밀 값을 가져오도록 get_field_value를 재정의합니다. 특정 SecretVersion을 지정하는 SecretVersion 메타데이터 필드를 찾습니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `field` | `FieldInfo` | 값을 가져올 필드입니다. | *필수* |
| `field_name` | `str` | 필드의 선언된 이름입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `Any` | (value, key, value_is_complex) 튜플이며, 여기서 `key`는 |
| `str` | 모델을 채우는 데 사용되는 식별자입니다(구성에 따라 필드 이름 또는 |
| `bool` | 별칭). |

소스 코드: [`pydantic_settings/sources/providers/gcp.py`](https://github.com/pydantic/pydantic-settings/blob/v2.16.4/pydantic_settings/sources/providers/gcp.py#L271-L328)

<a id="pydantic_settings.sources.providers.cli.CliSettingsSource"></a>

## `CliSettingsSource` {#pydantic_settings.CliSettingsSource}

```python
CliSettingsSource(
    settings_cls: type[BaseSettings],
    cli_prog_name: str | None = None,
    cli_parse_args: bool | list[str] | tuple[str, ...] | None = None,
    cli_parse_none_str: str | None = None,
    cli_hide_none_type: bool | None = None,
    cli_avoid_json: bool | None = None,
    cli_enforce_required: bool | None = None,
    cli_use_class_docs_for_groups: bool | None = None,
    cli_show_env_vars: bool | None = None,
    cli_exit_on_error: bool | None = None,
    cli_prefix: str | None = None,
    cli_flag_prefix_char: str | None = None,
    cli_implicit_flags: bool | Literal['dual', 'toggle'] | None = None,
    cli_ignore_unknown_args: bool | None = None,
    cli_kebab_case: bool | Literal['all', 'no_enums'] | None = None,
    cli_shortcuts: Mapping[str, str | list[str]] | None = None,
    case_sensitive: bool | None = True,
    root_parser: Any = None,
    parse_args_method: Callable[..., Any] | None = None,
    add_argument_method: Callable[..., Any] | None = ArgumentParser.add_argument,
    add_argument_group_method: Callable[..., Any] | None = ArgumentParser.add_argument_group,
    add_parser_method: Callable[..., Any] | None = _SubParsersAction.add_parser,
    add_subparsers_method: Callable[..., Any] | None = ArgumentParser.add_subparsers,
    format_help_method: Callable[..., Any] | None = ArgumentParser.format_help,
    formatter_class: Any = RawDescriptionHelpFormatter,
    _env_settings_source: EnvSettingsSource | None = None,
    _init_state: InitState | None = None,
)
```

기반 클래스: `EnvSettingsSource`, `Generic[T]`

CLI에서 설정 값을 로드하는 소스 클래스입니다.

!!! note "Note"
    `CliSettingsSource`는 파서 메서드를 사용하여 `settings_cls` 필드를 명령줄 인수로 추가함으로써 `root_parser` 객체와 연결됩니다. `CliSettingsSource`의 내부 파서 표현은 `argparse` 파싱 라이브러리를 기반으로 하므로, 파서 메서드는 `argparse` 라이브러리의 해당 메서드와 같은 어트리뷰트를 지원해야 합니다.

**매개변수:**

- **`cli_prog_name`** (`str | None`) (기본값: `None`)

    도움말 텍스트에 표시할 CLI 프로그램 이름입니다. cli_parse_args가 `None`이면 기본값은 `None`입니다. 그렇지 않으면 기본값은 sys.argv[0]입니다.

- **`cli_parse_args`** (`bool | list[str] | tuple[str, ...] | None`) (기본값: `None`)

    파싱할 CLI 인수의 리스트입니다. 기본값은 None입니다. `True`로 설정하면 기본값은 sys.argv[1:]입니다.

- **`cli_parse_none_str`** (`str | None`) (기본값: `None`)

    `None` type(None)으로 파싱해야 하는 CLI 문자열 값입니다(예: "null", "void", "None" 등). 기본값은 cli_avoid_json이 `False`이면 "null", cli_avoid_json이 `True`이면 "None"입니다.

- **`cli_hide_none_type`** (`bool | None`) (기본값: `None`)

    CLI 도움말 텍스트에서 `None` 값을 숨깁니다. 기본값은 `False`입니다.

- **`cli_avoid_json`** (`bool | None`) (기본값: `None`)

    CLI 도움말 텍스트에서 복잡한 JSON 객체를 피합니다. 기본값은 `False`입니다.

- **`cli_enforce_required`** (`bool | None`) (기본값: `None`)

    CLI에서 필수 필드를 강제합니다. 기본값은 `False`입니다.

- **`cli_use_class_docs_for_groups`** (`bool | None`) (기본값: `None`)

    CLI 그룹 도움말 텍스트에 필드 설명 대신 클래스 docstring을 사용합니다. 기본값은 `False`입니다.

- **`cli_show_env_vars`** (`bool | None`) (기본값: `None`)

    CLI 도움말 텍스트에 해석된 환경 변수 이름을 표시합니다. 기본값은 `False`입니다.

- **`cli_exit_on_error`** (`bool | None`) (기본값: `None`)

    오류가 발생했을 때 내부 파서가 오류 정보와 함께 종료할지 결정합니다. 기본값은 `True`입니다.

- **`cli_prefix`** (`str | None`) (기본값: `None`)

    루트 파서 아래에 추가되는 명령줄 인수의 접두사입니다. 기본값은 ""입니다.

- **`cli_flag_prefix_char`** (`str | None`) (기본값: `None`)

    CLI 선택적 인수에 사용할 플래그 접두 문자입니다. 기본값은 '-'입니다.

- **`cli_implicit_flags`** (`bool | Literal['dual', 'toggle'] | None`) (기본값: `None`)

    `bool` 필드가 CLI 플래그로 노출되는 방식을 제어합니다.

    - False(기본값): 암시적 플래그가 생성되지 않으며, 불리언은 명시적으로 설정해야 합니다(예: --flag=true).
    - True / 'dual': 선택적 불리언 필드가 긍정 형태와 부정 형태를 모두 생성합니다(--flag 및 --no-flag).
    - 'toggle': 필수 불리언 필드는 'dual' 모드로 유지되고, 선택적 불리언 필드는 기본값에 맞춘 단일
      플래그를 생성합니다(default=False이면 --flag를, default=True이면 --no-flag를 노출).

- **`cli_ignore_unknown_args`** (`bool | None`) (기본값: `None`)

    알 수 없는 CLI 인수를 무시하고 알려진 인수만 파싱할지 여부입니다. 기본값은 `False`입니다.

- **`cli_kebab_case`** (`bool | Literal['all', 'no_enums'] | None`) (기본값: `None`)

    CLI 인수에 케밥 표기법을 사용합니다. 기본값은 `False`입니다.

- **`cli_shortcuts`** (`Mapping[str, str | list[str]] | None`) (기본값: `None`)

    대상 필드 이름과 별칭 이름의 매핑입니다. 기본값은 `None`입니다.

- **`case_sensitive`** (`bool | None`) (기본값: `True`)

    CLI "--arg" 이름을 대소문자를 구분하여 읽을지 여부입니다. 기본값은 `True`입니다. 참고: 대소문자를 구분하지 않는 일치는 내부 루트 파서에서만 지원되며 CLI 하위 명령에는 적용되지 않습니다.

- **`root_parser`** (`Any`) (기본값: `None`)

    루트 파서 객체입니다.

- **`parse_args_method`** (`Callable[..., Any] | None`) (기본값: `None`)

    루트 파서의 인수 파싱 메서드입니다. 기본값은 `argparse.ArgumentParser.parse_args`입니다.

- **`add_argument_method`** (`Callable[..., Any] | None`) (기본값: `ArgumentParser.add_argument`)

    루트 파서의 인수 추가 메서드입니다. 기본값은 `argparse.ArgumentParser.add_argument`입니다.

- **`add_argument_group_method`** (`Callable[..., Any] | None`) (기본값: `ArgumentParser.add_argument_group`)

    루트 파서의 인수 그룹 추가 메서드입니다. 기본값은 `argparse.ArgumentParser.add_argument_group`입니다.

- **`add_parser_method`** (`Callable[..., Any] | None`) (기본값: `_SubParsersAction.add_parser`)

    루트 파서의 새 파서(하위 명령) 추가 메서드입니다. 기본값은 `argparse._SubParsersAction.add_parser`입니다.

- **`add_subparsers_method`** (`Callable[..., Any] | None`) (기본값: `ArgumentParser.add_subparsers`)

    루트 파서의 하위 파서(하위 명령) 추가 메서드입니다. 기본값은 `argparse.ArgumentParser.add_subparsers`입니다.

- **`format_help_method`** (`Callable[..., Any] | None`) (기본값: `ArgumentParser.format_help`)

    루트 파서의 도움말 형식 지정 메서드입니다. 기본값은 `argparse.ArgumentParser.format_help`입니다.

- **`formatter_class`** (`Any`) (기본값: `RawDescriptionHelpFormatter`)

    루트 파서의 도움말 텍스트를 사용자 정의하기 위한 클래스입니다. 기본값은 `argparse.RawDescriptionHelpFormatter`입니다.

소스 코드: [`pydantic_settings/sources/providers/cli.py`](https://github.com/pydantic/pydantic-settings/blob/v2.16.4/pydantic_settings/sources/providers/cli.py#L416-L568)

<a id="pydantic_settings.sources.providers.cli.CliSettingsSource.env_var_names"></a>

### `env_var_names` {#pydantic_settings.CliSettingsSource.env_var_names}

`property`

```python
env_var_names: Mapping[str, tuple[str, ...]]
```

CLI 인수에 대해 해석된 환경 변수 이름입니다.

<a id="pydantic_settings.sources.providers.cli.CliSettingsSource.root_parser"></a>

### `root_parser` {#pydantic_settings.CliSettingsSource.root_parser}

`property`

```python
root_parser: T
```

연결된 루트 파서 인스턴스입니다.

<a id="pydantic_settings.sources.base.InitSettingsSource"></a>

## `InitSettingsSource` {#pydantic_settings.InitSettingsSource}

```python
InitSettingsSource(
    settings_cls: type[BaseSettings],
    init_kwargs: dict[str, Any],
    nested_model_default_partial_update: bool | None = None,
    _init_state: InitState | None = None,
)
```

기반 클래스: `PydanticBaseSettingsSource`

설정 클래스 초기화 중에 제공된 값을 로드하는 소스 클래스입니다.

소스 코드: [`pydantic_settings/sources/base.py`](https://github.com/pydantic/pydantic-settings/blob/v2.16.4/pydantic_settings/sources/base.py#L431-L497)

<a id="pydantic_settings.main.CliApp"></a>

## `CliApp` {#pydantic_settings.CliApp}

Pydantic `BaseSettings`, `BaseModel` 또는 `pydantic.dataclasses.dataclass`를 CLI 애플리케이션으로 실행하기 위한 유틸리티 클래스입니다.

<a id="pydantic_settings.main.CliApp.run"></a>

### `run` {#pydantic_settings.CliApp.run}

`staticmethod`

```python
run(
    model_cls: type[T],
    cli_args: list[str] | Namespace | SimpleNamespace | dict[str, Any] | None = None,
    cli_settings_source: CliSettingsSource[Any] | None = None,
    cli_exit_on_error: bool | None = None,
    cli_show_env_vars: bool | None = None,
    cli_cmd_method_name: str = 'cli_cmd',
    **model_init_data: Any,
) -> T
```

Pydantic `BaseSettings`, `BaseModel` 또는 `pydantic.dataclasses.dataclass`를 CLI 애플리케이션으로 실행합니다. 모델을 CLI 애플리케이션으로 실행하려면 모델 클래스에 `cli_cmd` 메서드가 정의되어 있어야 합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `model_cls` | `type[T]` | CLI 애플리케이션으로 실행할 모델 클래스입니다. | *필수* |
| `cli_args` | `list[str] \| Namespace \| SimpleNamespace \| dict[str, Any] \| None` | 파싱할 CLI 인수의 리스트입니다. `cli_settings_source`를 지정한 경우 미리 파싱된 CLI 인수의 네임스페이스 또는 딕셔너리일 수도 있습니다. 기본값은 `sys.argv[1:]`입니다. | `None` |
| `cli_settings_source` | `CliSettingsSource[Any] \| None` | 기본 CLI 설정 소스를 사용자가 정의한 인스턴스로 재정의합니다. 기본값은 `None`입니다. | `None` |
| `cli_exit_on_error` | `bool \| None` | 오류 발생 시 이 함수가 종료할지 결정합니다. 모델이 `BaseSettings`의 서브클래스이면 기본값은 BaseSettings의 `cli_exit_on_error` 값입니다. 그렇지 않으면 기본값은 `True`입니다. | `None` |
| `cli_show_env_vars` | `bool \| None` | CLI 도움말 텍스트에 해석된 환경 변수 이름을 표시합니다. 기본값은 `False`입니다. | `None` |
| `cli_cmd_method_name` | `str` | 실행할 CLI 명령 메서드의 이름입니다. 기본값은 "cli_cmd"입니다. | `'cli_cmd'` |
| `model_init_data` | `Any` | 모델 초기화 데이터입니다. | `{}` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `T` | 실행된 모델 인스턴스입니다. |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `SettingsError` | model_cls가 `BaseModel` 또는 `pydantic.dataclasses.dataclass`의 서브클래스가 아닌 경우입니다. |
| `SettingsError` | model_cls에 `cli_cmd` 진입점이 정의되어 있지 않은 경우입니다. |

소스 코드: [`pydantic_settings/main.py`](https://github.com/pydantic/pydantic-settings/blob/v2.16.4/pydantic_settings/main.py#L869-L975)

<a id="pydantic_settings.main.CliApp.run_subcommand"></a>

### `run_subcommand` {#pydantic_settings.CliApp.run_subcommand}

`staticmethod`

```python
run_subcommand(
    model: PydanticModel,
    cli_exit_on_error: bool | None = None,
    cli_show_env_vars: bool | None = None,
    cli_cmd_method_name: str = 'cli_cmd',
) -> PydanticModel
```

모델의 하위 명령을 실행합니다. 모델의 하위 명령을 실행하려면 중첩된 모델 하위 명령 클래스에 `cli_cmd` 메서드가 정의되어 있어야 합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `model` | `PydanticModel` | 하위 명령을 실행할 모델입니다. | *필수* |
| `cli_exit_on_error` | `bool \| None` | 하위 명령을 찾지 못한 경우 이 함수가 오류와 함께 종료할지 결정합니다. 기본값은 model_config의 `cli_exit_on_error` 값이 설정된 경우 그 값입니다. 그렇지 않으면 기본값은 `True`입니다. | `None` |
| `cli_show_env_vars` | `bool \| None` | CLI 도움말 텍스트에 해석된 환경 변수 이름을 표시합니다. 기본값은 `False`입니다. | `None` |
| `cli_cmd_method_name` | `str` | 실행할 CLI 명령 메서드의 이름입니다. 기본값은 "cli_cmd"입니다. | `'cli_cmd'` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `PydanticModel` | 실행된 하위 명령 모델입니다. |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `SystemExit` | 하위 명령을 찾지 못했고 cli_exit_on_error=`True`(기본값)인 경우입니다. |
| `SettingsError` | 하위 명령을 찾지 못했고 cli_exit_on_error=`False`인 경우입니다. |

소스 코드: [`pydantic_settings/main.py`](https://github.com/pydantic/pydantic-settings/blob/v2.16.4/pydantic_settings/main.py#L977-L1037)

<a id="pydantic_settings.main.CliApp.serialize"></a>

### `serialize` {#pydantic_settings.CliApp.serialize}

`staticmethod`

```python
serialize(
    model: PydanticModel,
    list_style: Literal['json', 'argparse', 'lazy'] = 'json',
    dict_style: Literal['json', 'env'] = 'json',
    positionals_first: bool = False,
) -> list[str]
```

Pydantic 데이터 모델의 CLI 인수를 직렬화합니다.

**매개변수:**

- **`model`** (`PydanticModel`)

    직렬화할 데이터 모델입니다.

- **`list_style`** (`Literal['json', 'argparse', 'lazy']`) (기본값: `'json'`)

    리스트 값을 가진 필드를 명령줄에서 직렬화하는 방식을 제어합니다.

    - 'json'(기본값):
      리스트가 하나의 JSON 배열로 인코딩됩니다.
      예: `--tags '["a","b","c"]'`
    - 'argparse':
      일반적인 `argparse` 관례에 따라 각 리스트 요소가
      반복되는 개별 플래그가 됩니다.
      예: `--tags a --tags b --tags c`
    - 'lazy':
      리스트가 JSON 따옴표나 이스케이프 없이 쉼표로 구분된
      하나의 문자열로 출력됩니다.
      예: `--tags a,b,c`

- **`dict_style`** (`Literal['json', 'env']`) (기본값: `'json'`)

    딕셔너리 값을 가진 필드를 직렬화하는 방식을 제어합니다.

    - 'json'(기본값):
      전체 딕셔너리가 하나의 JSON 객체로 출력됩니다.
      예: `--config '{"host": "localhost", "port": 5432}'`
    - 'env':
      딕셔너리가 환경 변수 스타일의 할당을 사용하는
      여러 CLI 플래그로 펼쳐집니다.
      예: `--config host=localhost --config port=5432`

- **`positionals_first`** (`bool`) (기본값: `False`)

    선택적 인수보다 위치 인수를 먼저 직렬화할지 제어합니다. 기본값은 `False`입니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `list[str]` | 데이터 모델의 직렬화된 CLI 인수입니다. |

소스 코드: [`pydantic_settings/main.py`](https://github.com/pydantic/pydantic-settings/blob/v2.16.4/pydantic_settings/main.py#L1039-L1087)

<a id="pydantic_settings.main.CliApp.format_help"></a>

### `format_help` {#pydantic_settings.CliApp.format_help}

`staticmethod`

```python
format_help(
    model: PydanticModel | type[T],
    cli_settings_source: CliSettingsSource[Any] | None = None,
    strip_ansi_color: bool = False,
) -> str
```

Pydantic 모델의 도움말 메시지를 담은 문자열을 반환합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `model` | `PydanticModel \| type[T]` | 모델 또는 모델 클래스입니다. | *필수* |
| `cli_settings_source` | `CliSettingsSource[Any] \| None` | 기본 CLI 설정 소스를 사용자가 정의한 인스턴스로 재정의합니다. 기본값은 `None`입니다. | `None` |
| `strip_ansi_color` | `bool` | `True`로 설정하면 도움말 메시지에서 ANSI 색상 코드를 제거합니다. | `False` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `str` | 모델의 도움말 메시지 문자열입니다. |

소스 코드: [`pydantic_settings/main.py`](https://github.com/pydantic/pydantic-settings/blob/v2.16.4/pydantic_settings/main.py#L1089-L1114)

<a id="pydantic_settings.main.CliApp.print_help"></a>

### `print_help` {#pydantic_settings.CliApp.print_help}

`staticmethod`

```python
print_help(
    model: PydanticModel | type[T],
    cli_settings_source: CliSettingsSource[Any] | None = None,
    file: TextIO | None = None,
    strip_ansi_color: bool = False,
) -> None
```

Pydantic 모델의 도움말 메시지를 출력합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `model` | `PydanticModel \| type[T]` | 모델 또는 모델 클래스입니다. | *필수* |
| `cli_settings_source` | `CliSettingsSource[Any] \| None` | 기본 CLI 설정 소스를 사용자가 정의한 인스턴스로 재정의합니다. 기본값은 `None`입니다. | `None` |
| `file` | `TextIO \| None` | 도움말 메시지를 쓸 텍스트 스트림입니다. `None`이면 출력이 sys.stdout으로 전송됩니다. | `None` |
| `strip_ansi_color` | `bool` | `True`로 설정하면 도움말 메시지에서 ANSI 색상 코드를 제거합니다. | `False` |

소스 코드: [`pydantic_settings/main.py`](https://github.com/pydantic/pydantic-settings/blob/v2.16.4/pydantic_settings/main.py#L1116-L1140)

<a id="pydantic_settings.sources.base.get_subcommand"></a>

## `get_subcommand` {#pydantic_settings.get_subcommand}

```python
get_subcommand(
    model: PydanticModel,
    is_required: bool = True,
    cli_exit_on_error: bool | None = None,
    _suppress_errors: list[SettingsError | SystemExit] | None = None,
) -> PydanticModel | None
```

모델에서 하위 명령을 가져옵니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `model` | `PydanticModel` | 하위 명령을 가져올 모델입니다. | *필수* |
| `is_required` | `bool` | 모델에 하위 명령이 설정되어 있어야 하는지 결정하며, 찾지 못하면 오류를 발생시킵니다. 기본값은 `True`입니다. | `True` |
| `cli_exit_on_error` | `bool \| None` | 하위 명령을 찾지 못한 경우 이 함수가 오류와 함께 종료할지 결정합니다. 기본값은 model_config의 `cli_exit_on_error` 값이 설정된 경우 그 값입니다. 그렇지 않으면 기본값은 `True`입니다. | `None` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `PydanticModel \| None` | 하위 명령을 찾으면 하위 명령 모델, 그렇지 않으면 `None`입니다. |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `SystemExit` | 하위 명령을 찾지 못했고 is_required=`True`이며 cli_exit_on_error=`True`(기본값)인 경우입니다. |
| `SettingsError` | 하위 명령을 찾지 못했고 is_required=`True`이며 cli_exit_on_error=`False`인 경우입니다. |

소스 코드: [`pydantic_settings/sources/base.py`](https://github.com/pydantic/pydantic-settings/blob/v2.16.4/pydantic_settings/sources/base.py#L53-L107)
