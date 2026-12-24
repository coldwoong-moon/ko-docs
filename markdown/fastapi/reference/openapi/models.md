<!-- 원문: https://fastapi.tiangolo.com/reference/openapi/models/ | FastAPI 0.168.4 | 라이선스: MIT | 번역 상태: 완료 -->

# OpenAPI `models`

생성된 OpenAPI를 생성하고 검증하는 데 사용하는 OpenAPI Pydantic 모델입니다.

## `fastapi.openapi.models` {#fastapi.openapi.models}

### `SchemaType` {#fastapi.openapi.models.SchemaType}

`module-attribute`

```python
SchemaType = Literal['array', 'boolean', 'integer', 'null', 'number', 'object', 'string']
```

### `SchemaOrBool` {#fastapi.openapi.models.SchemaOrBool}

`module-attribute`

```python
SchemaOrBool = Schema | bool
```

### `SecurityScheme` {#fastapi.openapi.models.SecurityScheme}

`module-attribute`

```python
SecurityScheme = APIKey | HTTPBase | OAuth2 | OpenIdConnect | HTTPBearer
```

### `BaseModelWithConfig` {#fastapi.openapi.models.BaseModelWithConfig}

기반 클래스: `BaseModel`

[`fastapi/openapi/models.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/openapi/models.py#L55-L56)의 소스 코드

#### `model_config` {#fastapi.openapi.models.BaseModelWithConfig.model_config}

`class-attribute` `instance-attribute`

```python
model_config = {'extra': 'allow'}
```

### `Contact` {#fastapi.openapi.models.Contact}

기반 클래스: `BaseModelWithConfig`

[`fastapi/openapi/models.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/openapi/models.py#L59-L62)의 소스 코드

#### `name` {#fastapi.openapi.models.Contact.name}

`class-attribute` `instance-attribute`

```python
name = None
```

#### `url` {#fastapi.openapi.models.Contact.url}

`class-attribute` `instance-attribute`

```python
url = None
```

#### `email` {#fastapi.openapi.models.Contact.email}

`class-attribute` `instance-attribute`

```python
email = None
```

#### `model_config` {#fastapi.openapi.models.Contact.model_config}

`class-attribute` `instance-attribute`

```python
model_config = {'extra': 'allow'}
```

### `License` {#fastapi.openapi.models.License}

기반 클래스: `BaseModelWithConfig`

[`fastapi/openapi/models.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/openapi/models.py#L65-L68)의 소스 코드

#### `name` {#fastapi.openapi.models.License.name}

`instance-attribute`

```python
name
```

#### `identifier` {#fastapi.openapi.models.License.identifier}

`class-attribute` `instance-attribute`

```python
identifier = None
```

#### `url` {#fastapi.openapi.models.License.url}

`class-attribute` `instance-attribute`

```python
url = None
```

#### `model_config` {#fastapi.openapi.models.License.model_config}

`class-attribute` `instance-attribute`

```python
model_config = {'extra': 'allow'}
```

### `Info` {#fastapi.openapi.models.Info}

기반 클래스: `BaseModelWithConfig`

[`fastapi/openapi/models.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/openapi/models.py#L71-L78)의 소스 코드

#### `title` {#fastapi.openapi.models.Info.title}

`instance-attribute`

```python
title
```

#### `summary` {#fastapi.openapi.models.Info.summary}

`class-attribute` `instance-attribute`

```python
summary = None
```

#### `description` {#fastapi.openapi.models.Info.description}

`class-attribute` `instance-attribute`

```python
description = None
```

#### `termsOfService` {#fastapi.openapi.models.Info.termsOfService}

`class-attribute` `instance-attribute`

```python
termsOfService = None
```

#### `contact` {#fastapi.openapi.models.Info.contact}

`class-attribute` `instance-attribute`

```python
contact = None
```

#### `license` {#fastapi.openapi.models.Info.license}

`class-attribute` `instance-attribute`

```python
license = None
```

#### `version` {#fastapi.openapi.models.Info.version}

`instance-attribute`

```python
version
```

#### `model_config` {#fastapi.openapi.models.Info.model_config}

`class-attribute` `instance-attribute`

```python
model_config = {'extra': 'allow'}
```

### `ServerVariable` {#fastapi.openapi.models.ServerVariable}

기반 클래스: `BaseModelWithConfig`

[`fastapi/openapi/models.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/openapi/models.py#L81-L84)의 소스 코드

#### `enum` {#fastapi.openapi.models.ServerVariable.enum}

`class-attribute` `instance-attribute`

```python
enum = None
```

#### `default` {#fastapi.openapi.models.ServerVariable.default}

`instance-attribute`

```python
default
```

#### `description` {#fastapi.openapi.models.ServerVariable.description}

`class-attribute` `instance-attribute`

```python
description = None
```

#### `model_config` {#fastapi.openapi.models.ServerVariable.model_config}

`class-attribute` `instance-attribute`

```python
model_config = {'extra': 'allow'}
```

### `Server` {#fastapi.openapi.models.Server}

기반 클래스: `BaseModelWithConfig`

[`fastapi/openapi/models.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/openapi/models.py#L87-L90)의 소스 코드

#### `url` {#fastapi.openapi.models.Server.url}

`instance-attribute`

```python
url
```

#### `description` {#fastapi.openapi.models.Server.description}

`class-attribute` `instance-attribute`

```python
description = None
```

#### `variables` {#fastapi.openapi.models.Server.variables}

`class-attribute` `instance-attribute`

```python
variables = None
```

#### `model_config` {#fastapi.openapi.models.Server.model_config}

`class-attribute` `instance-attribute`

```python
model_config = {'extra': 'allow'}
```

### `Reference` {#fastapi.openapi.models.Reference}

기반 클래스: `BaseModel`

[`fastapi/openapi/models.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/openapi/models.py#L93-L94)의 소스 코드

#### `ref` {#fastapi.openapi.models.Reference.ref}

`class-attribute` `instance-attribute`

```python
ref = Field(alias='$ref')
```

### `Discriminator` {#fastapi.openapi.models.Discriminator}

기반 클래스: `BaseModel`

[`fastapi/openapi/models.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/openapi/models.py#L97-L99)의 소스 코드

#### `propertyName` {#fastapi.openapi.models.Discriminator.propertyName}

`instance-attribute`

```python
propertyName
```

#### `mapping` {#fastapi.openapi.models.Discriminator.mapping}

`class-attribute` `instance-attribute`

```python
mapping = None
```

### `XML` {#fastapi.openapi.models.XML}

기반 클래스: `BaseModelWithConfig`

[`fastapi/openapi/models.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/openapi/models.py#L102-L107)의 소스 코드

#### `name` {#fastapi.openapi.models.XML.name}

`class-attribute` `instance-attribute`

```python
name = None
```

#### `namespace` {#fastapi.openapi.models.XML.namespace}

`class-attribute` `instance-attribute`

```python
namespace = None
```

#### `prefix` {#fastapi.openapi.models.XML.prefix}

`class-attribute` `instance-attribute`

```python
prefix = None
```

#### `attribute` {#fastapi.openapi.models.XML.attribute}

`class-attribute` `instance-attribute`

```python
attribute = None
```

#### `wrapped` {#fastapi.openapi.models.XML.wrapped}

`class-attribute` `instance-attribute`

```python
wrapped = None
```

#### `model_config` {#fastapi.openapi.models.XML.model_config}

`class-attribute` `instance-attribute`

```python
model_config = {'extra': 'allow'}
```

### `ExternalDocumentation` {#fastapi.openapi.models.ExternalDocumentation}

기반 클래스: `BaseModelWithConfig`

[`fastapi/openapi/models.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/openapi/models.py#L110-L112)의 소스 코드

#### `description` {#fastapi.openapi.models.ExternalDocumentation.description}

`class-attribute` `instance-attribute`

```python
description = None
```

#### `url` {#fastapi.openapi.models.ExternalDocumentation.url}

`instance-attribute`

```python
url
```

#### `model_config` {#fastapi.openapi.models.ExternalDocumentation.model_config}

`class-attribute` `instance-attribute`

```python
model_config = {'extra': 'allow'}
```

### `Schema` {#fastapi.openapi.models.Schema}

기반 클래스: `BaseModelWithConfig`

[`fastapi/openapi/models.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/openapi/models.py#L121-L202)의 소스 코드

#### `schema_` {#fastapi.openapi.models.Schema.schema_}

`class-attribute` `instance-attribute`

```python
schema_ = Field(default=None, alias='$schema')
```

#### `vocabulary` {#fastapi.openapi.models.Schema.vocabulary}

`class-attribute` `instance-attribute`

```python
vocabulary = Field(default=None, alias='$vocabulary')
```

#### `id` {#fastapi.openapi.models.Schema.id}

`class-attribute` `instance-attribute`

```python
id = Field(default=None, alias='$id')
```

#### `anchor` {#fastapi.openapi.models.Schema.anchor}

`class-attribute` `instance-attribute`

```python
anchor = Field(default=None, alias='$anchor')
```

#### `dynamicAnchor` {#fastapi.openapi.models.Schema.dynamicAnchor}

`class-attribute` `instance-attribute`

```python
dynamicAnchor = Field(default=None, alias='$dynamicAnchor')
```

#### `ref` {#fastapi.openapi.models.Schema.ref}

`class-attribute` `instance-attribute`

```python
ref = Field(default=None, alias='$ref')
```

#### `dynamicRef` {#fastapi.openapi.models.Schema.dynamicRef}

`class-attribute` `instance-attribute`

```python
dynamicRef = Field(default=None, alias='$dynamicRef')
```

#### `defs` {#fastapi.openapi.models.Schema.defs}

`class-attribute` `instance-attribute`

```python
defs = Field(default=None, alias='$defs')
```

#### `comment` {#fastapi.openapi.models.Schema.comment}

`class-attribute` `instance-attribute`

```python
comment = Field(default=None, alias='$comment')
```

#### `allOf` {#fastapi.openapi.models.Schema.allOf}

`class-attribute` `instance-attribute`

```python
allOf = None
```

#### `anyOf` {#fastapi.openapi.models.Schema.anyOf}

`class-attribute` `instance-attribute`

```python
anyOf = None
```

#### `oneOf` {#fastapi.openapi.models.Schema.oneOf}

`class-attribute` `instance-attribute`

```python
oneOf = None
```

#### `not_` {#fastapi.openapi.models.Schema.not_}

`class-attribute` `instance-attribute`

```python
not_ = Field(default=None, alias='not')
```

#### `if_` {#fastapi.openapi.models.Schema.if_}

`class-attribute` `instance-attribute`

```python
if_ = Field(default=None, alias='if')
```

#### `then` {#fastapi.openapi.models.Schema.then}

`class-attribute` `instance-attribute`

```python
then = None
```

#### `else_` {#fastapi.openapi.models.Schema.else_}

`class-attribute` `instance-attribute`

```python
else_ = Field(default=None, alias='else')
```

#### `dependentSchemas` {#fastapi.openapi.models.Schema.dependentSchemas}

`class-attribute` `instance-attribute`

```python
dependentSchemas = None
```

#### `prefixItems` {#fastapi.openapi.models.Schema.prefixItems}

`class-attribute` `instance-attribute`

```python
prefixItems = None
```

#### `items` {#fastapi.openapi.models.Schema.items}

`class-attribute` `instance-attribute`

```python
items = None
```

#### `contains` {#fastapi.openapi.models.Schema.contains}

`class-attribute` `instance-attribute`

```python
contains = None
```

#### `properties` {#fastapi.openapi.models.Schema.properties}

`class-attribute` `instance-attribute`

```python
properties = None
```

#### `patternProperties` {#fastapi.openapi.models.Schema.patternProperties}

`class-attribute` `instance-attribute`

```python
patternProperties = None
```

#### `additionalProperties` {#fastapi.openapi.models.Schema.additionalProperties}

`class-attribute` `instance-attribute`

```python
additionalProperties = None
```

#### `propertyNames` {#fastapi.openapi.models.Schema.propertyNames}

`class-attribute` `instance-attribute`

```python
propertyNames = None
```

#### `unevaluatedItems` {#fastapi.openapi.models.Schema.unevaluatedItems}

`class-attribute` `instance-attribute`

```python
unevaluatedItems = None
```

#### `unevaluatedProperties` {#fastapi.openapi.models.Schema.unevaluatedProperties}

`class-attribute` `instance-attribute`

```python
unevaluatedProperties = None
```

#### `type` {#fastapi.openapi.models.Schema.type}

`class-attribute` `instance-attribute`

```python
type = None
```

#### `enum` {#fastapi.openapi.models.Schema.enum}

`class-attribute` `instance-attribute`

```python
enum = None
```

#### `const` {#fastapi.openapi.models.Schema.const}

`class-attribute` `instance-attribute`

```python
const = None
```

#### `multipleOf` {#fastapi.openapi.models.Schema.multipleOf}

`class-attribute` `instance-attribute`

```python
multipleOf = Field(default=None, gt=0)
```

#### `maximum` {#fastapi.openapi.models.Schema.maximum}

`class-attribute` `instance-attribute`

```python
maximum = None
```

#### `exclusiveMaximum` {#fastapi.openapi.models.Schema.exclusiveMaximum}

`class-attribute` `instance-attribute`

```python
exclusiveMaximum = None
```

#### `minimum` {#fastapi.openapi.models.Schema.minimum}

`class-attribute` `instance-attribute`

```python
minimum = None
```

#### `exclusiveMinimum` {#fastapi.openapi.models.Schema.exclusiveMinimum}

`class-attribute` `instance-attribute`

```python
exclusiveMinimum = None
```

#### `maxLength` {#fastapi.openapi.models.Schema.maxLength}

`class-attribute` `instance-attribute`

```python
maxLength = Field(default=None, ge=0)
```

#### `minLength` {#fastapi.openapi.models.Schema.minLength}

`class-attribute` `instance-attribute`

```python
minLength = Field(default=None, ge=0)
```

#### `pattern` {#fastapi.openapi.models.Schema.pattern}

`class-attribute` `instance-attribute`

```python
pattern = None
```

#### `maxItems` {#fastapi.openapi.models.Schema.maxItems}

`class-attribute` `instance-attribute`

```python
maxItems = Field(default=None, ge=0)
```

#### `minItems` {#fastapi.openapi.models.Schema.minItems}

`class-attribute` `instance-attribute`

```python
minItems = Field(default=None, ge=0)
```

#### `uniqueItems` {#fastapi.openapi.models.Schema.uniqueItems}

`class-attribute` `instance-attribute`

```python
uniqueItems = None
```

#### `maxContains` {#fastapi.openapi.models.Schema.maxContains}

`class-attribute` `instance-attribute`

```python
maxContains = Field(default=None, ge=0)
```

#### `minContains` {#fastapi.openapi.models.Schema.minContains}

`class-attribute` `instance-attribute`

```python
minContains = Field(default=None, ge=0)
```

#### `maxProperties` {#fastapi.openapi.models.Schema.maxProperties}

`class-attribute` `instance-attribute`

```python
maxProperties = Field(default=None, ge=0)
```

#### `minProperties` {#fastapi.openapi.models.Schema.minProperties}

`class-attribute` `instance-attribute`

```python
minProperties = Field(default=None, ge=0)
```

#### `required` {#fastapi.openapi.models.Schema.required}

`class-attribute` `instance-attribute`

```python
required = None
```

#### `dependentRequired` {#fastapi.openapi.models.Schema.dependentRequired}

`class-attribute` `instance-attribute`

```python
dependentRequired = None
```

#### `format` {#fastapi.openapi.models.Schema.format}

`class-attribute` `instance-attribute`

```python
format = None
```

#### `contentEncoding` {#fastapi.openapi.models.Schema.contentEncoding}

`class-attribute` `instance-attribute`

```python
contentEncoding = None
```

#### `contentMediaType` {#fastapi.openapi.models.Schema.contentMediaType}

`class-attribute` `instance-attribute`

```python
contentMediaType = None
```

#### `contentSchema` {#fastapi.openapi.models.Schema.contentSchema}

`class-attribute` `instance-attribute`

```python
contentSchema = None
```

#### `title` {#fastapi.openapi.models.Schema.title}

`class-attribute` `instance-attribute`

```python
title = None
```

#### `description` {#fastapi.openapi.models.Schema.description}

`class-attribute` `instance-attribute`

```python
description = None
```

#### `default` {#fastapi.openapi.models.Schema.default}

`class-attribute` `instance-attribute`

```python
default = None
```

#### `deprecated` {#fastapi.openapi.models.Schema.deprecated}

`class-attribute` `instance-attribute`

```python
deprecated = None
```

#### `readOnly` {#fastapi.openapi.models.Schema.readOnly}

`class-attribute` `instance-attribute`

```python
readOnly = None
```

#### `writeOnly` {#fastapi.openapi.models.Schema.writeOnly}

`class-attribute` `instance-attribute`

```python
writeOnly = None
```

#### `examples` {#fastapi.openapi.models.Schema.examples}

`class-attribute` `instance-attribute`

```python
examples = None
```

#### `discriminator` {#fastapi.openapi.models.Schema.discriminator}

`class-attribute` `instance-attribute`

```python
discriminator = None
```

#### `xml` {#fastapi.openapi.models.Schema.xml}

`class-attribute` `instance-attribute`

```python
xml = None
```

#### `externalDocs` {#fastapi.openapi.models.Schema.externalDocs}

`class-attribute` `instance-attribute`

```python
externalDocs = None
```

#### `example` {#fastapi.openapi.models.Schema.example}

`class-attribute` `instance-attribute`

```python
example = None
```

!!! danger "이제 JSON Schema 2020-12를 사용하는 OpenAPI 3.1.0에서 사용 중단되었지만 여전히 지원됩니다. 대신 examples를 사용하세요."

#### `model_config` {#fastapi.openapi.models.Schema.model_config}

`class-attribute` `instance-attribute`

```python
model_config = {'extra': 'allow'}
```

### `Example` {#fastapi.openapi.models.Example}

기반 클래스: `TypedDict`

[`fastapi/openapi/models.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/openapi/models.py#L210-L216)의 소스 코드

#### `summary` {#fastapi.openapi.models.Example.summary}

`instance-attribute`

```python
summary
```

#### `description` {#fastapi.openapi.models.Example.description}

`instance-attribute`

```python
description
```

#### `value` {#fastapi.openapi.models.Example.value}

`instance-attribute`

```python
value
```

#### `externalValue` {#fastapi.openapi.models.Example.externalValue}

`instance-attribute`

```python
externalValue
```

### `ParameterInType` {#fastapi.openapi.models.ParameterInType}

기반 클래스: `Enum`

[`fastapi/openapi/models.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/openapi/models.py#L219-L223)의 소스 코드

#### `query` {#fastapi.openapi.models.ParameterInType.query}

`class-attribute` `instance-attribute`

```python
query = 'query'
```

#### `header` {#fastapi.openapi.models.ParameterInType.header}

`class-attribute` `instance-attribute`

```python
header = 'header'
```

#### `path` {#fastapi.openapi.models.ParameterInType.path}

`class-attribute` `instance-attribute`

```python
path = 'path'
```

#### `cookie` {#fastapi.openapi.models.ParameterInType.cookie}

`class-attribute` `instance-attribute`

```python
cookie = 'cookie'
```

### `Encoding` {#fastapi.openapi.models.Encoding}

기반 클래스: `BaseModelWithConfig`

[`fastapi/openapi/models.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/openapi/models.py#L226-L231)의 소스 코드

#### `contentType` {#fastapi.openapi.models.Encoding.contentType}

`class-attribute` `instance-attribute`

```python
contentType = None
```

#### `headers` {#fastapi.openapi.models.Encoding.headers}

`class-attribute` `instance-attribute`

```python
headers = None
```

#### `style` {#fastapi.openapi.models.Encoding.style}

`class-attribute` `instance-attribute`

```python
style = None
```

#### `explode` {#fastapi.openapi.models.Encoding.explode}

`class-attribute` `instance-attribute`

```python
explode = None
```

#### `allowReserved` {#fastapi.openapi.models.Encoding.allowReserved}

`class-attribute` `instance-attribute`

```python
allowReserved = None
```

#### `model_config` {#fastapi.openapi.models.Encoding.model_config}

`class-attribute` `instance-attribute`

```python
model_config = {'extra': 'allow'}
```

### `MediaType` {#fastapi.openapi.models.MediaType}

기반 클래스: `BaseModelWithConfig`

[`fastapi/openapi/models.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/openapi/models.py#L234-L238)의 소스 코드

#### `schema_` {#fastapi.openapi.models.MediaType.schema_}

`class-attribute` `instance-attribute`

```python
schema_ = Field(default=None, alias='schema')
```

#### `example` {#fastapi.openapi.models.MediaType.example}

`class-attribute` `instance-attribute`

```python
example = None
```

#### `examples` {#fastapi.openapi.models.MediaType.examples}

`class-attribute` `instance-attribute`

```python
examples = None
```

#### `encoding` {#fastapi.openapi.models.MediaType.encoding}

`class-attribute` `instance-attribute`

```python
encoding = None
```

#### `model_config` {#fastapi.openapi.models.MediaType.model_config}

`class-attribute` `instance-attribute`

```python
model_config = {'extra': 'allow'}
```

### `ParameterBase` {#fastapi.openapi.models.ParameterBase}

기반 클래스: `BaseModelWithConfig`

[`fastapi/openapi/models.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/openapi/models.py#L241-L253)의 소스 코드

#### `description` {#fastapi.openapi.models.ParameterBase.description}

`class-attribute` `instance-attribute`

```python
description = None
```

#### `required` {#fastapi.openapi.models.ParameterBase.required}

`class-attribute` `instance-attribute`

```python
required = None
```

#### `deprecated` {#fastapi.openapi.models.ParameterBase.deprecated}

`class-attribute` `instance-attribute`

```python
deprecated = None
```

#### `style` {#fastapi.openapi.models.ParameterBase.style}

`class-attribute` `instance-attribute`

```python
style = None
```

#### `explode` {#fastapi.openapi.models.ParameterBase.explode}

`class-attribute` `instance-attribute`

```python
explode = None
```

#### `allowReserved` {#fastapi.openapi.models.ParameterBase.allowReserved}

`class-attribute` `instance-attribute`

```python
allowReserved = None
```

#### `schema_` {#fastapi.openapi.models.ParameterBase.schema_}

`class-attribute` `instance-attribute`

```python
schema_ = Field(default=None, alias='schema')
```

#### `example` {#fastapi.openapi.models.ParameterBase.example}

`class-attribute` `instance-attribute`

```python
example = None
```

#### `examples` {#fastapi.openapi.models.ParameterBase.examples}

`class-attribute` `instance-attribute`

```python
examples = None
```

#### `content` {#fastapi.openapi.models.ParameterBase.content}

`class-attribute` `instance-attribute`

```python
content = None
```

#### `model_config` {#fastapi.openapi.models.ParameterBase.model_config}

`class-attribute` `instance-attribute`

```python
model_config = {'extra': 'allow'}
```

### `Parameter` {#fastapi.openapi.models.Parameter}

기반 클래스: `ParameterBase`

[`fastapi/openapi/models.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/openapi/models.py#L256-L258)의 소스 코드

#### `name` {#fastapi.openapi.models.Parameter.name}

`instance-attribute`

```python
name
```

#### `in_` {#fastapi.openapi.models.Parameter.in_}

`class-attribute` `instance-attribute`

```python
in_ = Field(alias='in')
```

#### `model_config` {#fastapi.openapi.models.Parameter.model_config}

`class-attribute` `instance-attribute`

```python
model_config = {'extra': 'allow'}
```

#### `description` {#fastapi.openapi.models.Parameter.description}

`class-attribute` `instance-attribute`

```python
description = None
```

#### `required` {#fastapi.openapi.models.Parameter.required}

`class-attribute` `instance-attribute`

```python
required = None
```

#### `deprecated` {#fastapi.openapi.models.Parameter.deprecated}

`class-attribute` `instance-attribute`

```python
deprecated = None
```

#### `style` {#fastapi.openapi.models.Parameter.style}

`class-attribute` `instance-attribute`

```python
style = None
```

#### `explode` {#fastapi.openapi.models.Parameter.explode}

`class-attribute` `instance-attribute`

```python
explode = None
```

#### `allowReserved` {#fastapi.openapi.models.Parameter.allowReserved}

`class-attribute` `instance-attribute`

```python
allowReserved = None
```

#### `schema_` {#fastapi.openapi.models.Parameter.schema_}

`class-attribute` `instance-attribute`

```python
schema_ = Field(default=None, alias='schema')
```

#### `example` {#fastapi.openapi.models.Parameter.example}

`class-attribute` `instance-attribute`

```python
example = None
```

#### `examples` {#fastapi.openapi.models.Parameter.examples}

`class-attribute` `instance-attribute`

```python
examples = None
```

#### `content` {#fastapi.openapi.models.Parameter.content}

`class-attribute` `instance-attribute`

```python
content = None
```

### `Header` {#fastapi.openapi.models.Header}

기반 클래스: `ParameterBase`

[`fastapi/openapi/models.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/openapi/models.py#L261-L262)의 소스 코드

#### `model_config` {#fastapi.openapi.models.Header.model_config}

`class-attribute` `instance-attribute`

```python
model_config = {'extra': 'allow'}
```

#### `description` {#fastapi.openapi.models.Header.description}

`class-attribute` `instance-attribute`

```python
description = None
```

#### `required` {#fastapi.openapi.models.Header.required}

`class-attribute` `instance-attribute`

```python
required = None
```

#### `deprecated` {#fastapi.openapi.models.Header.deprecated}

`class-attribute` `instance-attribute`

```python
deprecated = None
```

#### `style` {#fastapi.openapi.models.Header.style}

`class-attribute` `instance-attribute`

```python
style = None
```

#### `explode` {#fastapi.openapi.models.Header.explode}

`class-attribute` `instance-attribute`

```python
explode = None
```

#### `allowReserved` {#fastapi.openapi.models.Header.allowReserved}

`class-attribute` `instance-attribute`

```python
allowReserved = None
```

#### `schema_` {#fastapi.openapi.models.Header.schema_}

`class-attribute` `instance-attribute`

```python
schema_ = Field(default=None, alias='schema')
```

#### `example` {#fastapi.openapi.models.Header.example}

`class-attribute` `instance-attribute`

```python
example = None
```

#### `examples` {#fastapi.openapi.models.Header.examples}

`class-attribute` `instance-attribute`

```python
examples = None
```

#### `content` {#fastapi.openapi.models.Header.content}

`class-attribute` `instance-attribute`

```python
content = None
```

### `RequestBody` {#fastapi.openapi.models.RequestBody}

기반 클래스: `BaseModelWithConfig`

[`fastapi/openapi/models.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/openapi/models.py#L265-L268)의 소스 코드

#### `description` {#fastapi.openapi.models.RequestBody.description}

`class-attribute` `instance-attribute`

```python
description = None
```

#### `content` {#fastapi.openapi.models.RequestBody.content}

`instance-attribute`

```python
content
```

#### `required` {#fastapi.openapi.models.RequestBody.required}

`class-attribute` `instance-attribute`

```python
required = None
```

#### `model_config` {#fastapi.openapi.models.RequestBody.model_config}

`class-attribute` `instance-attribute`

```python
model_config = {'extra': 'allow'}
```

### `Link` {#fastapi.openapi.models.Link}

기반 클래스: `BaseModelWithConfig`

[`fastapi/openapi/models.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/openapi/models.py#L271-L277)의 소스 코드

#### `operationRef` {#fastapi.openapi.models.Link.operationRef}

`class-attribute` `instance-attribute`

```python
operationRef = None
```

#### `operationId` {#fastapi.openapi.models.Link.operationId}

`class-attribute` `instance-attribute`

```python
operationId = None
```

#### `parameters` {#fastapi.openapi.models.Link.parameters}

`class-attribute` `instance-attribute`

```python
parameters = None
```

#### `requestBody` {#fastapi.openapi.models.Link.requestBody}

`class-attribute` `instance-attribute`

```python
requestBody = None
```

#### `description` {#fastapi.openapi.models.Link.description}

`class-attribute` `instance-attribute`

```python
description = None
```

#### `server` {#fastapi.openapi.models.Link.server}

`class-attribute` `instance-attribute`

```python
server = None
```

#### `model_config` {#fastapi.openapi.models.Link.model_config}

`class-attribute` `instance-attribute`

```python
model_config = {'extra': 'allow'}
```

### `Response` {#fastapi.openapi.models.Response}

기반 클래스: `BaseModelWithConfig`

[`fastapi/openapi/models.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/openapi/models.py#L280-L284)의 소스 코드

#### `description` {#fastapi.openapi.models.Response.description}

`instance-attribute`

```python
description
```

#### `headers` {#fastapi.openapi.models.Response.headers}

`class-attribute` `instance-attribute`

```python
headers = None
```

#### `content` {#fastapi.openapi.models.Response.content}

`class-attribute` `instance-attribute`

```python
content = None
```

#### `links` {#fastapi.openapi.models.Response.links}

`class-attribute` `instance-attribute`

```python
links = None
```

#### `model_config` {#fastapi.openapi.models.Response.model_config}

`class-attribute` `instance-attribute`

```python
model_config = {'extra': 'allow'}
```

### `Operation` {#fastapi.openapi.models.Operation}

기반 클래스: `BaseModelWithConfig`

[`fastapi/openapi/models.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/openapi/models.py#L287-L300)의 소스 코드

#### `tags` {#fastapi.openapi.models.Operation.tags}

`class-attribute` `instance-attribute`

```python
tags = None
```

#### `summary` {#fastapi.openapi.models.Operation.summary}

`class-attribute` `instance-attribute`

```python
summary = None
```

#### `description` {#fastapi.openapi.models.Operation.description}

`class-attribute` `instance-attribute`

```python
description = None
```

#### `externalDocs` {#fastapi.openapi.models.Operation.externalDocs}

`class-attribute` `instance-attribute`

```python
externalDocs = None
```

#### `operationId` {#fastapi.openapi.models.Operation.operationId}

`class-attribute` `instance-attribute`

```python
operationId = None
```

#### `parameters` {#fastapi.openapi.models.Operation.parameters}

`class-attribute` `instance-attribute`

```python
parameters = None
```

#### `requestBody` {#fastapi.openapi.models.Operation.requestBody}

`class-attribute` `instance-attribute`

```python
requestBody = None
```

#### `responses` {#fastapi.openapi.models.Operation.responses}

`class-attribute` `instance-attribute`

```python
responses = None
```

#### `callbacks` {#fastapi.openapi.models.Operation.callbacks}

`class-attribute` `instance-attribute`

```python
callbacks = None
```

#### `deprecated` {#fastapi.openapi.models.Operation.deprecated}

`class-attribute` `instance-attribute`

```python
deprecated = None
```

#### `security` {#fastapi.openapi.models.Operation.security}

`class-attribute` `instance-attribute`

```python
security = None
```

#### `servers` {#fastapi.openapi.models.Operation.servers}

`class-attribute` `instance-attribute`

```python
servers = None
```

#### `model_config` {#fastapi.openapi.models.Operation.model_config}

`class-attribute` `instance-attribute`

```python
model_config = {'extra': 'allow'}
```

### `PathItem` {#fastapi.openapi.models.PathItem}

기반 클래스: `BaseModelWithConfig`

[`fastapi/openapi/models.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/openapi/models.py#L303-L316)의 소스 코드

#### `ref` {#fastapi.openapi.models.PathItem.ref}

`class-attribute` `instance-attribute`

```python
ref = Field(default=None, alias='$ref')
```

#### `summary` {#fastapi.openapi.models.PathItem.summary}

`class-attribute` `instance-attribute`

```python
summary = None
```

#### `description` {#fastapi.openapi.models.PathItem.description}

`class-attribute` `instance-attribute`

```python
description = None
```

#### `get` {#fastapi.openapi.models.PathItem.get}

`class-attribute` `instance-attribute`

```python
get = None
```

#### `put` {#fastapi.openapi.models.PathItem.put}

`class-attribute` `instance-attribute`

```python
put = None
```

#### `post` {#fastapi.openapi.models.PathItem.post}

`class-attribute` `instance-attribute`

```python
post = None
```

#### `delete` {#fastapi.openapi.models.PathItem.delete}

`class-attribute` `instance-attribute`

```python
delete = None
```

#### `options` {#fastapi.openapi.models.PathItem.options}

`class-attribute` `instance-attribute`

```python
options = None
```

#### `head` {#fastapi.openapi.models.PathItem.head}

`class-attribute` `instance-attribute`

```python
head = None
```

#### `patch` {#fastapi.openapi.models.PathItem.patch}

`class-attribute` `instance-attribute`

```python
patch = None
```

#### `trace` {#fastapi.openapi.models.PathItem.trace}

`class-attribute` `instance-attribute`

```python
trace = None
```

#### `servers` {#fastapi.openapi.models.PathItem.servers}

`class-attribute` `instance-attribute`

```python
servers = None
```

#### `parameters` {#fastapi.openapi.models.PathItem.parameters}

`class-attribute` `instance-attribute`

```python
parameters = None
```

#### `model_config` {#fastapi.openapi.models.PathItem.model_config}

`class-attribute` `instance-attribute`

```python
model_config = {'extra': 'allow'}
```

### `SecuritySchemeType` {#fastapi.openapi.models.SecuritySchemeType}

기반 클래스: `Enum`

[`fastapi/openapi/models.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/openapi/models.py#L319-L323)의 소스 코드

#### `apiKey` {#fastapi.openapi.models.SecuritySchemeType.apiKey}

`class-attribute` `instance-attribute`

```python
apiKey = 'apiKey'
```

#### `http` {#fastapi.openapi.models.SecuritySchemeType.http}

`class-attribute` `instance-attribute`

```python
http = 'http'
```

#### `oauth2` {#fastapi.openapi.models.SecuritySchemeType.oauth2}

`class-attribute` `instance-attribute`

```python
oauth2 = 'oauth2'
```

#### `openIdConnect` {#fastapi.openapi.models.SecuritySchemeType.openIdConnect}

`class-attribute` `instance-attribute`

```python
openIdConnect = 'openIdConnect'
```

### `SecurityBase` {#fastapi.openapi.models.SecurityBase}

기반 클래스: `BaseModelWithConfig`

[`fastapi/openapi/models.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/openapi/models.py#L326-L328)의 소스 코드

#### `type_` {#fastapi.openapi.models.SecurityBase.type_}

`class-attribute` `instance-attribute`

```python
type_ = Field(alias='type')
```

#### `description` {#fastapi.openapi.models.SecurityBase.description}

`class-attribute` `instance-attribute`

```python
description = None
```

#### `model_config` {#fastapi.openapi.models.SecurityBase.model_config}

`class-attribute` `instance-attribute`

```python
model_config = {'extra': 'allow'}
```

### `APIKeyIn` {#fastapi.openapi.models.APIKeyIn}

기반 클래스: `Enum`

[`fastapi/openapi/models.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/openapi/models.py#L331-L334)의 소스 코드

#### `query` {#fastapi.openapi.models.APIKeyIn.query}

`class-attribute` `instance-attribute`

```python
query = 'query'
```

#### `header` {#fastapi.openapi.models.APIKeyIn.header}

`class-attribute` `instance-attribute`

```python
header = 'header'
```

#### `cookie` {#fastapi.openapi.models.APIKeyIn.cookie}

`class-attribute` `instance-attribute`

```python
cookie = 'cookie'
```

### `APIKey` {#fastapi.openapi.models.APIKey}

기반 클래스: `SecurityBase`

[`fastapi/openapi/models.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/openapi/models.py#L337-L340)의 소스 코드

#### `type_` {#fastapi.openapi.models.APIKey.type_}

`class-attribute` `instance-attribute`

```python
type_ = Field(default=SecuritySchemeType.apiKey, alias='type')
```

#### `in_` {#fastapi.openapi.models.APIKey.in_}

`class-attribute` `instance-attribute`

```python
in_ = Field(alias='in')
```

#### `name` {#fastapi.openapi.models.APIKey.name}

`instance-attribute`

```python
name
```

#### `model_config` {#fastapi.openapi.models.APIKey.model_config}

`class-attribute` `instance-attribute`

```python
model_config = {'extra': 'allow'}
```

#### `description` {#fastapi.openapi.models.APIKey.description}

`class-attribute` `instance-attribute`

```python
description = None
```

### `HTTPBase` {#fastapi.openapi.models.HTTPBase}

기반 클래스: `SecurityBase`

[`fastapi/openapi/models.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/openapi/models.py#L343-L345)의 소스 코드

#### `type_` {#fastapi.openapi.models.HTTPBase.type_}

`class-attribute` `instance-attribute`

```python
type_ = Field(default=SecuritySchemeType.http, alias='type')
```

#### `scheme` {#fastapi.openapi.models.HTTPBase.scheme}

`instance-attribute`

```python
scheme
```

#### `model_config` {#fastapi.openapi.models.HTTPBase.model_config}

`class-attribute` `instance-attribute`

```python
model_config = {'extra': 'allow'}
```

#### `description` {#fastapi.openapi.models.HTTPBase.description}

`class-attribute` `instance-attribute`

```python
description = None
```

### `HTTPBearer` {#fastapi.openapi.models.HTTPBearer}

기반 클래스: `HTTPBase`

[`fastapi/openapi/models.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/openapi/models.py#L348-L350)의 소스 코드

#### `scheme` {#fastapi.openapi.models.HTTPBearer.scheme}

`class-attribute` `instance-attribute`

```python
scheme = 'bearer'
```

#### `bearerFormat` {#fastapi.openapi.models.HTTPBearer.bearerFormat}

`class-attribute` `instance-attribute`

```python
bearerFormat = None
```

#### `model_config` {#fastapi.openapi.models.HTTPBearer.model_config}

`class-attribute` `instance-attribute`

```python
model_config = {'extra': 'allow'}
```

#### `type_` {#fastapi.openapi.models.HTTPBearer.type_}

`class-attribute` `instance-attribute`

```python
type_ = Field(default=SecuritySchemeType.http, alias='type')
```

#### `description` {#fastapi.openapi.models.HTTPBearer.description}

`class-attribute` `instance-attribute`

```python
description = None
```

### `OAuthFlow` {#fastapi.openapi.models.OAuthFlow}

기반 클래스: `BaseModelWithConfig`

[`fastapi/openapi/models.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/openapi/models.py#L353-L355)의 소스 코드

#### `refreshUrl` {#fastapi.openapi.models.OAuthFlow.refreshUrl}

`class-attribute` `instance-attribute`

```python
refreshUrl = None
```

#### `scopes` {#fastapi.openapi.models.OAuthFlow.scopes}

`class-attribute` `instance-attribute`

```python
scopes = {}
```

#### `model_config` {#fastapi.openapi.models.OAuthFlow.model_config}

`class-attribute` `instance-attribute`

```python
model_config = {'extra': 'allow'}
```

### `OAuthFlowImplicit` {#fastapi.openapi.models.OAuthFlowImplicit}

기반 클래스: `OAuthFlow`

[`fastapi/openapi/models.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/openapi/models.py#L358-L359)의 소스 코드

#### `authorizationUrl` {#fastapi.openapi.models.OAuthFlowImplicit.authorizationUrl}

`instance-attribute`

```python
authorizationUrl
```

#### `model_config` {#fastapi.openapi.models.OAuthFlowImplicit.model_config}

`class-attribute` `instance-attribute`

```python
model_config = {'extra': 'allow'}
```

#### `refreshUrl` {#fastapi.openapi.models.OAuthFlowImplicit.refreshUrl}

`class-attribute` `instance-attribute`

```python
refreshUrl = None
```

#### `scopes` {#fastapi.openapi.models.OAuthFlowImplicit.scopes}

`class-attribute` `instance-attribute`

```python
scopes = {}
```

### `OAuthFlowPassword` {#fastapi.openapi.models.OAuthFlowPassword}

기반 클래스: `OAuthFlow`

[`fastapi/openapi/models.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/openapi/models.py#L362-L363)의 소스 코드

#### `tokenUrl` {#fastapi.openapi.models.OAuthFlowPassword.tokenUrl}

`instance-attribute`

```python
tokenUrl
```

#### `model_config` {#fastapi.openapi.models.OAuthFlowPassword.model_config}

`class-attribute` `instance-attribute`

```python
model_config = {'extra': 'allow'}
```

#### `refreshUrl` {#fastapi.openapi.models.OAuthFlowPassword.refreshUrl}

`class-attribute` `instance-attribute`

```python
refreshUrl = None
```

#### `scopes` {#fastapi.openapi.models.OAuthFlowPassword.scopes}

`class-attribute` `instance-attribute`

```python
scopes = {}
```

### `OAuthFlowClientCredentials` {#fastapi.openapi.models.OAuthFlowClientCredentials}

기반 클래스: `OAuthFlow`

[`fastapi/openapi/models.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/openapi/models.py#L366-L367)의 소스 코드

#### `tokenUrl` {#fastapi.openapi.models.OAuthFlowClientCredentials.tokenUrl}

`instance-attribute`

```python
tokenUrl
```

#### `model_config` {#fastapi.openapi.models.OAuthFlowClientCredentials.model_config}

`class-attribute` `instance-attribute`

```python
model_config = {'extra': 'allow'}
```

#### `refreshUrl` {#fastapi.openapi.models.OAuthFlowClientCredentials.refreshUrl}

`class-attribute` `instance-attribute`

```python
refreshUrl = None
```

#### `scopes` {#fastapi.openapi.models.OAuthFlowClientCredentials.scopes}

`class-attribute` `instance-attribute`

```python
scopes = {}
```

### `OAuthFlowAuthorizationCode` {#fastapi.openapi.models.OAuthFlowAuthorizationCode}

기반 클래스: `OAuthFlow`

[`fastapi/openapi/models.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/openapi/models.py#L370-L372)의 소스 코드

#### `authorizationUrl` {#fastapi.openapi.models.OAuthFlowAuthorizationCode.authorizationUrl}

`instance-attribute`

```python
authorizationUrl
```

#### `tokenUrl` {#fastapi.openapi.models.OAuthFlowAuthorizationCode.tokenUrl}

`instance-attribute`

```python
tokenUrl
```

#### `model_config` {#fastapi.openapi.models.OAuthFlowAuthorizationCode.model_config}

`class-attribute` `instance-attribute`

```python
model_config = {'extra': 'allow'}
```

#### `refreshUrl` {#fastapi.openapi.models.OAuthFlowAuthorizationCode.refreshUrl}

`class-attribute` `instance-attribute`

```python
refreshUrl = None
```

#### `scopes` {#fastapi.openapi.models.OAuthFlowAuthorizationCode.scopes}

`class-attribute` `instance-attribute`

```python
scopes = {}
```

### `OAuthFlows` {#fastapi.openapi.models.OAuthFlows}

기반 클래스: `BaseModelWithConfig`

[`fastapi/openapi/models.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/openapi/models.py#L375-L379)의 소스 코드

#### `implicit` {#fastapi.openapi.models.OAuthFlows.implicit}

`class-attribute` `instance-attribute`

```python
implicit = None
```

#### `password` {#fastapi.openapi.models.OAuthFlows.password}

`class-attribute` `instance-attribute`

```python
password = None
```

#### `clientCredentials` {#fastapi.openapi.models.OAuthFlows.clientCredentials}

`class-attribute` `instance-attribute`

```python
clientCredentials = None
```

#### `authorizationCode` {#fastapi.openapi.models.OAuthFlows.authorizationCode}

`class-attribute` `instance-attribute`

```python
authorizationCode = None
```

#### `model_config` {#fastapi.openapi.models.OAuthFlows.model_config}

`class-attribute` `instance-attribute`

```python
model_config = {'extra': 'allow'}
```

### `OAuth2` {#fastapi.openapi.models.OAuth2}

기반 클래스: `SecurityBase`

[`fastapi/openapi/models.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/openapi/models.py#L382-L384)의 소스 코드

#### `type_` {#fastapi.openapi.models.OAuth2.type_}

`class-attribute` `instance-attribute`

```python
type_ = Field(default=SecuritySchemeType.oauth2, alias='type')
```

#### `flows` {#fastapi.openapi.models.OAuth2.flows}

`instance-attribute`

```python
flows
```

#### `model_config` {#fastapi.openapi.models.OAuth2.model_config}

`class-attribute` `instance-attribute`

```python
model_config = {'extra': 'allow'}
```

#### `description` {#fastapi.openapi.models.OAuth2.description}

`class-attribute` `instance-attribute`

```python
description = None
```

### `OpenIdConnect` {#fastapi.openapi.models.OpenIdConnect}

기반 클래스: `SecurityBase`

[`fastapi/openapi/models.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/openapi/models.py#L387-L391)의 소스 코드

#### `type_` {#fastapi.openapi.models.OpenIdConnect.type_}

`class-attribute` `instance-attribute`

```python
type_ = Field(default=SecuritySchemeType.openIdConnect, alias='type')
```

#### `openIdConnectUrl` {#fastapi.openapi.models.OpenIdConnect.openIdConnectUrl}

`instance-attribute`

```python
openIdConnectUrl
```

#### `model_config` {#fastapi.openapi.models.OpenIdConnect.model_config}

`class-attribute` `instance-attribute`

```python
model_config = {'extra': 'allow'}
```

#### `description` {#fastapi.openapi.models.OpenIdConnect.description}

`class-attribute` `instance-attribute`

```python
description = None
```

### `Components` {#fastapi.openapi.models.Components}

기반 클래스: `BaseModelWithConfig`

[`fastapi/openapi/models.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/openapi/models.py#L397-L408)의 소스 코드

#### `schemas` {#fastapi.openapi.models.Components.schemas}

`class-attribute` `instance-attribute`

```python
schemas = None
```

#### `responses` {#fastapi.openapi.models.Components.responses}

`class-attribute` `instance-attribute`

```python
responses = None
```

#### `parameters` {#fastapi.openapi.models.Components.parameters}

`class-attribute` `instance-attribute`

```python
parameters = None
```

#### `examples` {#fastapi.openapi.models.Components.examples}

`class-attribute` `instance-attribute`

```python
examples = None
```

#### `requestBodies` {#fastapi.openapi.models.Components.requestBodies}

`class-attribute` `instance-attribute`

```python
requestBodies = None
```

#### `headers` {#fastapi.openapi.models.Components.headers}

`class-attribute` `instance-attribute`

```python
headers = None
```

#### `securitySchemes` {#fastapi.openapi.models.Components.securitySchemes}

`class-attribute` `instance-attribute`

```python
securitySchemes = None
```

#### `links` {#fastapi.openapi.models.Components.links}

`class-attribute` `instance-attribute`

```python
links = None
```

#### `callbacks` {#fastapi.openapi.models.Components.callbacks}

`class-attribute` `instance-attribute`

```python
callbacks = None
```

#### `pathItems` {#fastapi.openapi.models.Components.pathItems}

`class-attribute` `instance-attribute`

```python
pathItems = None
```

#### `model_config` {#fastapi.openapi.models.Components.model_config}

`class-attribute` `instance-attribute`

```python
model_config = {'extra': 'allow'}
```

### `Tag` {#fastapi.openapi.models.Tag}

기반 클래스: `BaseModelWithConfig`

[`fastapi/openapi/models.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/openapi/models.py#L411-L414)의 소스 코드

#### `name` {#fastapi.openapi.models.Tag.name}

`instance-attribute`

```python
name
```

#### `description` {#fastapi.openapi.models.Tag.description}

`class-attribute` `instance-attribute`

```python
description = None
```

#### `externalDocs` {#fastapi.openapi.models.Tag.externalDocs}

`class-attribute` `instance-attribute`

```python
externalDocs = None
```

#### `model_config` {#fastapi.openapi.models.Tag.model_config}

`class-attribute` `instance-attribute`

```python
model_config = {'extra': 'allow'}
```

### `OpenAPI` {#fastapi.openapi.models.OpenAPI}

기반 클래스: `BaseModelWithConfig`

[`fastapi/openapi/models.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/openapi/models.py#L417-L428)의 소스 코드

#### `openapi` {#fastapi.openapi.models.OpenAPI.openapi}

`instance-attribute`

```python
openapi
```

#### `info` {#fastapi.openapi.models.OpenAPI.info}

`instance-attribute`

```python
info
```

#### `jsonSchemaDialect` {#fastapi.openapi.models.OpenAPI.jsonSchemaDialect}

`class-attribute` `instance-attribute`

```python
jsonSchemaDialect = None
```

#### `servers` {#fastapi.openapi.models.OpenAPI.servers}

`class-attribute` `instance-attribute`

```python
servers = None
```

#### `paths` {#fastapi.openapi.models.OpenAPI.paths}

`class-attribute` `instance-attribute`

```python
paths = None
```

#### `webhooks` {#fastapi.openapi.models.OpenAPI.webhooks}

`class-attribute` `instance-attribute`

```python
webhooks = None
```

#### `components` {#fastapi.openapi.models.OpenAPI.components}

`class-attribute` `instance-attribute`

```python
components = None
```

#### `security` {#fastapi.openapi.models.OpenAPI.security}

`class-attribute` `instance-attribute`

```python
security = None
```

#### `tags` {#fastapi.openapi.models.OpenAPI.tags}

`class-attribute` `instance-attribute`

```python
tags = None
```

#### `externalDocs` {#fastapi.openapi.models.OpenAPI.externalDocs}

`class-attribute` `instance-attribute`

```python
externalDocs = None
```

#### `model_config` {#fastapi.openapi.models.OpenAPI.model_config}

`class-attribute` `instance-attribute`

```python
model_config = {'extra': 'allow'}
```
