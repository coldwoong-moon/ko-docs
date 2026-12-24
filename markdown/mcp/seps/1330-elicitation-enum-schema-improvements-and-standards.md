<!-- 원문: https://modelcontextprotocol.io/seps/1330-elicitation-enum-schema-improvements-and-standards | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# SEP-1330: 사용자 입력 요청 열거형 스키마 개선과 표준 준수

사용자 입력 요청 열거형 스키마 개선과 표준 준수

Final

Standards Track

!!! note "Note"

    이 SEP는 Final 상태에 도달했으며, 승인된 설계의 역사적 기록으로 보존됩니다. 확정 이후 프로토콜에 이루어진 변경은 여기에 반영되지 않습니다. 권위 있는 요구 사항은 [현재 명세](../specification/2026-07-28/index.md)와 그 변경 로그를 참고하세요.

| 항목 | 값 |
| --- | --- |
| **SEP** | 1330 |
| **제목** | 사용자 입력 요청 열거형 스키마 개선과 표준 준수 |
| **상태** | Final |
| **유형** | Standards Track |
| **작성일** | 2025-08-11 |
| **작성자** | chughtapan |
| **후원자** | None |
| **PR** | [#1330](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/1330) |

---

## 초록

이 SEP는 MCP의 열거형(enum) 스키마 정의에 대한 개선을 제안합니다. 비표준 `enumNames` 프로퍼티를 사용 중단하고 JSON Schema를 준수하는 패턴을 사용하며, 단일 선택 스키마에 더해 다중 선택 열거형 스키마에 대한 지원을 추가로 도입합니다. 새 스키마는 JSON 명세에 대해 검증되었습니다.

**스키마 변경:** https://github.com/modelcontextprotocol/modelcontextprotocol/pull/1148
Typescript SDK 변경: https://github.com/modelcontextprotocol/typescript-sdk/pull/1077
Python SDK 변경: https://github.com/modelcontextprotocol/python-sdk/pull/1246
**클라이언트 구현:** https://github.com/evalstate/fast-agent/pull/324/files
**동작하는 데모:** https://asciinema.org/a/anBvJdqEmTjw0JkKYOooQa5Ta

## 동기

기존 열거형 스키마는 열거된 값에 제목을 추가하는 데 비표준 방식을 사용합니다. 또한 사용자 입력 요청(그리고 앞으로 `EnumSchema`를 채택할 다른 모든 스키마 객체)에서 열거형의 사용을 단일 선택 모델로 제한합니다. 사용자에게 여러 항목을 선택하도록 요청하는 것은 흔한 패턴입니다. UI에서 이는 체크박스를 사용하는지 라디오 버튼을 사용하는지의 차이에 해당합니다.

이러한 이유로 사용자와 개발자의 경험을 개선하기 위해 `EnumSchema`에 호환성을 깨지 않는 다음의 작은 개선을 제안합니다.

- 기존 `EnumSchema`를 "레거시"로 유지합니다
    - 열거된 값에 제목을 추가하는 데 비표준 방식을 사용합니다
    - 레거시로 표시하되 당분간 계속 지원합니다.
    - @dsp-ant 의 의견에 따라, 적절한 사용 중단 전략이 마련되면 사용 중단으로 표시합니다
- 제목 없는 열거형과 제목 있는 열거형의 구분을 도입합니다.
    - 열거된 값으로 충분하면 각 값에 별도의 제목을 지정할 필요가 없습니다.
    - 열거된 값이 표시에 최적이 아니면 각 값에 제목을 지정할 수 있습니다.
- 단일 선택 열거형과 다중 선택 열거형의 구분을 도입합니다.
    - 값을 하나만 선택할 수 있으면 단일 선택 스키마를 사용할 수 있습니다
    - 값을 둘 이상 선택할 수 있으면 다중 선택 스키마를 사용할 수 있습니다
- `ElicitResponse`에서 `additionalProperty` 타입으로 배열을 추가합니다
    - 열거된 값의 다중 선택을 서버에 반환할 수 있게 합니다

## 명세

### 1. 비표준 `enumNames` 프로퍼티가 있는 현재 `EnumSchema`를 "레거시"로 표시

현재 MCP 명세는 열거형 값의 표시 이름을 제공하기 위해 비표준 `enumNames` 프로퍼티를 사용합니다. `enumNames` 프로퍼티를 레거시로 표시하고, 아래에서 정의하는 표준 준수 열거형 타입인 `TitledSingleSelectEnum`의 사용을 권장할 것을 제안합니다.

```typescript
// Continue to support the current EnumSchema as Legacy

/**
 * Legacy: Use TitledSingleSelectEnumSchema instead.
 * This interface will be removed in a future version.
 */
export interface LegacyEnumSchema {
  type: "string";
  title?: string;
  description?: string;
  enum: string[];
  enumNames?: string[]; // Titles for enum values (non-standard, legacy)
}
```

### 2. 단일 선택 열거형 정의(제목 있는 종류와 없는 종류)

열거형에는 제목이 필요할 수도 있고 필요하지 않을 수도 있습니다. 열거된 값이 사람이 읽을 수 있고 표시하기에 적절할 수 있습니다. 이 경우 JSON Schema 키워드 `enum`을 사용하는 제목 없는 구현이 더 단순합니다. 제목을 추가하려면 `enum` 배열을 `const`와 `title`을 사용하는 객체의 배열로 바꾸어야 합니다.

```typescript
// Single select enum without titles
export type UntitledSingleSelectEnumSchema = {
  type: "string";
  title?: string;
  description?: string;
  enum: string[]; // Plain enum without titles
};

// Single select enum with titles
export type TitledSingleSelectEnumSchema = {
  type: "string";
  title?: string;
  description?: string;
  oneOf: Array<{
    const: string; // Enum value
    title: string; // Display name for enum value
  }>;
};

// Combined single selection enumeration
export type SingleSelectEnumSchema =
  UntitledSingleSelectEnumSchema | TitledSingleSelectEnumSchema;
```

### 3. 다중 선택 열거형 도입(제목 있는 종류와 없는 종류)

사용자 입력 요청은 클라이언트가 선택지를 쉽게 표시할 수 있도록 배열과 객체 같은 임의의 JSON 타입을 지원하지 않지만, 다중 선택 열거형은 쉽게 구현할 수 있습니다.

```typescript
// Multiple select enums without titles
export type UntitledMultiSelectEnumSchema = {
  type: "array";
  title?: string;
  description?: string;
  minItems?: number; // Minimum number of items to choose
  maxItems?: number; // Maximum number of items to choose
  items: {
    type: "string";
    enum: string[]; // Plain enum without titles
  };
};

// Multiple select enums with titles
export type TitledMultiSelectEnumSchema = {
  type: "array";
  title?: string;
  description?: string;
  minItems?: number; // Minimum number of items to choose
  maxItems?: number; // Maximum number of items to choose
  items: {
    oneOf: Array<{
      const: string; // Enum value
      title: string; // Display name for enum value
    }>;
  };
};

// Combined Multiple select enumeration
export type MultiSelectEnumSchema =
  UntitledMultiSelectEnumSchema | TitledMultiSelectEnumSchema;
```

### 4. 모든 종류를 `EnumSchema`로 결합

최종 `EnumSchema`는 레거시, 다중 선택, 단일 선택 스키마를 하나로 묶으며 다음과 같이 정의합니다.

```typescript
// Combined legacy, multiple, and single select enumeration
export type EnumSchema =
  SingleSelectEnumSchema | MultiSelectEnumSchema | LegacyEnumSchema;
```

### 5. ElicitResult 확장

현재 사용자 입력 요청 결과 스키마는 기본 타입의 반환만 허용합니다. MultiSelectEnum을 위해 문자열 배열을 포함하도록 이를 확장합니다.

```typescript
export interface ElicitResult extends Result {
  action: "accept" | "decline" | "cancel";
  content?: { [key: string]: string | number | boolean | string[] }; // string[] is new
}
```

## 인스턴스 스키마 예시

### 제목 없는 단일 선택(변경 없음)

```json
{
  "type": "string",
  "title": "Color Selection",
  "description": "Choose your favorite color",
  "enum": ["Red", "Green", "Blue"],
  "default": "Green"
}
```

### 제목 있는 레거시 단일 선택

```json
{
  "type": "string",
  "title": "Color Selection",
  "description": "Choose your favorite color",
  "enum": ["#FF0000", "#00FF00", "#0000FF"],
  "enumNames": ["Red", "Green", "Blue"],
  "default": "#00FF00"
}
```

### 제목 있는 단일 선택

```json
{
  "type": "string",
  "title": "Color Selection",
  "description": "Choose your favorite color",
  "oneOf": [
    { "const": "#FF0000", "title": "Red" },
    { "const": "#00FF00", "title": "Green" },
    { "const": "#0000FF", "title": "Blue" }
  ],
  "default": "#00FF00"
}
```

### 제목 없는 다중 선택

```json
{
  "type": "array",
  "title": "Color Selection",
  "description": "Choose your favorite colors",
  "minItems": 1,
  "maxItems": 3,
  "items": {
    "type": "string",
    "enum": ["Red", "Green", "Blue"]
  },
  "default": ["Green"]
}
```

### 제목 있는 다중 선택

```json
{
  "type": "array",
  "title": "Color Selection",
  "description": "Choose your favorite colors",
  "minItems": 1,
  "maxItems": 3,
  "items": {
    "anyOf": [
      { "const": "#FF0000", "title": "Red" },
      { "const": "#00FF00", "title": "Green" },
      { "const": "#0000FF", "title": "Blue" }
    ]
  },
  "default": ["Green"]
}
```

## 근거

1. **표준 준수**: 공식 JSON Schema 명세와 일치합니다. 표준 패턴은 기존 JSON Schema 검증기와 함께 동작합니다
2. **유연성**: 단일 선택과 다중 선택 열거형 모두에서 일반 열거형과 표시 이름이 있는 열거형을 지원합니다.
3. **클라이언트 구현:** 단일 체크박스에 비해 체크박스 그룹을 구현하는 추가 부담이 최소임을 보여 줍니다: https://github.com/evalstate/fast-agent/pull/324/files

## 하위 호환성

`LegacyEnumSchema` 타입은 마이그레이션 기간 동안 하위 호환성을 유지합니다. `enumNames`를 사용하는 기존 구현은 프로토콜 전체의 사용 중단 전략이 시행되고 이 스키마가 제거될 때까지 계속 동작합니다.

## 참조 구현

**스키마 변경:** https://github.com/modelcontextprotocol/modelcontextprotocol/pull/1148
Typescript SDK 변경: https://github.com/modelcontextprotocol/typescript-sdk/pull/1077
Python SDK 변경: https://github.com/modelcontextprotocol/python-sdk/pull/1246
**클라이언트 구현:** https://github.com/evalstate/fast-agent/pull/324/files
**동작하는 데모:** https://asciinema.org/a/anBvJdqEmTjw0JkKYOooQa5Ta

## 보안 고려 사항

확인된 보안 영향은 없습니다. 이 변경은 순전히 스키마 구조와 표준 준수에 관한 것입니다.

## 부록

### 검증

https://www.jsonschemavalidator.net/ 의 JSON Schema Validator에 저장된 검증을 사용해 다음을 검증합니다.

- 다음 절에 있는 제안된 JSON 메타 스키마 `EnumSchema`에 대한 이 문서의 모든 예시 인스턴스 스키마.
- 이 문서의 예시 인스턴스 스키마에 대한 유효한 값과 유효하지 않은 값.

#### 레거시 단일 선택

- `EnumSchema`로 [제목 있는 레거시 단일 선택 인스턴스 스키마](https://www.jsonschemavalidator.net/s/lsK7Bn0C)를 검증
- 제목 있는 레거시 단일 선택 인스턴스 스키마로 [올바른 단일 선택](https://www.jsonschemavalidator.net/s/GSk7rnRe)을 검증
- 제목 있는 레거시 단일 선택 인스턴스 스키마로 [잘못된 단일 선택](https://www.jsonschemavalidator.net/s/3kYvxsVP)을 검증

#### 단일 선택

- `EnumSchema`로 [제목 없는 단일 선택 인스턴스 스키마](https://www.jsonschemavalidator.net/s/MBlHW5IQ)를 검증
- `EnumSchema`로 [제목 있는 단일 선택 인스턴스 스키마](https://www.jsonschemavalidator.net/s/s38xt4JV)를 검증
- 제목 없는 단일 선택 인스턴스 스키마로 [올바른 단일 선택](https://www.jsonschemavalidator.net/s/M0hkYoeG)을 검증
- 제목 없는 단일 선택 인스턴스 스키마가 [잘못된 단일 선택](https://www.jsonschemavalidator.net/s/3Try4BCt)을 유효하지 않다고 판정
- 제목 있는 단일 선택 인스턴스 스키마로 [올바른 단일 선택](https://www.jsonschemavalidator.net/s/4oDbv9yt)을 검증
- 제목 있는 단일 선택 인스턴스 스키마가 [잘못된 단일 선택](https://www.jsonschemavalidator.net/s/A2KlNzLH)을 유효하지 않다고 판정

#### 다중 선택

- `EnumSchema`로 [제목 없는 다중 선택 인스턴스 스키마](https://www.jsonschemavalidator.net/s/4uc3Ndsq)를 검증
- `EnumSchema`로 [제목 있는 다중 선택 인스턴스 스키마](https://www.jsonschemavalidator.net/s/TmkIqqXI)를 검증
- 제목 없는 다중 선택 인스턴스 스키마로 [올바른 다중 선택](https://www.jsonschemavalidator.net/s/IE8Bkvtg)을 검증
    제목 없는 다중 선택 인스턴스 스키마가 [잘못된 다중 선택](https://www.jsonschemavalidator.net/s/8tlqjUgW)을 유효하지 않다고 판정
    제목 있는 다중 선택 인스턴스 스키마로 [올바른 다중 선택](https://www.jsonschemavalidator.net/s/Nb1Rw1qa)을 검증
    제목 있는 다중 선택 인스턴스 스키마가 [잘못된 다중 선택](https://www.jsonschemavalidator.net/s/MRfyqrVC)을 유효하지 않다고 판정

### JSON 메타 스키마

다음은 명세의 `schema.json`에 있는 현재 `EnumSchema`를 대체하기 위한 제안입니다.

```json
{
  "$schema": "https://json-schema.org/draft-07/schema",
  "definitions": {
    // New Definitions Follow
    "UntitledSingleSelectEnumSchema": {
      "type": "object",
      "properties": {
        "type": { "const": "string" },
        "title": { "type": "string" },
        "description": { "type": "string" },
        "enum": {
          "type": "array",
          "items": { "type": "string" },
          "minItems": 1
        }
      },
      "required": ["type", "enum"],
      "additionalProperties": false
    },

    "UntitledMultiSelectEnumSchema": {
      "type": "object",
      "properties": {
        "type": { "const": "array" },
        "title": { "type": "string" },
        "description": { "type": "string" },
        "minItems": {
          "type": "number",
          "minimum": 0
        },
        "maxItems": {
          "type": "number",
          "minimum": 0
        },
        "items": {
          "type": "object",
          "properties": {
            "type": { "const": "string" },
            "enum": {
              "type": "array",
              "items": { "type": "string" },
              "minItems": 1
            }
          },
          "required": ["type", "enum"],
          "additionalProperties": false
        }
      },
      "required": ["type", "items"],
      "additionalProperties": false
    },

    "TitledSingleSelectEnumSchema": {
      "type": "object",
      "required": ["type", "anyOf"],
      "properties": {
        "type": { "const": "string" },
        "title": { "type": "string" },
        "description": { "type": "string" },
        "anyOf": {
          "type": "array",
          "items": {
            "type": "object",
            "required": ["const", "title"],
            "properties": {
              "const": { "type": "string" },
              "title": { "type": "string" }
            },
            "additionalProperties": false
          }
        }
      },
      "additionalProperties": false
    },

    "TitledMultiSelectEnumSchema": {
      "type": "object",
      "required": ["type", "anyOf"],
      "properties": {
        "type": { "const": "array" },
        "title": { "type": "string" },
        "description": { "type": "string" },
        "anyOf": {
          "type": "array",
          "items": {
            "type": "object",
            "required": ["const", "title"],
            "properties": {
              "const": { "type": "string" },
              "title": { "type": "string" }
            },
            "additionalProperties": false
          }
        }
      },
      "additionalProperties": false
    },

    "LegacyEnumSchema": {
      "properties": {
        "type": {
          "type": "string",
          "const": "string"
        },
        "title": { "type": "string" },
        "description": { "type": "string" },
        "enum": {
          "type": "array",
          "items": { "type": "string" }
        },
        "enumNames": {
          "type": "array",
          "items": { "type": "string" }
        }
      },
      "required": ["enum", "type"],
      "type": "object"
    },

    "EnumSchema": {
      "oneOf": [
        { "$ref": "#/definitions/UntitledSingleSelectEnumSchema" },
        { "$ref": "#/definitions/UntitledMultiSelectEnumSchema" },
        { "$ref": "#/definitions/TitledSingleSelectEnumSchema" },
        { "$ref": "#/definitions/TitledMultiSelectEnumSchema" },
        { "$ref": "#/definitions/LegacyEnumSchema" }
      ]
    }
  }
}
```
