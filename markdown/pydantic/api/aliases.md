<!-- 원문: https://docs.pydantic.dev/2.14/api/aliases/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

# 별칭

<a id="pydantic.aliases"></a>

별칭 구성을 지원합니다.

## `AliasPath` {#pydantic.aliases.AliasPath}

`dataclass`

```python
AliasPath(first_arg: str, *args: str | int)
```

!!! abstract "사용법 문서"
    [`AliasPath`와 `AliasChoices`](../concepts/alias.md#aliaspath-and-aliaschoices)

별칭을 편리하게 만들기 위해 `validation_alias`에서 사용하는 데이터 클래스입니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `path` | `list[int \| str]` | 문자열 또는 정수 별칭의 리스트입니다. |

소스 코드: [`pydantic/aliases.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/aliases.py#L27-L28)

### `convert_to_aliases` {#pydantic.aliases.AliasPath.convert_to_aliases}

```python
convert_to_aliases() -> list[str | int]
```

인수를 문자열 또는 정수 별칭의 리스트로 변환합니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `list[str \| int]` | 별칭의 리스트입니다. |

소스 코드: [`pydantic/aliases.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/aliases.py#L30-L36)

### `search_dict_for_path` {#pydantic.aliases.AliasPath.search_dict_for_path}

```python
search_dict_for_path(d: dict) -> Any
```

별칭이 지정한 경로를 딕셔너리에서 검색합니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `Any` | 지정된 경로의 값이며, 경로를 찾지 못하면 `PydanticUndefined`입니다. |

소스 코드: [`pydantic/aliases.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/aliases.py#L38-L53)

## `AliasChoices` {#pydantic.aliases.AliasChoices}

`dataclass`

```python
AliasChoices(first_choice: str | AliasPath, *choices: str | AliasPath)
```

!!! abstract "사용법 문서"
    [`AliasPath`와 `AliasChoices`](../concepts/alias.md#aliaspath-and-aliaschoices)

별칭을 편리하게 만들기 위해 `validation_alias`에서 사용하는 데이터 클래스입니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `choices` | `list[str \| AliasPath]` | 문자열 또는 `AliasPath`를 담은 리스트입니다. |

소스 코드: [`pydantic/aliases.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/aliases.py#L69-L70)

### `convert_to_aliases` {#pydantic.aliases.AliasChoices.convert_to_aliases}

```python
convert_to_aliases() -> list[list[str | int]]
```

인수를 문자열 또는 정수 별칭을 담은 리스트의 리스트로 변환합니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `list[list[str \| int]]` | 별칭의 리스트입니다. |

소스 코드: [`pydantic/aliases.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/aliases.py#L72-L84)

## `AliasGenerator` {#pydantic.aliases.AliasGenerator}

`dataclass`

```python
AliasGenerator(
    alias: Callable[[str], str] | None = None,
    validation_alias: Callable[[str], str | AliasPath | AliasChoices] | None = None,
    serialization_alias: Callable[[str], str] | None = None,
)
```

!!! abstract "사용법 문서"
    [`AliasGenerator` 사용하기](../concepts/alias.md#using-an-aliasgenerator)

다양한 별칭을 편리하게 만들기 위해 `alias_generator`에서 사용하는 데이터 클래스입니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `alias` | `Callable[[str], str] \| None` | 필드 이름을 받아 그 별칭을 반환하는 콜러블입니다. |
| `validation_alias` | `Callable[[str], str \| AliasPath \| AliasChoices] \| None` | 필드 이름을 받아 그 검증 별칭을 반환하는 콜러블입니다. |
| `serialization_alias` | `Callable[[str], str] \| None` | 필드 이름을 받아 그 직렬화 별칭을 반환하는 콜러블입니다. |

소스 코드: [`pydantic/aliases.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/aliases.py)

### `generate_aliases` {#pydantic.aliases.AliasGenerator.generate_aliases}

```python
generate_aliases(
    field_name: str,
) -> tuple[str | None, str | AliasPath | AliasChoices | None, str | None]
```

필드의 `alias`, `validation_alias`, `serialization_alias`를 생성합니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `tuple[str \| None, str \| AliasPath \| AliasChoices \| None, str \| None]` | 별칭, 검증 별칭, 직렬화 별칭의 세 가지 별칭으로 이루어진 튜플입니다. |

소스 코드: [`pydantic/aliases.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/aliases.py#L126-L136)
