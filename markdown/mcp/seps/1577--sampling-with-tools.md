<!-- 원문: https://modelcontextprotocol.io/seps/1577--sampling-with-tools | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# SEP-1577: 도구를 사용하는 샘플링

도구를 사용하는 샘플링(Sampling With Tools)

Final

Standards Track

!!! note "Note"

    이 SEP는 Final 상태에 도달했으며, 승인된 설계의 역사적 기록으로 보존됩니다. 확정 이후 프로토콜에 이루어진 변경은 여기에 반영되지 않습니다. 권위 있는 요구 사항은 [현재 명세](../specification/2026-07-28/index.md)와 그 변경 로그를 참고하세요.

| 항목 | 값 |
| --- | --- |
| **SEP** | 1577 |
| **제목** | 도구를 사용하는 샘플링 |
| **상태** | Final |
| **유형** | Standards Track |
| **작성일** | 2025-09-30 |
| **작성자** | Olivier Chafik ([@ochafik](https://github.com/ochafik)) |
| **후원자** | 없음 |
| **PR** | [#1577](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/1577) |

---

## 초록

이 SEP은 `sampling/createMessage`에 `tools`와 `toolChoice` 매개변수를 도입하고 `includeContext`를 소프트 사용 중단합니다(`thisServer`와 `allServers`를 지원 기능 뒤로 제한합니다). 이를 통해 MCP 서버는 클라이언트의 토큰을 사용하여(여전히 사용자의 감독 아래에서) 자체 에이전트 루프를 실행할 수 있으며, 클라이언트 구현의 복잡성이 줄어듭니다(컨텍스트 지원이 명시적으로 선택 사항이 됩니다).

## 동기

- [샘플링](https://modelcontextprotocol.io/specification/2025-06-18/client/sampling)은 도구 호출이 현대 에이전트 동작의 초석임에도 이를 지원하지 않습니다. 명시적 지원이 없으면 샘플링을 사용하는 MCP 서버는 복잡한 프롬프팅과 출력의 사용자 지정 파싱으로 도구 호출을 흉내 내거나, 더 단순하고 에이전트적이지 않은 요청으로 제한됩니다. 도구 호출 지원을 추가하면 MCP 생태계에서 많은 새로운 사용 사례가 열릴 수 있습니다.

- 컨텍스트 포함은 모호하게 정의되어 있습니다([이 문서](https://docs.google.com/document/d/1KUsloHpsjR4fdXdJuofb9jUuK0XWi88clbRm9sWE510/edit?tab=t.0#heading=h.edw7oyac2e87) 참고). 이 때문에 샘플링을 완전히 구현하기가 특히 까다로우며, 샘플링에 필요한 다른 예방 조치(이 SEP의 영향을 받지 않음)와 함께 [클라이언트에서 이 기능의 채택률이 낮은 것](https://modelcontextprotocol.io/clients#feature-support-matrix)에 영향을 주었을 수 있습니다(이 기능은 MCP 2024년 11월 명세에서 도입되었습니다).

다음 관련 작업을 참고하세요.

- [MCP Sampling](https://docs.google.com/document/d/1KUsloHpsjR4fdXdJuofb9jUuK0XWi88clbRm9sWE510/edit?tab=t.0#heading=h.5diekssgi3pq) (@jerome3o-anthropic): 매우 비슷한 제안입니다.
    - 같은 도구 의미 체계를 추가합니다.
    - `includeContext`를 사용 중단합니다(문서에서 그 의미 체계가 모호한 이유를 설명합니다).
    - (더 나아가 명시적 컨텍스트 공유를 제안하는데, 이는 이 제안의 범위를 벗어납니다)
- [Allow Prompt/Sampling Messages to contain multiple content blocks. #198](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/198)
    - 이 PR에서는 `{CreateMessageResult,SamplingMessage}.content`가 단일 콘텐츠 또는 콘텐츠 배열을 받도록 했습니다. `result.content` 변경은 하위 호환되지 않지만 병렬 도구 호출을 지원하는 데 필요합니다. 그리고 `SamplingMessage.content` 변경은 도구 루프를 훨씬 더 자연스럽게 작성할 수 있게 해 줍니다(참조 구현의 예 [toolLoopSampling.ts](https://github.com/modelcontextprotocol/typescript-sdk/blob/d372eff7a764c72619b15a9f31c2756fa402fa14/src/examples/server/toolLoopSampling.ts) 참고).

아래의 "가능한 후속 작업" 절에서는 이 SEP의 범위에서 제외했지만 이 SEP이 합리적으로 호환되도록 신경 쓴 기능의 예를 제시합니다.

## 명세

### 개요

- [CreateMessageRequest](https://modelcontextprotocol.io/specification/2025-06-18/schema#createmessagerequest)에 `tools`(JSON 스키마 포함)와 `toolChoice` 매개변수로 전통적인 도구 호출 지원을 추가합니다. 서버 측 도구 루프가 필요합니다.
    - 이제 샘플링이 ToolCallBlock 응답을 낼 수 있습니다.
    - 서버가 직접 도구를 호출해야 합니다.
    - 서버는 도구 결과를 주입하기 위해 ToolResultParamBlock과 함께 샘플링을 다시 호출합니다.
    - `toolChoice.mode`는 일반적인 구조화된 출력 사용 사례를 허용하기 위해 `“auto" | "required" | "none"`일 수 있습니다(가능한 후속 개선 사항은 아래 참고).
    - 새 지원 기능(`sampling { tools {} }`) 뒤로 제한됩니다.
- [CreateMessageResult](https://modelcontextprotocol.io/specification/2025-06-18/schema#createmessageresult)의 불충분하게 명시된 문자열을 수정/갱신합니다.
    - `stopReason: “endTurn" | "stopSequence" | “toolUse" | “maxToken" | string`(명시적 열거형 + 호환성을 위한 열린 문자열)
    - `role: “assistant”`
- [CreateMessageRequest.params.includeContext](https://modelcontextprotocol.io/specification/2025-06-18/schema#createmessagerequest) != ‘none’을 소프트 사용 중단합니다(이제 지원 기능 뒤로 제한됨).
    - 컨텍스트 없는 샘플링 구현을 장려합니다.

### 프로토콜 변경

- `sampling/createMessage`
    - ~~`includeContext is “thisServer” | “allServers”`인데 `clientCapabilities.sampling.context`가 없으면 반드시 오류를 발생시켜야 합니다(MUST)~~
    - `tool` 또는 `toolChoice`가 정의되었는데 `clientCapabilities.sampling.tools`가 없으면 반드시 오류를 발생시켜야 합니다(MUST).
    - 서버는 `[includeContext](https://modelcontextprotocol.io/specification/2025-06-18/schema#createmessagerequest)` != ‘none’`as values`“thisServer”`and`“allServers”` 사용을 피해야 합니다(SHOULD). 이 값들은 향후 명세 릴리스에서 제거될 수 있습니다.
    - `CreateMessageRequest.messages`에서는 `ToolUseContent`(및 `id: $id1`)가 있는 모든 “assistant” 메시지를 반드시 ToolResultContent(및 `tool_result_id: $id1`)가 있는 “user” 메시지와 짝을 맞춰야 합니다(MUST).
        - 참고: 이는 Claude API 구현의 요구 사항입니다(병렬 도구 호출에는 모두 한 번에 응답해야 합니다).
    - 도구 결과 콘텐츠 블록이 있는 SamplingMessage에는 다른 콘텐츠 유형이 들어 있어서는 안 됩니다(MUST NOT).

### 스키마 변경

- [ClientCapabilities](https://modelcontextprotocol.io/specification/2025-06-18/schema#clientcapabilities)

    ```typescript
    interface ClientCapabilities {
      ...
      sampling?: {
        context?: object; // NEW: Allows CreateMessageRequest.params.includeContext != "none"
        tools?: object;   // NEW: Allows CreateMessageRequest.params.{tools,toolChoice}
      };
    }
    ```

- [CreateMessageRequest](https://modelcontextprotocol.io/specification/2025-06-18/schema#createmessagerequest)(기존 [Tool](https://modelcontextprotocol.io/specification/2025-06-18/schema#tool) 사용)

    ```typescript
    interface CreateMessageRequest {
      method: “sampling/createMessage”;
      params: {
        ...
        messages: SamplingMessage[]; // Note: type updated, see below

        tools?: Tool[] // NEW (existing type)

        toolChoice?: ToolChoice // NEW
      };
    }

    interface ToolChoice { // NEW
      mode?: “auto” | "required" | "none";
      // disable_parallel_tool_use?: boolean; // Update (Nov 10): removed, see below
    }
    ```

    - 참고:
        - 병렬 도구 호출을 피하기 위한 OpenAI와 Anthropic API의 관용구 비교:
            - OpenAI: `parallel_tool_calls: false`(최상위 매개변수)
            - Anthropic: `tool_choice.disable_parallel_tool_use: true`
                - 설정하지 않았을 때의 기본값이 false이므로(즉 병렬 도구 호출이 허용됨) 여기서는 이쪽을 선호합니다.
        - `tool_choice` `"none"`과 `tools`에 관한 OpenAI와 Anthropic API 비교:
            - OpenAI: `tools: [$Foo], tool_choice: "none"`은 모든 도구 호출을 금지합니다.
                - 여기서 선호하는 동작입니다.
            - Anthropic: `tools: [$Foo], tool_choice: {mode: "none"}`은 여전히 도구 `Foo`를 호출할 수 있습니다.
        - `disable_parallel_tool_use`에 관한 Gemini와 OAI / Anthropic 비교:
            - Gemini API에는 (OAI / Anthropic API와 달리) 현재 병렬 도구 호출을 비활성화할 방법이 없습니다. 지금은 이 플래그를 제거하고, Gemini에 이를 지원할 방법이 생기면 다시 도입합니다. 그렇지 않으면 클라이언트가 예상치 못한 여러 도구 호출을 받게 됩니다(또는 그런 방식으로 구현하면 예상치 못한 실패나, 단일 도구 호출이 나올 때까지 비용이 많이 드는 재시도가 발생합니다).
            - Gemini API의 [함수 호출 모드](https://ai.google.dev/gemini-api/docs/function-calling?example=meeting#function_calling_modes)에는 제안된 `required`에 대응할 `ANY` 값이 있습니다.

- [SamplingMessage](https://modelcontextprotocol.io/specification/2025-06-18/schema#samplingmessage):

    ```typescript
    /*
      BEFORE:

      interface SamplingMessage {
        content: TextContent | ImageContent | AudioContent
        role: Role;
      }
    */

    type SamplingMessage = UserMessage | AssistantMessage; // NEW

    type AssistantMessageContent =
      TextContent | ImageContent | AudioContent | ToolUseContent;
    type UserMessageContent =
      TextContent | ImageContent | AudioContent | ToolResultContent;
    interface AssistantMessage {
      // NEW
      role: "assistant";
      content: AssistantMessageContent | AssistantMessageContent[];
    }

    interface ToolUseContent {
      // NEW
      type: "tool_use";
      name: string;
      id: string;
      input: object;
    }

    interface UserMessage {
      // NEW
      role: "user";
      content: UserMessageContent | UserMessageContent[];
    }

    interface ToolResultContent {
      // NEW
      _meta?: { [key: string]: unknown };
      type: "tool_result";
      toolUseId: string;
      content: ContentBlock[];
      structuredContent: object;
      isError?: boolean;
    }
    ```

- 참고:
    - 도구 호출과 관련한 API 간의 역할과 콘텐츠 유형 차이:
        - OpenAI: `role: “system" | “user" | “assistant" | “tool"`(여기서 tool은 도구 결과용)이며, 도구 호출은 assistant 메시지 안에 중첩됩니다. 이때 content는 보통 null이지만 일부 “OpenAI 호환” API는 null이 아닌 값을 받습니다.
            -   ```typescript
                [
                  { role: "user", content: "what is the temperature in london?" },
                  {
                    role: "assistant",
                    content: "Let me use a tool...",
                    tool_calls: [
                      {
                        id: "call_1",
                        type: "function",
                        function: {
                          name: "get_weather",
                          arguments: '{"location": "London"}',
                        },
                      },
                    ],
                  },
                  {
                    role: "tool",
                    content: '{"temperature": 20, "condition": "sunny"}',
                    tool_call_id: "call_1",
                  },
                ];
                ```

        - Claude API: `role: “user" | “assistant"`이며, 도구 사용과 결과는 특별한 타입의 메시지 콘텐츠 부분으로 전달됩니다.
            -   ```typescript
                [
                  {
                    "role": "user",
                    "content": [
                      {
                        "type": "text",
                        "text": "what is the temperature in london?"
                      }
                    },
                  {
                    "role": "assistant",
                    "content": [
                      {
                        "type": "text",
                        "text": "Let me use a tool..."
                      },
                      {
                        "type": "tool_use",
                        "id": "call_1",
                        "name": "get_weather",
                        "input": {"location": "London"}
                      }
                    ]
                  },
                  {
                    "role": "user",
                    "content": [
                      {
                        "type": "tool_result",
                        "tool_call_id": "call_1",
                        "content": {"temperature": 20, "condition": "sunny"}
                      }
                    ]
                  }
                ]
                ```

        - Gemini API:
            - `function` 역할(OAI의 `tool` 역할과 비슷함)
            - 도구 호출 ID 개념이 없습니다([함수 호출](https://ai.google.dev/gemini-api/docs/function-calling?example=meeting#parallel_function_calling)). Gemini는 도구 결과를 도구 사용 부분과 정확히 같은 순서로 제공하도록 요구합니다. 구현은 필요하다면 도구 호출 ID를 생성하고 이를 사용하여 도구 결과의 순서를 다시 맞출 수 있습니다.

- [CreateMessageResult](https://modelcontextprotocol.io/specification/2025-06-18/schema#createmessageresult)

    ```typescript
    /*
      BEFORE:

      interface CreateMessageResult {
        _meta?: { [key: string]: unknown };
        content: TextContent | ImageContent | AudioContent;
        role: Role;
        stopReason?: string;
        [key: string]: unknown;
    }
    */
    interface CreateMessageResult {
      _meta?: { [key: string]: unknown };

      content: AssistantMessageContent | AssistantMessageContent[] // UPDATED

      role: "assistant"; // UPDATED

      stopReason?: “endTurn" | "stopSequence" | “toolUse" | “maxToken" | string // UPDATED

      [key: string]: unknown;
    }
    ```

    - 참고:
        - 하위 호환성 문제: CreateMessageResult.content를 콘텐츠 배열 또는 단일 콘텐츠로 반환하는 것은 문제가 되므로 다음을 제안합니다.
            - 2025년 11월 명세 버전 이전에는 `sampling/createMessage`가 `CreateMessageResult.content`에 배열을 반환해서는 안 됩니다(MUST NOT).
                - 이는 전송 수준의 하위 호환성을 보장합니다.
            - 샘플링을 사용하는 기존 코드는 content가 배열인지 단일 블록인지 검사하고 그에 맞게 동작해야 하므로 새 SDK 릴리스에서 깨질 수 있습니다.
            - 이는 합리적으로 보입니다(?).
        - `CreateMessageResult.stopReason` 필드는 현재 열린 `string`으로 정의되어 있으며, 명세는 예시 값으로 `endTurn`만 언급합니다.
        - OpenAI와 Anthropic API의 관용구 비교
            - 완료/중지 이유
                - OpenAI의 [ChatCompletion](https://platform.openai.com/docs/api-reference/chat/object): `finish_reason: “stop” | “length” | “tool_use”`(…?)
                - [Anthropic](https://docs.claude.com/en/api/handling-stop-reasons): `stop_reason: “end_turn” | “max_tokens” | “stop_sequence” | “tool_use” | “pause_turn” | “refusal”`

## 가능한 후속 작업

다음은 이 SEP의 범위를 벗어나지만, 이를 배제하지 않도록 주의를 기울였습니다. 따라서 적절한 경우 이 SEP을 바탕으로 또는 이 SEP 이후에 어떻게 구현할 수 있는지 예를 제시합니다.

### 스트리밍 지원

참고: [Streaming tool use results #117](https://github.com/modelcontextprotocol/modelcontextprotocol/issues/117)

이는 오래 실행되는 일부 사용 사례나 지연 시간이 중요한 경우에 중요할 수 있지만, MCP 도구의 스트리밍 지원과 함께할 때 더 잘 어울릴 것입니다.

이를 구현하는 한 가지 방법은 페이로드가 있는 알림을 사용하고, 필요하면 새 메서드 `sampling/createMessageStreamed`를 만드는 것입니다. 둘 다 이 SEP과 직교합니다(다만 Claude API와 OpenAI API 같은 추론 API의 스트리밍 API와 비슷하게 결과에 대한 델타 타입을 만들어야 합니다).

### 캐시 친화성 개선

여기에는 두 가지가 필요합니다.

- 캐시 인식 도입
    - SHOULD로 표현한 암시적 캐싱 지침
    - [Claude API에서와 같은](https://docs.claude.com/en/docs/build-with-claude/prompt-caching) 명시적 캐시 지점과 TTL 의미 체계? (더 긴 캐싱을 위한 베타 동작 포함)
        - 장점: *적어도 한 구현자(Anthropic)에게는* 구현하기 쉽습니다.
        - 단점: 다른 구현자가 구현하기 어렵다면 승인받을 가능성이 낮습니다.
    - [OpenAI API에서와 같은](https://platform.openai.com/docs/api-reference/responses/create#responses-create-prompt_cache_key) 명시적 키를 사용하는 “전체 프롬프트” / 프롬프트 접두사 캐시?
        - 장점:
            - 사용자에게 더 간단합니다(공유 접두사가 어디서 끝나는지 생각할 필요가 없음).
            - 캐시 갱신을 암시적으로 지원합니다(어쩌면 하위 트리로도).
        - 단점: 구현하기 더 어렵거나 저장 효율이 더 낮을 수 있습니다.
- 컨텍스트 캐싱을 깨뜨리지 않고 도구를 활성화 / 비활성화하는 allowed_tools 기능 도입
    - 이 기능을 [OpenAI가 한 것과 비슷하게 tool_choice 필드 아래로](https://platform.openai.com/docs/guides/function-calling) 병합하고 싶을 수 있으므로 이 SEP과 관련이 있습니다.

        ```typescript
        interface ToolChoice { // NEW
          mode?: “auto” | "required";
          allowed_tools?: string[]
        }
        ```

### 클라이언트가 에이전트 루프에서 서버의 도구를 직접 호출하도록 허용하기

서버의 관점에서 보면, 이는 도구를 직접 호출하고 후속 샘플링 호출에 도구 결과를 주입할 필요를 없애 줍니다.

MCP 서버는 다음과 같은 전용 도구 정의를 사용하여 샘플링 요청에서 자신의 도구를 허용 목록에 넣기만 하면 됩니다.

```typescript
{
  type: "server-tool"; // MCP tool from same server.
  name: string;
}
```

장점:

- 안전하며, 그 서버의 도구로 제한됩니다.
- mcp-session-id를 전파하면 서버 측 세션 컨텍스트 / 캐싱을 유지하여 활용할 수 있습니다.

### 클라이언트가 에이전트 루프에서 다른 MCP 서버의 도구를 직접 호출하도록 허용하기

이는 앞의 선택지(같은 서버의 도구만 허용)와 비슷해 보이지만, 프로토콜 변경이 필요하지 않으며 클라이언트가 샘플링 지원의 구현 세부 사항으로서 온전히 처리할 수 있습니다.

서버가 아무것도 요청하지 않아도 최종 사용자가 샘플링 요청에 사용할 도구를 다른 어떤 MCP 서버에서든 허용 목록에 넣을 수 있습니다. 예를 들어 클라이언트 UI는 샘플링 승인 흐름의 일부로 도구 선택 UI를 표시하고, 기본적으로 같은 서버의 도구를 자동으로 활성화할 수 있습니다.

장점:

- 기술적으로 명세 변경이 필요하지 않습니다(굳이 한다면 클라이언트가 가진 자유로서 언급).
- [CreateMessageRequest.params.includeContext](https://modelcontextprotocol.io/specification/2025-06-18/schema#createmessagerequest) = thisServer / allServers가 의도했던 의미 체계와 비슷할 수 있습니다.
    - `CreateMessageRequest.params.allowImplicitToolCalls = “none” | “thisServer” | “allServers”`
        (이에 대해 서버에 어떤 제어권이든 주고 싶다고 가정할 때)

단점:

- 개인정보 유출 / 남용의 높은 가능성을 피하기 위해 분류기가 필요할 수 있습니다.
    - 사용자가 실수로 Gmail MCP 도구 사용 / 위임을 승인하면, 서버가 샘플링을 통해 사용자의 비공개 이메일에 접근하게 됩니다.

### 서버가 클라이언트의 도구를 나열하고 호출하도록 허용하기(클라이언트/서버 → p2p)

이제 클라이언트가 서버에서 호출할 수 있는 도구를 노출할 수 있다고 하면 일련의 가능성이 열립니다.

- 클라이언트가 다른 서버의 도구를 “전달”할 수 있습니다(매끄러운 집계를 위해 네임스페이스를 둘 수도 있음).
    - 그러면 서버는 도구 루프의 일부로 이 도구들을 호출할 수 있습니다.
- 클라이언트와 서버라는 의미 체계의 비중이 줄어들기 시작하며, 더 피어 투 피어에 가까운 대칭적인 관계로 들어갑니다.
    - 그 김에 클라이언트도 서버에 샘플링을 요청할 수 있습니다.
    - 프로토콜 계층에서는 대칭이지만 트랜스포트 계층에서는 여전히 방향성이 있습니다(예: HTTP 트랜스포트에서는 POST 요청의 방향이 여전히 중요함).

### 구조화된 출력 사용 사례 단순화하기

샘플링의 주요 사용 사례 중 하나는 주어진 스키마를 따르는 출력을 얻는 것입니다.

예를 들어 [OpenAI의 API](https://platform.openai.com/docs/guides/structured-outputs)에서 이것이 가능합니다.

가장 흔한 우회 방법은 도구를 하나만 제공하고 `tool_choice: "required"`를 설정하는 것입니다. 이렇게 하면 출력이 도구의 입력 스키마를 따르는 입력을 담은 ToolCall임이 보장됩니다.

이 SEP은 이 `"required"` 기반 우회 방법을 가능하게 할 것을 제안하지만, 후속 작업으로 더 명시적이고 단순한 JSON 스키마 지원을 제공하면 좋을 것입니다. 이는 도구 입력에서 허용되지 않는 스키마 타입도 허용하게 됩니다(도구 입력은 프로퍼티가 있는 객체를 요구하므로 적어도 출력의 이름은 골라야 하며, 여기에는 고민과 프롬프트 전략과의 조율이 필요합니다).

```typescript
interface CreateMessageRequest {
  method: “sampling/createMessage”;
  params: {
    messages: SamplingMessage[];
    ...
    format: {
      type: "json_schema",
      "schema": {
        "type": "array",
        "minItems": 5,
        "maxItems": 100
      }
    }
  }
```
