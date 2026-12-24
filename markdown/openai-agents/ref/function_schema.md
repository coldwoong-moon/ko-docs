<!-- 원문: https://openai.github.io/openai-agents-python/ref/function_schema/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Function schema`

<a id="agents.function_schema"></a>

### `FuncSchema` {#agents.function_schema.FuncSchema}

`dataclass`

도구로 LLM에 보내기 위해 python 함수의 스키마를 담습니다.

소스 코드: [`agents/function_schema.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/function_schema.py#L22-L120)

#### `name` {#agents.function_schema.FuncSchema.name}

`instance-attribute`

```python
name: str
```

함수의 이름입니다.

#### `description` {#agents.function_schema.FuncSchema.description}

`instance-attribute`

```python
description: str | None
```

함수의 설명입니다.

#### `params_pydantic_model` {#agents.function_schema.FuncSchema.params_pydantic_model}

`instance-attribute`

```python
params_pydantic_model: type[BaseModel]
```

함수의 매개변수를 나타내는 Pydantic 모델입니다.

#### `params_json_schema` {#agents.function_schema.FuncSchema.params_json_schema}

`instance-attribute`

```python
params_json_schema: dict[str, Any]
```

Pydantic 모델에서 파생된 함수 매개변수의 JSON 스키마입니다.

#### `signature` {#agents.function_schema.FuncSchema.signature}

`instance-attribute`

```python
signature: inspect.Signature
```

함수의 서명입니다.

#### `takes_context` {#agents.function_schema.FuncSchema.takes_context}

`class-attribute` `instance-attribute`

```python
takes_context: bool = False
```

함수가 RunContextWrapper 인수를 받는지 여부입니다(첫 번째 인수여야 함).

#### `strict_json_schema` {#agents.function_schema.FuncSchema.strict_json_schema}

`class-attribute` `instance-attribute`

```python
strict_json_schema: bool = True
```

JSON 스키마가 strict 모드인지 여부입니다. 올바른 JSON 입력이 나올 가능성을 높이므로 True로 설정할 것을 **강력히** 권장합니다.

#### `return_annotation` {#agents.function_schema.FuncSchema.return_annotation}

`class-attribute` `instance-attribute`

```python
return_annotation: Any = inspect.Signature.empty
```

해석된 반환 어노테이션이며, 있는 경우 `Annotated` 메타데이터를 포함합니다.

#### `to_call_args` {#agents.function_schema.FuncSchema.to_call_args}

```python
to_call_args(data: BaseModel) -> tuple[list[Any], dict[str, Any]]
```

Pydantic 모델의 검증된 데이터를 원래 함수를 호출하기에 적합한 (args, kwargs)로 변환합니다.

**예외:**

| 타입 | 설명 |
| --- | --- |
| `ModelBehaviorError` | ``**kwargs`` 페이로드에 함수 자체의 키워드로 바인딩할 수 있는 매개변수와 같은 이름의 키가 있는 경우입니다. 스키마는 이를 허용하지만 이를 표현할 수 있는 Python 호출은 없습니다. |

소스 코드: [`agents/function_schema.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/function_schema.py#L46-L89)

### `FuncDocumentation` {#agents.function_schema.FuncDocumentation}

`dataclass`

docstring에서 추출한 Python 함수의 메타데이터를 담습니다.

소스 코드: [`agents/function_schema.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/function_schema.py#L123-L132)

#### `name` {#agents.function_schema.FuncDocumentation.name}

`instance-attribute`

```python
name: str
```

`__name__`을 통해 얻은 함수의 이름입니다.

#### `description` {#agents.function_schema.FuncDocumentation.description}

`instance-attribute`

```python
description: str | None
```

docstring에서 파생된 함수의 설명입니다.

#### `param_descriptions` {#agents.function_schema.FuncDocumentation.param_descriptions}

`instance-attribute`

```python
param_descriptions: dict[str, str] | None
```

docstring에서 파생된 함수의 매개변수 설명입니다.

### `generate_func_documentation` {#agents.function_schema.generate_func_documentation}

```python
generate_func_documentation(
    func: Callable[..., Any],
    style: DocstringStyle | None = None,
) -> FuncDocumentation
```

도구로 LLM에 보내기 위해 함수 docstring에서 메타데이터를 추출합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `func` | `Callable[..., Any]` | 문서를 추출할 함수입니다. | *필수* |
| `style` | `DocstringStyle \| None` | 파싱에 사용할 docstring의 스타일입니다. 제공하지 않으면 스타일을 자동으로 감지하려고 시도합니다. | `None` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `FuncDocumentation` | 함수의 이름, 설명, 매개변수 설명을 담은 FuncDocumentation 객체입니다. |

소스 코드: [`agents/function_schema.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/function_schema.py#L244-L293)

### `function_schema` {#agents.function_schema.function_schema}

```python
function_schema(
    func: Callable[..., Any],
    docstring_style: DocstringStyle | None = None,
    name_override: str | None = None,
    description_override: str | None = None,
    use_docstring_info: bool = True,
    strict_json_schema: bool = True,
) -> FuncSchema
```

Python 함수가 주어지면 이름, 설명, 매개변수 설명 및 기타 메타데이터를 담은 `FuncSchema`를 추출합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `func` | `Callable[..., Any]` | 스키마를 추출할 함수입니다. | *필수* |
| `docstring_style` | `DocstringStyle \| None` | 파싱에 사용할 docstring의 스타일입니다. 제공하지 않으면 스타일을 자동으로 감지하려고 시도합니다. | `None` |
| `name_override` | `str \| None` | 제공하면 함수의 `__name__` 대신 이 이름을 사용합니다. | `None` |
| `description_override` | `str \| None` | 제공하면 docstring에서 파생된 설명 대신 이 설명을 사용합니다. | `None` |
| `use_docstring_info` | `bool` | True이면 docstring을 사용하여 설명과 매개변수 설명을 생성합니다. | `True` |
| `strict_json_schema` | `bool` | JSON 스키마가 strict 모드인지 여부입니다. True이면 스키마가 OpenAI API가 기대하는 "strict" 표준을 준수하도록 합니다. LLM이 올바른 JSON 입력을 생성할 가능성을 높이므로 True로 설정할 것을 **강력히** 권장합니다. | `True` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `FuncSchema` | 함수의 이름, 설명, 매개변수 설명 및 기타 메타데이터를 담은 `FuncSchema` 객체입니다. |

소스 코드: [`agents/function_schema.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/function_schema.py#L321-L359)

