<!-- 원문: https://docs.langchain.com/oss/python/langchain/frontend/reasoning-tokens | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 추론 토큰

모델의 사고와 추론 과정을 접을 수 있는 블록에 표시합니다

추론 토큰은 OpenAI의 GPT-5나 확장된 사고를 사용하는 Anthropic의 Claude 같은 고급 모델의 내부 사고 과정을 드러냅니다. 이러한 모델은 추론을 최종 답변과 분리하는 구조화된 콘텐츠 블록을 만들므로, 모델이 *어떻게* 응답에 도달했는지 보여 주는 UI를 만들 수 있습니다.

[대화형 예제(원문 페이지): reasoning-tokens](https://docs.langchain.com/oss/python/langchain/frontend/reasoning-tokens)

## 추론 토큰이란?

추론 역량이 있는 모델은 프롬프트를 처리할 때 서로 다른 두 가지 타입의 콘텐츠를 생성합니다.

1. **추론 블록**: 모델의 내부 사고의 연쇄(chain-of-thought), 문제 분해, 단계별 분석
2. **텍스트 블록**: 사용자에게 보여 주는 다듬어진 최종 응답

이들은 `AIMessage` 안에 타입이 지정된 콘텐츠 블록으로 전달되며 `contentBlocks` 속성으로 접근할 수 있습니다.

```ts
// Reasoning block
{ type: "reasoning", reasoning: "Let me think about this step by step..." }

// Text block
{ type: "text", text: "The answer is 42." }
```

!!! note

    모든 모델이 추론 토큰을 만드는 것은 아닙니다. 이 패턴은 확장된 사고나 사고의 연쇄 출력을 지원하는 모델에만 적용됩니다. 표준 채팅 모델은 텍스트 블록만 반환합니다.

## 사용 사례

- **투명성**: 사용자에게 모델의 추론 과정을 보여 주어 답변에 대한 신뢰를 쌓습니다
- **디버깅**: 모델의 사고 과정을 살펴보고 어디에서 잘못되는지 찾습니다
- **교육 도구**: AI가 질문에 접근하는 방식을 보여 주어 학생에게 문제 해결을 가르칩니다
- **의사 결정 지원**: 도메인 전문가가 권장 사항의 근거가 되는 추론을 검증하게 합니다
- **품질 보증**: 규제 산업에서 규정 준수를 위해 추론 과정을 감사합니다

## 추론 블록과 텍스트 블록 추출하기

`AIMessage`의 `contentBlocks` 배열에는 모든 블록이 생성된 순서대로 들어 있습니다. `type`으로 필터링해 추론과 텍스트를 분리합니다.

```ts
import { AIMessage } from "langchain";

function extractBlocks(msg: AIMessage) {
  const reasoningBlocks = msg.contentBlocks
    .filter((b) => b.type === "reasoning")
    .map((b) => b.reasoning);

  const textBlocks = msg.contentBlocks
    .filter((b) => b.type === "text")
    .map((b) => b.text);

  return {
    reasoning: reasoningBlocks.join(""),
    text: textBlocks.join(""),
  };
}
```

하나의 메시지에 추론 블록이 여러 개 있을 수 있습니다(예: 모델이 추론을 멈추고 부분 텍스트를 만든 다음 다시 추론하는 경우). 이들을 이어 붙이면 전체 사고 과정을 얻을 수 있습니다.

## `useStream`에서 메시지 접근하기

[`useStream`](https://reference.langchain.com/javascript/langchain-react/index/useStream)을 추론할 수 있는 에이전트에 연결하고 채팅 UI에서 `stream.messages`를
순회합니다. `HumanMessage.isInstance`와 `AIMessage.isInstance`로 분기한 다음, 각 어시스턴트
메시지를 `contentBlocks`를 읽어 추론과 텍스트를 분리하는 컴포넌트에 전달하세요. 토큰이
도착할 때 사고 블록이 업데이트되도록 `stream.isLoading`이 true인 동안 마지막 메시지에
`isStreaming`을 설정하세요.

!!! info

    코드 예제는 타입 안전한 스트림 상태를 위해 `useStream<typeof myAgent>`를 사용합니다. [Python](overview.md#type-inference) 또는 [JavaScript](https://docs.langchain.com/oss/javascript/langchain/frontend/overview#type-inference) 백엔드의 타입 추론을 참고하세요.

```tsx
import { useStream } from "@langchain/react";
import { AIMessage, HumanMessage } from "langchain";

function Chat() {
  const stream = useStream<typeof myAgent>({
    apiUrl: "http://localhost:2024",
    assistantId: "reasoning",
  });

  return (
    <div className="messages">
      {stream.messages.map((msg, i) => {
        if (HumanMessage.isInstance(msg)) {
          return <HumanBubble key={i} text={msg.text} />;
        }
        if (AIMessage.isInstance(msg)) {
          return (
            <AIResponse
              key={i}
              message={msg}
              isStreaming={stream.isLoading && i === stream.messages.length - 1}
            />
          );
        }
        return null;
      })}
    </div>
  );
}
```

## ThinkingBubble 컴포넌트 만들기

`ThinkingBubble`은 추론 토큰을 시각적으로 구분되는 접을 수 있는 컨테이너에 보여 줍니다. 사용자는 이를 펼쳐 전체 사고 과정을 보거나 접어서 최종 답변에 집중할 수 있습니다.

```tsx
import { useState } from "react";

function ThinkingBubble({
  reasoning,
  isStreaming,
}: {
  reasoning: string;
  isStreaming: boolean;
}) {
  const [isExpanded, setIsExpanded] = useState(false);

  const charCount = reasoning.length;
  const previewLength = 120;
  const preview =
    reasoning.length > previewLength
      ? reasoning.slice(0, previewLength) + "..."
      : reasoning;

  return (
    <div className="thinking-bubble">
      <button
        className="thinking-header"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <span className="thinking-icon">
          {isStreaming ? (
            <span className="thinking-spinner" />
          ) : (
            "💭"
          )}
        </span>
        <span className="thinking-label">
          {isStreaming ? "Thinking..." : `Thought process (${charCount} chars)`}
        </span>
        <span className={`chevron ${isExpanded ? "expanded" : ""}`}>▶</span>
      </button>

      {isExpanded && (
        <div className="thinking-content">
          <pre>{reasoning}</pre>
        </div>
      )}

      {!isExpanded && !isStreaming && (
        <div className="thinking-preview">{preview}</div>
      )}
    </div>
  );
}
```

## 전체 AI 응답 렌더링하기

`ThinkingBubble`과 표준 텍스트 말풍선을 하나의 `AIResponse` 컴포넌트로 결합합니다.

```tsx
function AIResponse({
  message,
  isStreaming,
}: {
  message: AIMessage;
  isStreaming: boolean;
}) {
  const reasoningBlocks = message.contentBlocks
    .filter((b) => b.type === "reasoning")
    .map((b) => b.reasoning)
    .join("");

  const textBlocks = message.contentBlocks
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("");

  const hasReasoning = reasoningBlocks.length > 0;
  const hasText = textBlocks.length > 0;

  const isReasoningPhase = isStreaming && !hasText;
  const isTextPhase = isStreaming && hasText;

  return (
    <div className="ai-response">
      {hasReasoning && (
        <ThinkingBubble
          reasoning={reasoningBlocks}
          isStreaming={isReasoningPhase}
        />
      )}
      {hasText && (
        <div className="ai-text-bubble">
          <p>{textBlocks}</p>
          {isTextPhase && <span className="cursor-blink">▊</span>}
        </div>
      )}
    </div>
  );
}
```

## 예외적인 경우 처리하기

### 추론이 없는 메시지

모든 AI 메시지에 추론 블록이 있는 것은 아닙니다. `contentBlocks`에 텍스트 블록만 있으면 ThinkingBubble 없이 표준 메시지 말풍선을 렌더링하세요.

### 빈 추론 블록

일부 모델은 자리 표시자로 빈 추론 블록을 만듭니다. 이를 걸러냅니다.

```ts
const meaningfulReasoning = message.contentBlocks
  .filter((b) => b.type === "reasoning" && b.reasoning.trim().length > 0);
```

### 여러 번 반복되는 추론-텍스트 주기

하나의 메시지에서 추론 블록과 텍스트 블록이 번갈아 나올 수 있습니다. 이 교차 순서를 유지해야 하면 타입별로 묶지 말고 `contentBlocks`를 순서대로 순회합니다.

```ts
message.contentBlocks.forEach((block) => {
  if (block.type === "reasoning") {
    // Render ThinkingBubble
  } else if (block.type === "text") {
    // Render text paragraph
  }
});
```

## 모범 사례

- **기본적으로 접어 두기**: 추론은 기본으로 보여 주지 말고 필요할 때 보여 주세요
- **문자 수 보여 주기**: 응답에 얼마나 많은 사고가 들어갔는지 사용자가 빠르게 파악할 수 있습니다
- **시각적으로 구분하기**: 추론을 실제 답변과 혼동하지 않도록 구별되는 색상, 테두리, 배경을 사용하세요
- **전환에 애니메이션 적용하기**: 매끄러운 펼치기/접기 애니메이션은 체감 품질을 높입니다
- **접근성 고려하기**: 토글 버튼에 적절한 ARIA 어트리뷰트(`aria-expanded`, `aria-controls`)를 사용하세요
- **미리 보기에서 잘라 보여 주기**: 접혀 있을 때 추론의 짧은 미리 보기를 보여 주어 사용자가 펼칠지 결정할 수 있게 하세요
