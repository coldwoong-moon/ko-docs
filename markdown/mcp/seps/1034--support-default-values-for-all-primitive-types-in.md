<!-- 원문: https://modelcontextprotocol.io/seps/1034--support-default-values-for-all-primitive-types-in | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# SEP-1034: 사용자 입력 요청 스키마의 모든 기본 타입에 대한 기본값 지원

사용자 입력 요청 스키마의 모든 기본 타입에 대한 기본값 지원

Final

Standards Track

!!! note "Note"

    이 SEP는 Final 상태에 도달했으며, 승인된 설계의 역사적 기록으로 보존됩니다. 확정 이후 프로토콜에 이루어진 변경은 여기에 반영되지 않습니다. 권위 있는 요구 사항은 [현재 명세](../specification/2026-07-28/index.md)와 그 변경 로그를 참고하세요.

| 항목 | 값 |
| --- | --- |
| **SEP** | 1034 |
| **제목** | 사용자 입력 요청 스키마의 모든 기본 타입에 대한 기본값 지원 |
| **상태** | Final |
| **유형** | Standards Track |
| **작성일** | 2025-07-22 |
| **작성자** | Tapan Chugh (chugh.tapan[@gmail](https://github.com/gmail).com) |
| **후원자** | None |
| **PR** | [#1034](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/1034) |

---

## 초록

이 SEP는 MCP 사용자 입력 요청 스키마의 모든 기본 타입(StringSchema, NumberSchema, EnumSchema)에 기본값 지원을 추가해, BooleanSchema만 다루는 기존 지원을 확장할 것을 권장합니다.

## 동기

MCP의 사용자 입력 요청은 복잡한 API 설계를 완화하는 방법을 제공합니다. 도구가 복잡하게 얽힌 매개변수 처리에 의존하지 않고 필요할 때 정보를 요청할 수 있습니다. 그러나 더 자연스러운 상호작용을 위해 미리 채울 수 있는 뻔한 정보를 사용자가 직접 입력해야 한다는 어려움이 있습니다. 현재 사용자 입력 요청에서는 `BooleanSchema`만 기본값을 지원합니다. 이 제한 때문에 서버는 텍스트 입력, 숫자, 열거형 선택에 합리적인 기본값을 제공할 수 없고, 사용자의 부담이 커집니다.

### 실제 예시

이메일 답장 함수를 구현하는 경우를 생각해 보세요. 사용자 입력 요청이 없으면 도구가 다루기 어려워집니다.

```python
def reply_to_email_thread(
    thread_id: str,
    content: str,
    recipient_list: List[str] = [],
    cc_list: List[str] = []
) -> None:
    # Ambiguity: Does empty list mean "no recipients" or "use defaults"?
    # Complex logic needed to handle different combinations
```

사용자 입력 요청이 있으면 도구 시그니처 자체가 훨씬 단순해질 수 있습니다.

```python
def reply_to_email_thread(
    thread_id: str,
    content: Optional[str] = ""
) -> None:
    # Code can lookup the participants from the original thread
    # and prepare an elicitation request with the defaults setup
```

```typescript
const response = await client.request("elicitation/create", {
  message: "Configure email reply",
  requestedSchema: {
    type: "object",
    properties: {
      recipients: {
        type: "string",
        title: "Recipients",
        default: "alice@company.com, bob@company.com"  // Pre-filled
      },
      cc: {
        type: "string",
        title: "CC",
        default: "john@company.com"  // Pre-filled
      },
      content: {
        type: "string",
        title: "Message"
        default: "" // If provided in the tool above
      }
    }
  }
});
```

### 구현

클라이언트가 기본값을 표시하는 데 최소한의 변경만 필요함을 보여 주는 동작하는 구현입니다(코드 약 10줄).

- 구현 PR: https://github.com/chughtapan/fast-agent/pull/2
- 위 이메일 답장 워크플로의 데모: https://asciinema.org/a/X7aQZjT2B5jVwn9dJ9sqQVkOM

## 명세

### 스키마 변경

선택적인 기본값을 포함하도록 사용자 입력 요청의 기본 타입 스키마를 확장합니다.

```typescript
export interface StringSchema {
  type: "string";
  title?: string;
  description?: string;
  minLength?: number;
  maxLength?: number;
  format?: "email" | "uri" | "date" | "date-time";
  default?: string; // NEW
}

export interface NumberSchema {
  type: "number" | "integer";
  title?: string;
  description?: string;
  minimum?: number;
  maximum?: number;
  default?: number; // NEW
}

export interface EnumSchema {
  type: "string";
  title?: string;
  description?: string;
  enum: string[];
  enumNames?: string[];
  default?: string; // NEW - must be one of enum values
}

// BooleanSchema already has default?: boolean
```

### 동작

1. `default` 필드는 선택 사항이며 완전한 하위 호환성을 유지합니다
2. 기본값은 스키마 타입과 반드시 일치해야 합니다
3. EnumSchema의 경우 기본값은 반드시 유효한 열거형 값 중 하나여야 합니다
4. 기본값을 지원하는 클라이언트는 폼 필드를 미리 채워야 합니다(SHOULD). 기본값을 지원하지 않는 클라이언트는 이 필드를 완전히 무시할 수 있습니다(MAY).

## 근거

1. 상위 수준의 근거는 새로운 메커니즘을 만드는 대신 BooleanSchema가 세운 선례를 따르는 것입니다.
2. 기본값을 선택 사항으로 하면 하위 호환성이 보장됩니다.
3. 이는 클라이언트 구현을 단순하게 유지한다는 상위 수준의 직관을 지킵니다.

### 고려한 대안

1. **서버 측 템플릿**: 서버가 템플릿을 따로 관리할 수 있지만 복잡성이 더해집니다
2. **새 요청 유형**: 기본값이 있는 폼을 위한 별도의 요청 유형은 API를 파편화합니다
3. **필수 기본값**: 기본값을 필수로 만들면 기존 구현이 깨집니다

## 하위 호환성

이 변경은 하위 호환성을 완전히 유지하며 호환성이 깨지는 변경이 없습니다. 기본값을 이해하지 못하는 클라이언트는 이를 무시하며, 기존 사용자 입력 요청은 변경 없이 계속 동작합니다. 클라이언트는 각자의 속도에 맞추어 기본값 지원을 채택할 수 있습니다

## 보안 영향

새로운 보안 문제는 없습니다.

1. **민감한 데이터 없음**: 민감한 정보를 요청하지 말라는 기존 지침이 계속 적용됩니다
2. **클라이언트 통제**: 클라이언트는 어떤 데이터를 서버로 보낼지에 대한 완전한 통제권을 유지합니다
3. **사용자 가시성**: 기본값은 사용자에게 보이며, 사용자는 제출 전에 이를 수정할 수 있습니다
