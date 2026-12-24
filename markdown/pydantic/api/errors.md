<!-- 원문: https://docs.pydantic.dev/2.14/api/errors/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

# 오류

<a id="pydantic.errors"></a>

Pydantic 고유의 오류입니다.

## `PydanticErrorMixin` {#pydantic.errors.PydanticErrorMixin}

```python
PydanticErrorMixin(message: str, *, code: PydanticErrorCodes | None)
```

모든 Pydantic 고유 오류가 공유하는 공통 기능을 위한 믹스인 클래스입니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `message` |  | 오류를 설명하는 메시지입니다. |
| `code` |  | PydanticErrorCodes 열거형의 선택적 오류 코드입니다. |

소스 코드: [`pydantic/errors.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/errors.py#L90-L92)

## `PydanticUserError` {#pydantic.errors.PydanticUserError}

```python
PydanticUserError(message: str, *, code: PydanticErrorCodes | None)
```

기반 클래스: `PydanticErrorMixin`, `RuntimeError`

Pydantic을 잘못 사용하여 발생하는 오류입니다.

소스 코드: [`pydantic/errors.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/errors.py#L90-L92)

## `PydanticUndefinedAnnotation` {#pydantic.errors.PydanticUndefinedAnnotation}

```python
PydanticUndefinedAnnotation(name: str | None, message: str)
```

기반 클래스: `PydanticErrorMixin`, `NameError`

`CoreSchema`를 생성하는 동안 정의되지 않은 어노테이션을 처리할 때 발생하는 `NameError`의 서브클래스입니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `name` |  | 오류의 이름이며, 사용할 수 없으면 `None`입니다. |
| `message` |  | 오류의 설명입니다. |

소스 코드: [`pydantic/errors.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/errors.py#L113-L115)

### `from_name_error` {#pydantic.errors.PydanticUndefinedAnnotation.from_name_error}

`classmethod`

```python
from_name_error(name_error: NameError) -> Self
```

`NameError`를 `PydanticUndefinedAnnotation` 오류로 변환합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `name_error` | `NameError` | 변환할 `NameError`입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `Self` | 변환된 `PydanticUndefinedAnnotation` 오류입니다. |

소스 코드: [`pydantic/errors.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/errors.py#L117-L127)

## `PydanticImportError` {#pydantic.errors.PydanticImportError}

```python
PydanticImportError(message: str)
```

기반 클래스: `PydanticErrorMixin`, `ImportError`

V1과 V2 사이의 모듈 변경으로 임포트가 실패할 때 발생하는 오류입니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `message` |  | 오류의 설명입니다. |

소스 코드: [`pydantic/errors.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/errors.py#L137-L138)

## `PydanticSchemaGenerationError` {#pydantic.errors.PydanticSchemaGenerationError}

```python
PydanticSchemaGenerationError(message: str)
```

기반 클래스: `PydanticUserError`

어떤 타입의 `CoreSchema`를 생성하는 데 실패했을 때 발생하는 오류입니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `message` |  | 오류의 설명입니다. |

소스 코드: [`pydantic/errors.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/errors.py#L148-L149)

## `PydanticInvalidForJsonSchema` {#pydantic.errors.PydanticInvalidForJsonSchema}

```python
PydanticInvalidForJsonSchema(message: str)
```

기반 클래스: `PydanticUserError`

어떤 `CoreSchema`의 JSON 스키마를 생성하는 데 실패했을 때 발생하는 오류입니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `message` |  | 오류의 설명입니다. |

소스 코드: [`pydantic/errors.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/errors.py#L159-L160)

## `PydanticForbiddenQualifier` {#pydantic.errors.PydanticForbiddenQualifier}

```python
PydanticForbiddenQualifier(qualifier: Qualifier, annotation: Any)
```

기반 클래스: `PydanticUserError`

타입 어노테이션에서 금지된 타입 한정자가 발견되면 발생하는 오류입니다.

소스 코드: [`pydantic/errors.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/errors.py#L175-L182)
