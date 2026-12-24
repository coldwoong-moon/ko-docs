<!-- 원문: https://docs.langchain.com/oss/python/langchain/frontend/structured-output | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 구조화된 출력

구조화된 에이전트 응답을 일반 텍스트 대신 사용자 지정 UI 컴포넌트로 렌더링합니다

구조화된 출력을 사용하면 에이전트가 일반 텍스트 대신 타입이 지정되고 기계가 읽을 수 있는 데이터를 반환할 수 있습니다. 하나의 문자열을 렌더링하는 대신 카드, 표, 차트, 단계별 설명, 도메인별 렌더러 등 어떤 UI에든 매핑할 수 있는 구조화된 객체를 얻습니다.

[대화형 예제(원문 페이지): structured-output-latex](https://docs.langchain.com/oss/python/langchain/frontend/structured-output)

## 구조화된 출력이란?

에이전트는 자유 형식의 텍스트 응답을 반환하는 대신 도구 호출을 사용해 미리 정의된 스키마를 따르는 구조화된 객체를 반환합니다. 이를 통해 다음을 얻을 수 있습니다.

- **타입 안전한 데이터**: 응답을 알려진 TypeScript 타입으로 파싱합니다
- **정밀한 렌더링 제어**: 각 필드를 자체 UI 방식으로 렌더링합니다
- **일관된 형식**: 기반 모델과 관계없이 모든 응답이 같은 구조를 따릅니다

에이전트는 인수에 응답 데이터가 담긴 "구조화된 출력" 도구를 호출해 이를 수행합니다. 도구 자체는 어떤 로직도 실행하지 않으며 순전히 타입이 지정된 데이터를 반환하기 위한 수단입니다.

## 사용 사례

- **제품 비교**: 기능 표, 장단점 목록, 평점
- **데이터 분석**: 지표, 세부 내역, 주요 내용이 있는 요약
- **단계별 안내**: 설명과 코드 조각이 있는 순서 있는 지침
- **요리법**: 재료, 단계, 시간, 영양 정보
- **수학과 과학**: LaTeX로 렌더링된 공식, 단계별 유도 과정
- **여행 계획**: 날짜, 장소, 예상 비용이 있는 일정

## 스키마 정의하기

에이전트가 반환하는 구조화된 데이터의 TypeScript 타입을 정의합니다. 이 스키마의 형태가 UI를 렌더링하는 방식을 결정합니다.

다음은 포함된 데모에서 사용하는 수학 풀이 스키마입니다.

```ts
interface MathSolution {
  problem: string; // The original math problem
  steps: {
    explanation: string;
    latex: string; // Optional display math for this step
  }[]; // Step-by-step derivation
  finalAnswer: string; // Plain-text final answer
  finalAnswerLatex: string; // LaTeX representation of the final answer
}
```

스키마는 무엇이든 될 수 있습니다. 이 패턴은 형태와 관계없이 같은 방식으로 작동합니다.

## 메시지에서 구조화된 출력 추출하기

구조화된 출력은 마지막 `AIMessage`의 `tool_calls` 배열에 있습니다. AI 메시지를 찾고 첫 번째 도구 호출의 인수에 접근해 추출합니다.

```ts
import { AIMessage } from "langchain";

function extractStructuredOutput<T>(messages: any[]): T | null {
  const aiMessage = messages.find(AIMessage.isInstance);
  const toolCall = aiMessage?.tool_calls?.[0];
  if (!toolCall) return null;

  return toolCall.args as T;
}
```

!!! note

    구조화된 출력 도구 호출의 `args`는 에이전트가 스트리밍을 마칠 때까지 채워지지 않을 수 있습니다. 스트리밍하는 동안 `args`는 일부만 채워지거나 undefined일 수 있습니다. 렌더링하기 전에 항상 완전한지 확인하세요.

## `useStream` 설정하기

[`useStream`](https://reference.langchain.com/javascript/langchain-react/index/useStream)을 구조화된 출력 에이전트에 연결한 다음, `stream.messages`를 읽고 최신
[`AIMessage`](https://reference.langchain.com/python/langchain-core/messages/ai/AIMessage) 도구 호출에서 타입이 지정된 페이로드를 추출합니다. `args`가 완전해지면
사용자 지정 UI를 렌더링하고, `stream.isLoading`이 true인 동안에는 로딩 상태를 보여 주고(도구
인수가 점진적으로 스트리밍될 수 있습니다), 다음 프롬프트를 보내려면 `stream.submit()`을
사용하세요.

!!! info

    코드 예제는 타입 안전한 스트림 상태를 위해 `useStream<typeof myAgent>`를 사용합니다. [Python](overview.md#type-inference) 또는 [JavaScript](https://docs.langchain.com/oss/javascript/langchain/frontend/overview#type-inference) 백엔드의 타입 추론을 참고하세요.

```tsx
import { useStream } from "@langchain/react";
import { AIMessage } from "langchain";

function MathSolutionChat() {
  const stream = useStream<typeof myAgent>({
    apiUrl: "http://localhost:2024",
    assistantId: "structured_output_latex",
  });

  const solution = extractStructuredOutput<MathSolution>(stream.messages);

  return (
    <div>
      {!solution && !stream.isLoading && (
        <PromptInput onSubmit={(text) =>
          stream.submit({ messages: [{ type: "human", content: text }] })
        } />
      )}
      {stream.isLoading && <LoadingIndicator />}
      {solution && <SolutionCard solution={solution} />}
    </div>
  );
}
```

## 구조화된 데이터 렌더링하기

타입이 지정된 객체를 얻으면 각 필드를 알맞은 UI 요소에 매핑하는 컴포넌트를 만듭니다. 구조화된
데이터를 목적에 맞게 만든 인터페이스로 바꾸는 것, 이것이 이 패턴의
핵심입니다.

```tsx
function LatexBlock({ latex }: { latex: string }) {
  return <div className="latex-block">{latex}</div>; // Render with KaTeX or MathJax.
}

function SolutionCard({ solution }: { solution: MathSolution }) {
  return (
    <div className="solution-card">
      <h3>{solution.problem}</h3>
      <ol>
        {solution.steps.map((step, i) => (
          <li key={i}>
            <span>{step.explanation}</span>
            {step.latex && <LatexBlock latex={step.latex} />}
          </li>
        ))}
      </ol>
      <strong>{solution.finalAnswer}</strong>
      {solution.finalAnswerLatex && <LatexBlock latex={solution.finalAnswerLatex} />}
    </div>
  );
}
```

## 부분적인 스트리밍 데이터 처리하기

스트리밍하는 동안 도구 호출 인수는 불완전한 JSON일 수 있습니다. 추출 로직에서 이에 대비합니다.

```ts
function extractStructuredOutput<T>(
  messages: any[],
  requiredFields: string[] = [],
): T | null {
  const aiMessages = messages.filter(AIMessage.isInstance);
  if (aiMessages.length === 0) return null;

  const lastAI = aiMessages[aiMessages.length - 1];
  const toolCall = lastAI.tool_calls?.[0];
  if (!toolCall?.args) return null;

  const args = toolCall.args as Record<string, unknown>;
  const hasRequired = requiredFields.every(
    (field) => args[field] !== undefined
  );

  if (requiredFields.length > 0 && !hasRequired) return null;
  return args as T;
}
```

렌더링하기 전에 중요한 필드가 채워질 때까지 기다리려면 `requiredFields` 매개변수를 사용합니다.

```ts
const solution = extractStructuredOutput<MathSolution>(stream.messages, [
  "problem",
  "steps",
  "finalAnswer",
]);
```

## 스트리밍 중에 점진적으로 렌더링하기

전체 구조화된 출력을 기다리지 말고 필드가 도착하는 대로 렌더링하세요. 에이전트가 아직 생성하는 동안에도 사용자가 즉각적인 피드백을 받습니다.

```tsx
function ProgressiveSolutionCard({ messages }: { messages: any[] }) {
  const partial = extractStructuredOutput<Partial<MathSolution>>(messages);
  if (!partial) return null;

  return (
    <div className="solution-card">
      {partial.problem && <h3>{partial.problem}</h3>}

      {partial.steps && partial.steps.length > 0 && (
        <div className="solution-steps">
          <h4>Steps</h4>
          {partial.steps.map((step, i) => (
            <div key={i} className="step">
              <div className="step-number">Step {i + 1}</div>
              <p>{step.explanation}</p>
              {step.latex && <LatexBlock latex={step.latex} />}
            </div>
          ))}
        </div>
      )}

      {partial.finalAnswer && <strong>{partial.finalAnswer}</strong>}
    </div>
  );
}
```

!!! tip

    점진적 렌더링은 문제, 유도 단계, 최종 답변처럼 스키마에 위에서 아래로 이어지는 자연스러운
    순서가 있을 때 잘 작동합니다. 에이전트는 일반적으로 스키마 순서대로 필드를 생성하므로 UI가
    자연스럽게 채워집니다.

## 모범 사례

- **렌더링하기 전에 검증하기**: 스트리밍이 부분 데이터를 전달할 수 있으므로 렌더링하기 전에 필수 필드가 있는지 항상 확인하세요
- **범용 추출 함수 사용하기**: 여러 스키마에서 작동하도록 추출 로직을 타입과 필수 필드로 매개변수화하세요
- **점진적으로 렌더링하기**: 완전한 객체를 기다리지 말고 필드가 도착하는 대로 보여 주어 사용자가 즉각적인 피드백을 받게 하세요
- **폴백 표현 제공하기**: 필드가 풍부한 렌더링(LaTeX, Markdown, 차트)을 지원하면 폴백으로 일반 텍스트 표현도 스키마에 포함하세요
- **가능하면 스키마를 평평하게 유지하기**: 깊이 중첩된 스키마는 점진적으로 렌더링하기 더 어렵고 부분 스트리밍 중에 깨지기 쉽습니다
- **UI를 데이터에 맞추기**: 각 필드 타입을 가장 잘 나타내는 렌더링 전략을 선택하세요(배열은 표, 중첩 객체는 카드, 상태 필드는 배지)
