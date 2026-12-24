<!-- 원문: https://docs.langchain.com/oss/python/langchain/frontend/human-in-the-loop | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 휴먼 인 더 루프

인터럽트 기반의 사람 검토로 승인 워크플로를 추가합니다

모든 에이전트 동작이 감독 없이 실행되어서는 안 됩니다. 에이전트가 이메일을 보내거나,
레코드를 삭제하거나, 금융 거래를 실행하거나, 되돌릴 수 없는 작업을 수행하려 할 때는 먼저
사람이 동작을 검토하고 승인해야 합니다. 휴먼 인 더 루프(HITL) 패턴을 사용하면 에이전트가
실행을 일시 정지하고, 대기 중인 동작을 사용자에게 보여 주고, 명시적인 승인을 받은 뒤에만
재개할 수 있습니다.

HITL은 LangGraph 인터럽트와 체크포인트 위에 만들어졌으므로 일시 정지에 내구성이 있습니다.
사용자가 페이지를 새로 고치거나 검토자가 다른 컴포넌트에서 답하더라도, 에이전트는 전체 실행을
다시 재생하지 않고 실행이 멈춘 바로 그 지점에서 재개합니다.

!!! note

    이 페이지는 기본 일괄 인터럽트 모드를 사용합니다. 호출별 인터럽트(`interrupt_mode="per_call"`)는 [도구 호출마다 한 번씩 일시 정지하기](../human-in-the-loop.md#pause-once-per-tool-call)를 참고하세요.

[대화형 예제(원문 페이지): human-in-the-loop](https://docs.langchain.com/oss/python/langchain/frontend/human-in-the-loop)

## 인터럽트의 작동 방식

LangGraph 에이전트는 클라이언트에 제어권을 넘기는 명시적인 일시 정지 지점인 **인터럽트**를
지원합니다. 에이전트가 인터럽트를 만나면 다음과 같이 진행됩니다.

1. 에이전트가 실행을 멈추고 인터럽트 페이로드를 내보냅니다
2. [`useStream`](https://reference.langchain.com/javascript/langchain-react/index/useStream) 훅이 `stream.interrupt`를 통해 인터럽트를 드러냅니다
3. UI가 승인/거부/편집 옵션이 있는 검토 카드를 렌더링합니다
4. 사용자가 결정을 내립니다
5. 코드가 결정과 함께 `stream.respond()`를 호출합니다
6. 에이전트가 멈춘 지점부터 이어서 진행합니다

프런트엔드 SDK는 인터럽트를 나머지 스레드 상태와 함께 유지하므로 UI는 대화 기록 안, 검토
대기열, 관리자 대시보드, 결정이 내려질 때까지 다음 사용자 동작을 막는 모달 등 적절한 곳
어디에서든 렌더링할 수 있습니다.

## `useStream` 설정하기

[`useStream`](https://reference.langchain.com/javascript/langchain-react/index/useStream)을 휴먼 인 더 루프 에이전트에 연결합니다. 그래프가 인터럽트를 만나면 훅이
`stream.interrupt`에 대기 중인 페이로드를 노출합니다. 값이 설정되어 있는 동안 승인 카드를
렌더링하고, 사용자가 동작을 승인하거나 거부하거나 편집한 뒤 `stream.respond(response)`로
실행을 재개하세요.

!!! info

    코드 예제는 타입 안전한 스트림 상태를 위해 `useStream<typeof myAgent>`를 사용합니다. [Python](overview.md#type-inference) 또는 [JavaScript](https://docs.langchain.com/oss/javascript/langchain/frontend/overview#type-inference) 백엔드의 타입 추론을 참고하세요.

```tsx
import { useStream } from "@langchain/react";

const AGENT_URL = "http://localhost:2024";

export function Chat() {
  const stream = useStream<typeof myAgent>({
    apiUrl: AGENT_URL,
    assistantId: "human_in_the_loop",
  });

  const interrupt = stream.interrupt;

  return (
    <div>
      {stream.messages.map((msg) => (
        <Message key={msg.id} message={msg} />
      ))}
      {interrupt && (
        <ApprovalCard
          interrupt={interrupt}
          onRespond={(response) => stream.respond(response)}
        />
      )}
    </div>
  );
}
```

## 인터럽트 페이로드

에이전트가 일시 정지하면 `stream.interrupt.value`에는 다음 구조의 [HITLRequest](https://reference.langchain.com/python/langchain/agents/middleware/human_in_the_loop/HITLRequest)가
들어 있습니다.

```ts
interface HITLRequest {
  actionRequests: ActionRequest[];
  reviewConfigs: ReviewConfig[];
}

interface ActionRequest {
  name: string;
  args: Record<string, unknown>;
  description?: string;
}

interface ReviewConfig {
  allowedDecisions: ("approve" | "reject" | "edit" | "respond")[];
}
```

| 속성 | 설명 |
| --- | --- |
| `actionRequests` | 에이전트가 수행하려는 대기 중인 동작의 배열 |
| `actionRequests[].name` | 동작 이름(예: `"send_email"`, `"delete_record"`) |
| `actionRequests[].args` | 동작의 구조화된 인수 |
| `actionRequests[].description` | 동작이 하는 일에 대한, 사람이 읽을 수 있는 선택적 설명 |
| `reviewConfigs` | 허용되는 결정을 제어하는 동작별 설정 |
| `reviewConfigs[].allowedDecisions` | 표시할 버튼: `"approve"`, `"reject"`, `"edit"`, `"respond"` |

## 결정 타입

HITL 패턴은 네 가지 결정 타입을 지원합니다.

### 승인

사용자가 동작을 그대로 진행해도 된다고 확인합니다.

```ts
const response: HITLResponse = {
  decisions: [{ type: "approve" }],
};

stream.respond(response);
```

### 거부

사용자가 선택적인 이유와 함께 동작을 거부합니다. 도구는 실행되지 않습니다.

```ts
const response: HITLResponse = {
  decisions: [
    {
      type: "reject",
      message: "The email tone is too aggressive. Do not send it.",
    },
  ],
};

stream.respond(response);
```

!!! note

    동작이 거부되면 에이전트는 거부 이유를 받고 어떻게 진행할지 결정할 수 있습니다. `message`를
    생략하면 백엔드는 도구가 실행되지 않았으며 사용자가 요청하지 않는 한 같은 도구 호출을
    재시도하지 말라고 모델에 알리는 기본 메시지를 사용합니다. 부수 효과가 있는 도구에는
    에이전트가 동작을 포기해야 하는지, 후속 질문을 해야 하는지, 더 안전한 대안을 시도해야
    하는지 알려 주는 명확한 메시지를 전달하세요.

### 편집

사용자가 승인하기 전에 동작의 인수를 수정합니다.

```ts
const response: HITLResponse = {
  decisions: [
    {
      type: "edit",
      editedAction: {
        name: actionRequest.name,
        args: {
          ...actionRequest.args,
          subject: "Updated subject line",
          body: "Revised email body with softer language.",
        },
      },
    },
  ],
};

stream.respond(response);
```

### 응답

사용자가 "사용자에게 묻기" 방식의 도구에 직접 답합니다. `message`가 도구 결과가 되고 도구 자체는 실행되지 않습니다.

```ts
const response: HITLResponse = {
  decisions: [{ type: "respond", message: "Blue." }],
};

stream.respond(response);
```

!!! note

    사용자에게서 정보를 수집하도록 에이전트에 요청하는 `ask_user` 도구처럼, 도구가 의도적으로 사람의 입력을 위한 자리 표시자일 때 `respond` 결정을 사용하세요. `respond` 결정은 성공한 도구 결과로 모델에 반환되므로 제안된 동작을 거부하는 데 사용하지 마세요.

## ApprovalCard 만들기

승인 카드에서 사용하는 결정 연결 코드는 다음과 같습니다. UI는 각 동작을 자체 카드로 나눌 수
있지만, 재개 페이로드는 대기 중인 동작마다 결정이 하나씩 있는 단일 `HITLResponse`입니다.

```tsx
async function approveAll() {
  const resume: HITLResponse = {
    decisions: actionRequests.map(() => ({ type: "approve" })),
  };
  await stream.respond(resume);
}

async function rejectOne(index: number, message: string) {
  const resume: HITLResponse = {
    decisions: actionRequests.map((_, i) =>
      i === index
        ? { type: "reject", message }
        : { type: "reject", message: "Rejected along with other actions" },
    ),
  };
  await stream.respond(resume);
}

async function editOne(index: number, editedArgs: Record<string, unknown>) {
  const originalAction = actionRequests[index];
  const resume: HITLResponse = {
    decisions: actionRequests.map((_, i) =>
      i === index
        ? {
            type: "edit",
            editedAction: { name: originalAction.name, args: editedArgs },
          }
        : { type: "approve" },
    ),
  };
  await stream.respond(resume);
}
```

## 재개 흐름

사용자가 결정을 내린 뒤의 전체 주기는 다음과 같습니다.

1. `stream.respond(hitlResponse)`를 호출합니다
2. [`useStream`](https://reference.langchain.com/javascript/langchain-react/index/useStream) 훅이 결정을 재개 커맨드로 LangGraph 백엔드에 보냅니다
3. 에이전트가 `HITLResponse`를 받아 실행을 계속합니다. `decisions`의 각 항목은 다음 중
    하나일 수 있습니다.

    - `{ type: "approve" }`: 에이전트가 동작을 계속 실행합니다
    - `{ type: "reject", message }`: 도구가 실행되지 않고, 에이전트가 다음 단계를 결정하기 전에 거부 메시지를 받습니다
    - `{ type: "edit", editedAction }`: 에이전트가 편집된 인수로 도구를 실행합니다
    - `{ type: "respond", message }`: 도구를 실행하지 않고 사람의 메시지를 도구 결과로 직접 반환합니다

4. `stream.interrupt`는 답하는 즉시 비워지며, 재개된 실행이 실패하면 다시
    표시됩니다

!!! tip

    하나의 에이전트 실행에서 여러 HITL 체크포인트를 연결할 수 있습니다. 예를 들어 에이전트가
    검색에 대한 승인을 요청한 다음, 결과를 담은 이메일을 보내기 전에 다시 요청할 수 있습니다.
    각 인터럽트는 독립적으로 처리됩니다.

## 대기 중인 여러 동작 처리하기

에이전트가 여러 동작을 한꺼번에 수행하려 하면 인터럽트에 `actionRequests`가 여러 개 있을 수
있습니다. 각각 카드를 렌더링하고 재개하기 전에 모든 결정을 모으세요.

```tsx
function MultiActionReview({
  interrupt,
  onRespond,
}: {
  interrupt: { value: HITLRequest };
  onRespond: (response: HITLResponse) => void;
}) {
  const [decisions, setDecisions] = useState<Record<number, HITLResponse["decisions"][number]>>({});
  const request = interrupt.value;

  const allDecided =
    Object.keys(decisions).length === request.actionRequests.length;

  return (
    <div className="space-y-4">
      {request.actionRequests.map((action, i) => (
        <SingleActionCard
          key={i}
          action={action}
          config={request.reviewConfigs[i]}
          onDecide={(response) =>
            setDecisions((prev) => ({ ...prev, [i]: response }))
          }
        />
      ))}
      {allDecided && (
        <button
          className="rounded bg-green-600 px-4 py-2 text-white"
          onClick={() =>
            onRespond({
              decisions: request.actionRequests.map((_, i) => decisions[i]),
            })
          }
        >
          Submit All Decisions
        </button>
      )}
    </div>
  );
}
```

`MultiActionReview`는 여러 동작을 나열하는 인터럽트 하나에 답합니다. 병렬 승인처럼 실행이
같은 체크포인트의 여러 인터럽트에서 일시 정지하면, 인터럽트 ID를 키로 사용하는
`stream.respondAll`로 한 번의 실행에서 답하세요. `respond`로 하나씩 답하면 작동하지
않습니다. 첫 번째 답이 실행을 시작하고 나머지는 재개할 대상이 남지 않기 때문입니다.

## 사용자 지정 인터럽트 양식

[재개 흐름](#the-resume-flow)은 도구를 범용 승인 / 거부 / 편집 / 응답 카드로 감싸는
`humanInTheLoopMiddleware`를 사용합니다. 때로는 한 벌의 버튼으로 충분하지 않습니다.
항공편 예약, 환불 승인, 소셜 게시물 검토에는 각각 고유한 필드, 검증, 문구가 있는 *서로 다른*
양식이 필요합니다. 이런 경우 **도구 안에서** `interrupt()`를 발생시키고 UI가 렌더링할 정확한
양식을 페이로드가 설명하게 하세요. 각 도구는 완전히 다른 인터페이스를 보여 줄 수 있습니다.

[대화형 예제(원문 페이지): hitl-interrupt-forms](https://docs.langchain.com/oss/python/langchain/frontend/human-in-the-loop)

### 인터럽트 페이로드에 양식 설명하기

`interrupt()`는 JSON으로 직렬화할 수 있는 모든 값을 받으므로, 프런트엔드가 렌더링할 줄 아는
"카드"를 제공할 수 있습니다. 예를 들어 양식 타입, 제목, 사람이 검토하는 컨텍스트, 수집할
필드를 담을 수 있습니다. `interrupt()`는 입력 타입과 반환 타입에 대해 제네릭이므로
(`interrupt<I, R>(value: I): R`) 보내는 카드(`InterruptCard`)와 사용자가 답하는
값(`ReviewDecision`)에 모두 타입을 지정할 수 있습니다. 프런트엔드가 임포트해 동기화된 상태를
유지할 수 있도록 이 타입을 내보내세요.

```ts
import { createAgent, tool } from "langchain";
import { interrupt } from "@langchain/langgraph";
import { z } from "zod";

export interface FormField {
  name: string;
  label: string;
  type: "select" | "checkbox" | "textarea" | "currency";
  options?: string[];
  default?: unknown;
}

/** What the user resolves the interrupt with. */
export interface ReviewDecision {
  approved: boolean;
  /** Edited / collected form values the tool should act on. */
  values?: Record<string, unknown>;
}

/** The form spec ("card") an interrupt hands to the frontend. */
export interface InterruptCard {
  formType: "flight-booking" | "refund-approval" | "content-review";
  tool: string;
  title: string;
  context: Record<string, unknown>;
  fields: FormField[];
  /** Populated by the frontend when it commits the resolved card to state. */
  resolved?: boolean;
  decision?: ReviewDecision;
}

const bookFlight = tool(
  async ({ origin, destination, date, passengers }) => {
    // Pause the tool and hand the frontend a typed form spec; the typed return
    // is whatever the UI resolves the interrupt with.
    const decision = interrupt<InterruptCard, ReviewDecision>({
      formType: "flight-booking",
      tool: "book_flight",
      title: "Confirm flight booking",
      context: { origin, destination, date, passengers },
      fields: [
        {
          name: "seatClass",
          label: "Seat class",
          type: "select",
          options: ["Economy", "Premium Economy", "Business"],
          default: "Economy",
        },
        { name: "insurance", label: "Add trip insurance", type: "checkbox", default: false },
      ],
    });

    if (!decision.approved) {
      return `Booking cancelled. No flight from ${origin} to ${destination} was reserved.`;
    }

    // Run the real (possibly slow) work with the values the human confirmed.
    const seatClass = String(decision.values?.seatClass ?? "Economy");
    return `Flight booked from ${origin} to ${destination} in ${seatClass}.`;
  },
  {
    name: "book_flight",
    description: "Book a flight. Requires human confirmation of trip details.",
    schema: z.object({
      origin: z.string(),
      destination: z.string(),
      date: z.string(),
      passengers: z.number().int().min(1),
    }),
  },
);
```

프런트엔드가 구분해 알맞은 양식을 렌더링할 수 있도록 각 도구에 고유한 `formType`(예:
`"refund-approval"`, `"content-review"`)을 지정하세요.

### 도구마다 다른 양식 렌더링하기

클라이언트에서 카드는 `stream.interrupt.value`로 도착합니다. 양식과 페이로드가 동기화된
상태를 유지하도록 에이전트 모듈에서 `InterruptCard`와 `ReviewDecision` 타입을 임포트하고,
`formType`으로 분기해 알맞은 양식을 고르고, `fields`를 입력 요소에 전달하세요.

```tsx
import { useStream } from "@langchain/react";
import type { InterruptCard, ReviewDecision } from "./agent";

function Chat() {
  const stream = useStream<typeof myAgent>({
    apiUrl: AGENT_URL,
    assistantId: "hitl_interrupt_forms",
  });

  const card = stream.interrupt?.value as InterruptCard | undefined;

  return (
    <div>
      {stream.messages.map((msg) => (
        <Message key={msg.id} message={msg} />
      ))}
      {card && <InterruptForm card={card} onResolve={handleResolve} />}
    </div>
  );
}

// `InterruptForm` renders a flight / refund / content card based on
// `card.formType`, collects `card.fields`, and calls `onResolve` with the
// user's decision and edited values.
```

### `respond(decision, { update })`로 카드를 화면에 유지하기

일반 인터럽트에 답하면 인터럽트가 비워지는 순간 카드가 사라지고 도구 결과만 돌아옵니다.
그러면 풍부한 검토 카드가 실행 도중에 사라지게 됩니다. 카드를 화면에 유지하려면
[`useStream`](https://reference.langchain.com/javascript/langchain-react/index/useStream)의 `respond`를 사용해 인터럽트에 답하는 **동시에** *같은* 슈퍼스텝에서
카드를 담은 메시지를 상태에 커밋하세요.

```tsx
import { AIMessage } from "langchain";

function handleResolve(decision: ReviewDecision) {
  // Snapshot the card with the decision baked in so it renders read-only.
  const resolvedCard = { ...card, resolved: true, decision };
  const cardMessage = new AIMessage({
    content: `Review ${decision.approved ? "approved" : "declined"}.`,
    response_metadata: { cards: resolvedCard },
  });

  // Resume the interrupt AND push the card into state atomically. Maps to
  // LangGraph's `Command(resume, update)`: one checkpoint, no extra state write.
  stream.respond(decision, { update: { messages: [cardMessage] } });
}
```

`respond(response, { update })`는 LangGraph의 `Command(update=...)`처럼 답과 같은 스텝에서
`update`를 적용하므로, 별도의 상태 쓰기 없이 하나의 체크포인트가 둘 다 담습니다. 답한
인터럽트는 즉시 숨겨지고, 카드 메시지는 (느릴 수 있는) 도구가 실행되기 전에 재개된 실행이
스트리밍하는 첫 번째 상태와 함께 도착합니다. 메시지에서 다시 읽어 답변이 완료된 카드를
렌더링하세요.

```tsx
{stream.messages.map((msg) => {
  const card = (msg.response_metadata as { cards?: InterruptCard })?.cards;
  if (card) return <InterruptForm key={msg.id} card={card} readOnly />;
  return <Message key={msg.id} message={msg} />;
})}
```

!!! tip

    답변이 완료된 카드는 메시지 이력에 있으므로 새로 고침해도 유지되고 스레드를 읽는 모든
    컴포넌트에 보입니다. 사람의 결정은 일시적인 UI 상태에 그치지 않고 내구성 있는 대화 기록의
    일부가 됩니다.

## 모범 사례

HITL 워크플로를 구현할 때 다음 지침을 염두에 두세요.

- **명확한 컨텍스트 보여 주기**. 에이전트가 *무엇을* *왜* 하려는지 항상 표시하세요. 동작
    설명과 전체 인수를 포함하세요.
- **승인을 가장 쉬운 경로로 만들기**. 동작이 올바르게 보이면 클릭 한 번으로 승인할 수
    있어야 합니다. 여러 단계의 흐름은 거부/편집에만 사용하세요.
- **편집된 인수 검증하기**. 사용자가 동작 인수를 편집하면 보내기 전에 JSON 구조를
    검증하세요. 형식이 잘못된 입력에는 인라인 오류를 표시하세요.
- **인터럽트 상태 유지하기**. 사용자가 페이지를 새로 고쳐도 인터럽트가 계속 보여야 합니다.
    [`useStream`](https://reference.langchain.com/javascript/langchain-react/index/useStream)은 스레드의 체크포인트를 통해 이를 처리합니다.
- **모든 결정 기록하기**. 감사 추적을 위해 모든 승인/거부/편집 결정을 타임스탬프 및 결정을
    내린 사용자와 함께 기록하세요.
- **타임아웃을 신중하게 설정하기**. 오래 실행되는 에이전트가 사람의 검토 때문에 무기한
    막혀서는 안 됩니다. 에이전트가 얼마나 기다리고 있는지 보여 주는 것을 고려하세요.
