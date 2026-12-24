<!-- 원문: https://modelcontextprotocol.io/seps/1303-input-validation-errors-as-tool-execution-errors | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# SEP-1303: 입력 검증 오류를 도구 실행 오류로 처리

입력 검증 오류를 도구 실행 오류로 처리

Final

Standards Track

!!! note "Note"

    이 SEP는 Final 상태에 도달했으며, 승인된 설계의 역사적 기록으로 보존됩니다. 확정 이후 프로토콜에 이루어진 변경은 여기에 반영되지 않습니다. 권위 있는 요구 사항은 [현재 명세](../specification/2026-07-28/index.md)와 그 변경 로그를 참고하세요.

| 항목 | 값 |
| --- | --- |
| **SEP** | 1303 |
| **제목** | 입력 검증 오류를 도구 실행 오류로 처리 |
| **상태** | Final |
| **유형** | Standards Track |
| **작성일** | 2025-08-05 |
| **작성자** | [@fredericbarthelet](https://github.com/fredericbarthelet) |
| **후원자** | 없음 |
| **PR** | [#1303](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/1303) |

---

## 초록

이 SEP는 도구 입력 검증 오류를 프로토콜 오류가 아니라 도구 실행 오류로 취급할 것을 제안합니다. 이 변경으로 언어 모델은 컨텍스트 윈도우에서 검증 오류 피드백을 받을 수 있으므로, 사람의 개입 없이 스스로 바로잡아 작업을 성공적으로 완료할 수 있고 작업 완료율이 크게 높아집니다.

## 동기

언어 모델은 도구 입력 검증 오류 메시지에서 배우고 그에 따라 매개변수를 바로잡아 tools/call을 재시도할 수 있지만, 이는 컨텍스트 윈도우에서 오류 피드백을 받을 때만 가능합니다. 프로토콜 오류는 MCP 클라이언트가 애플리케이션 수준에서 포착합니다. 도구 실행 오류만 JSON-RPC 응답으로 모델에 다시 전달됩니다. 현재 명세에서는 모델이 이러한 오류 메시지를 볼 수 없어 스스로 바로잡을 수 없으므로, 실패가 반복되고 사용자 경험이 나빠집니다.

### 문제 설명

다음 `zod` 검증 스키마를 사용해 출발 날짜를 검증하는 항공편 예약 도구를 생각해 봅시다.

```typescript
departureDate: z.string()
  .regex(/^\d{2}\/\d{2}\/\d{4}$/, "date must be in dd/mm/yyyy format")
  .superRefine((dateStr, ctx) => {
    const date = parseDateFr(dateStr);
    if (date.getTime() < Date.now()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message:
          "Dates must be in the future. Current date is " +
          formatDateFr(new Date()),
      });
    }
    return true;
  })
  .describe("Departure date in dd/mm/yyyy format");
```

도구의 예상 입력 JSON 스키마는 정규식 구문만 설명할 수 있습니다. 날짜가 과거인지 확인하는 실제 프로그램상의 검사는 여기서 JSON 스키마로 표현할 수 없습니다. 모델이 JSON 스키마 검증을 통과하는 구문상 올바른 날짜를 제공하더라도 그 날짜가 미래라는 보장은 없습니다. 검증 오류가 발생해 프로토콜 오류로 반환되면 다음과 같은 일이 일어납니다.

1. 모델은 날짜가 거부된 이유를 설명하는 오류 메시지를 받지 못합니다
2. 모델이 같은 실수를 여러 번 반복합니다(예를 들어 Cursor는 사용자가 일과 월만 지정하거나 상대적인 날짜를 지정하면 보통 일관되게 2024년 날짜를 보내며, 도구 호출이 실패하는 이유에 대한 정보를 전혀 얻지 못한 채 같은 tools/call 요청을 3번 반복합니다)
3. 적절한 피드백을 받으면 모델이 스스로 바로잡을 수 있는데도 작업이 실패합니다
4. 사용자는 불만을 느끼고 직접 개입해야 합니다

### 이 제안의 이점

1. **더 높은 작업 완료율**: 모델이 사람의 개입 없이 검증 오류를 스스로 바로잡을 수 있습니다
2. **더 나은 사용자 경험**: 실패가 줄고 작업이 더 빨리 완료됩니다
3. **모델의 능력 활용**: 최신 LLM은 오류 메시지를 이해하고 대응하는 데 뛰어납니다
4. **API 호출 감소**: 모델이 첫 오류에서 스스로 바로잡으므로 재시도 횟수가 줄어듭니다

## 명세

### 현재 동작

[도구 오류 명세](https://modelcontextprotocol.io/specification/2025-06-18/server/tools#error-handling)는 현재 다음과 같은 모호한 지침을 제공합니다.

- "유효하지 않은 인수(Invalid arguments)"는 프로토콜 오류로 취급해야 합니다
- "유효하지 않은 입력 데이터(Invalid input data)"는 도구 실행 오류로 취급해야 합니다

이 모호함은 구현의 비일관성으로 이어지며, 그 과정에서 가치 있는 오류 피드백이 사라집니다.

### 제안하는 변경

다음 변경으로 명세를 명확히 합니다.

1. **프로토콜 오류**에서 "invalid argument" 범주를 제거합니다.
2. 모든 도구 인수 검증 실패에는 **도구 실행 오류**를 사용해야 합니다(`invalid argument`와 `invalid input data`를 새로운 `input validation errors` 범주로 병합)

### 명세 문구 변경

오류 처리 섹션을 다음 내용을 포함하도록 업데이트합니다.

```
## Error Handling

Tools use two error reporting mechanisms:

1. **Protocol Errors**: Standard JSON-RPC errors for issues like:

   - Unknown tools
   - Server errors

2. **Tool Execution Errors**: Reported in tool results with `isError: true`:
   - API failures
   - Input validation errors
   - Business logic errors
```

## 구현

### 변경 전(프로토콜 오류)

```typescript
// Model submits past date
request: {
  ...
  method: "tools/call",
  params: {
    name: "book_flight",
    arguments: {
      departureDate: "12/12/2024"  // Past date
    }
  }
}

// Server returns Protocol Error
response: {
  ...
  error: {
    code: -32602,
    message: "Invalid params"
  }
}

// Model retries blindly with another past date
// This cycle repeats until failure
```

### 변경 후(도구 실행 오류)

```typescript
// Model submits past date
request: {
  ...
  method: "tools/call",
  params: {
    name: "book_flight",
    arguments: {
      departureDate: "12/12/2024"  // Past date
    }
  }
}

// Server returns Tool Execution Error (visible to model)
response: {
  ...
  "result": {
    "content": [
      {
        "type": "text",
        "text": "Dates must be in the future. Current date is 08/08/2025"
      }
    ],
    "isError": true
  }
}

// Model understands the error and corrects itself
request: {
  method: "tools/call",
  params: {
    name: "book_flight",
    arguments: {
      departureDate: "12/12/2025"  // Future date
    }
  }
}
```

## 하위 호환성

이 변경은 다음과 같은 이유로 하위 호환됩니다.

- 프로토콜 구조를 바꾸지 않습니다
- 기존의 모호한 동작을 명확히 할 뿐입니다
- 기존의 모든 오류 유형과 형식을 유지합니다
- 기존 구현을 깨뜨리지 않고 동작을 개선합니다

명확해진 동작을 구현하는 서버는 기존의 모든 클라이언트와 계속 동작하면서도 모델이 스스로 복구하는 능력을 더 잘 지원하게 됩니다.

## 참고 자료

- [MCP 도구 오류 처리 명세](https://modelcontextprotocol.io/specification/2025-06-18/server/tools#error-handling)
- [더 나은 MCP tools/call 오류 응답: AI가 매끄럽게 복구하도록 돕기](https://dev.to/alpic/better-mcp-toolscall-error-responses-help-your-ai-recover-gracefully-15c7)
- 관련 이슈: https://github.com/modelcontextprotocol/typescript-sdk/pull/824
