<!-- 원문: https://docs.langchain.com/oss/python/langchain/frontend/declarative-generative-ui | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 선언형 생성형 UI

json-render와 A2UI를 사용해 등록된 컴포넌트 카탈로그로 에이전트 생성 인터페이스를 구성합니다

## 개요

선언형 생성형 UI는 [생성형 UI 스펙트럼](generative-ui-overview.md)의 중간에 있습니다. 에이전트가 구조화된 명세를
내보내면 프런트엔드는 미리 등록한 컴포넌트의 카탈로그로 인터페이스를 구성합니다. 채팅
말풍선에 텍스트 응답을 렌더링하는 대신 에이전트 출력이 **곧** 양식, 카드, 대시보드 같은
UI입니다. 어떤 컴포넌트를 사용할 수 있는지("카탈로그")는 개발자가 정의하고, 에이전트는
이를 유효한 UI 트리로 구성합니다.

카탈로그는 이 접근법을 안전하게 만드는 가드레일입니다. 에이전트는 컴포넌트를 자유롭게
배치하고 결합할 수 있지만 승인된 집합을 벗어날 수 없습니다. 이는 창의성과 예측 가능성
사이에서 균형을 잡습니다. 롱테일이 있는 영역으로, 픽셀 단위의 완벽함 대신 폭넓은 범위를
얻으므로 정확한 제어보다 유용한 것을 보여 주는 것이 더 중요한 부차적인 상호작용, 내부
도구, 대시보드에 적합합니다. 이 페이지는 컴포넌트 카탈로그를 정의하고, AI로 명세를
생성하고, 이를 안전하게 렌더링하는 생성형 UI 프레임워크인 [json-render](https://json-render.dev)를 사용한
선언형 생성형 UI를 다룹니다. (CopilotKit을 통해 통합되는) Google의 A2UI 명세는 아래의
[A2UI](#a2ui-an-alternative-declarative-spec)를 참고하세요.

[대화형 예제(원문 페이지): generative-ui](https://docs.langchain.com/oss/python/langchain/frontend/declarative-generative-ui)

## 이 접근법을 사용할 시점

승인된 컴포넌트 집합 안에 머물면서 완전히 예상하지 못한 레이아웃을 에이전트가 구성할 수
있는, 제품의 롱테일에 선언형 생성형 UI를 사용하세요. 부차적인 상호작용, 내부 도구,
대시보드가 해당합니다. 화면의 트래픽이 많거나 브랜드에 중요하고 정확해야 하면
[제어형 생성형 UI](controlled-generative-ui.md) 쪽으로 이동하세요. 애플리케이션 외부에서 만들어진 인터페이스를
원하면 [개방형 생성형 UI](open-ended-generative-ui.md) 쪽으로 이동하세요.

## 작동 방식

1. **카탈로그 정의하기**: AI가 사용할 수 있는 컴포넌트를 타입이 지정된 props와 함께 선언합니다
2. **AI에 프롬프트 보내기**: 원하는 UI를 자연어로 설명합니다
3. **AI가 명세 생성하기**: 컴포넌트 트리를 설명하는 JSON 문서입니다
4. **안전하게 렌더링하기**: json-render의 `Renderer`가 자체 컴포넌트를 사용해 명세를 렌더링합니다

카탈로그는 가드레일 역할을 합니다. AI는 정의된 컴포넌트만 스키마와 일치하는 props로
사용할 수 있습니다. 출력은 항상 예측 가능하고 안전합니다.

## 컴포넌트 카탈로그 정의하기

카탈로그는 AI가 사용할 수 있는 모든 컴포넌트를 설명합니다. 각 컴포넌트에는 props의 Zod
스키마와, AI가 언제 사용할지 이해하기 위해 읽는 설명이 있습니다.

```ts
import { defineCatalog } from "@json-render/core";
import { schema } from "@json-render/react/schema";
import { z } from "zod";

const catalog = defineCatalog(schema, {
  components: {
    Card: {
      description: "A card container with optional title and padding",
      props: z.object({
        title: z.string().optional(),
        padding: z.enum(["sm", "md", "lg"]).optional(),
      }),
    },
    Stack: {
      description: "Layout children vertically or horizontally with consistent spacing",
      props: z.object({
        direction: z.enum(["vertical", "horizontal"]).optional(),
        gap: z.enum(["sm", "md", "lg"]).optional(),
      }),
    },
    TextInput: {
      description: "A text input field with optional label and placeholder",
      props: z.object({
        label: z.string().optional(),
        placeholder: z.string().optional(),
        type: z.enum(["text", "email", "password", "number", "textarea"]).optional(),
      }),
    },
    Button: {
      description: "A clickable button with label and style variants",
      props: z.object({
        label: z.string(),
        variant: z.enum(["primary", "secondary", "ghost", "link"]).optional(),
        fullWidth: z.boolean().optional(),
      }),
    },
  },
  actions: {},
});
```

!!! tip

    카탈로그의 초점을 분명히 유지하세요. AI가 사용 사례에 필요로 하는 컴포넌트만 포함하세요.
    모든 것을 다 넣는 접근법보다 작은 카탈로그가 더 나은 결과를 만듭니다.

## 컴포넌트 레지스트리 만들기

레지스트리는 카탈로그의 각 컴포넌트를 실제 렌더링 구현에 매핑합니다. `defineRegistry`를
사용하면 카탈로그 props와 컴포넌트 함수 사이에 타입 안전한 바인딩을 얻을 수 있습니다.

```tsx
import { defineRegistry, Renderer, JSONUIProvider } from "@json-render/react";

const { registry } = defineRegistry(catalog, {
  components: {
    Card: ({ props, children }) => (
      <div className="card">
        {props.title && <h2>{props.title}</h2>}
        {children}
      </div>
    ),
    Stack: ({ props, children }) => (
      <div className={`stack stack-${props.direction ?? "vertical"} gap-${props.gap ?? "md"}`}>
        {children}
      </div>
    ),
    TextInput: ({ props }) => (
      <div>
        {props.label && <label>{props.label}</label>}
        <input type={props.type ?? "text"} placeholder={props.placeholder} />
      </div>
    ),
    Button: ({ props }) => (
      <button className={props.variant ?? "primary"}>
        {props.label}
      </button>
    ),
  },
});
```

## 에이전트에 연결하기

에이전트는 구조화된 출력을 사용해 json-render 명세를 반환합니다. 에이전트의 어시스턴트 ID로
`useStream`을 설정한 다음, AI 메시지의 `tool_calls`에서 명세를 추출합니다.

```tsx
import { useStream } from "@langchain/react";
import { AIMessage } from "langchain";

function GenerativeUI() {
  const stream = useStream<typeof myAgent>({
    apiUrl: "http://localhost:2024",
    assistantId: "generative_ui",
  });

  const aiMessage = stream.messages.find(AIMessage.isInstance);
  const rawSpec = aiMessage?.tool_calls?.[0]?.args;

  // ... filter and render (see streaming section below)
}
```

## 점진적으로 스트리밍하고 렌더링하기

스트리밍하는 동안 명세는 점진적으로 만들어집니다. 요소는 한 번에 하나씩 도착하며 처음에는
`type`이나 `props`가 없을 수 있습니다. 완전한 요소만 남도록 필터링하고 `Renderer`에
`loading={true}`를 전달하세요. 그러면 아직 도착하지 않은 자식을 조용히 건너뜁니다. UI는
컴포넌트 단위로 차례차례 만들어집니다.

```tsx
/*
 * Filter the streamed spec to only include elements with valid type/props,
 * enabling progressive rendering as the AI response builds up. Passing
 * loading={true} to the Renderer tells it to skip missing children silently.
 */
const spec = (() => {
  if (!rawSpec?.root || !rawSpec?.elements) return null;
  const rootEl = rawSpec.elements[rawSpec.root];
  if (!rootEl?.type || rootEl?.props == null) return null;

  const safeElements = {};
  for (const [key, el] of Object.entries(rawSpec.elements)) {
    if (el?.type && el?.props != null) {
      safeElements[key] = el;
    }
  }
  return { root: rawSpec.root, elements: safeElements };
})();

return (
  <>
    {spec && (
      <JSONUIProvider registry={registry}>
        <Renderer spec={spec} registry={registry} loading={stream.isLoading} />
      </JSONUIProvider>
    )}
  </>
);
```

!!! note

    `JSONUIProvider`는 json-render의 내부 컨텍스트 제공자(상태, 가시성, 검증, 동작)를
    설정하는 데 필요합니다. `Renderer` 컴포넌트는 반드시 그 안에서 렌더링되어야 합니다.

## 명세 형식

AI 에이전트는 루트 요소를 가리키는 `root` 키와 모든 컴포넌트가 담긴 `elements` 맵이 있는
평평한 JSON 명세를 생성합니다.

```json
{
  "root": "login-card",
  "elements": {
    "login-card": {
      "type": "Card",
      "props": { "title": "Login" },
      "children": ["login-stack"]
    },
    "login-stack": {
      "type": "Stack",
      "props": { "direction": "vertical", "gap": "md" },
      "children": ["email-input", "password-input", "submit-btn"]
    },
    "email-input": {
      "type": "TextInput",
      "props": { "label": "Email", "placeholder": "Enter your email", "type": "email" },
      "children": []
    },
    "password-input": {
      "type": "TextInput",
      "props": { "label": "Password", "placeholder": "Enter your password", "type": "password" },
      "children": []
    },
    "submit-btn": {
      "type": "Button",
      "props": { "label": "Sign In", "variant": "primary", "fullWidth": true },
      "children": []
    }
  }
}
```

각 요소는 자식을 ID로 참조하며, `TextInput`과 `Button` 같은 리프 요소의 `children` 배열은
비어 있습니다.

## A2UI: 또 다른 선언형 명세

json-render는 인터페이스를 선언적으로 설명하는 한 가지 방법입니다. A2UI는 또 다른
방법으로, CopilotKit을 통해 통합되는 Google의 선언형 스트리밍 우선 생성형 UI 명세입니다.
json-render처럼 등록된 컴포넌트로 인터페이스를 구성하므로 에이전트가 정의된 가드레일
안에 머뭅니다. A2UI에는 두 가지 변형이 있습니다.

- **동적 스키마**: 보조 모델이 대화에서 스키마, 데이터, 레이아웃을 포함한 전체
    인터페이스를 생성해 유연성을 최대한 확보합니다.
- **고정 스키마**: 컴포넌트 트리는 프런트엔드에 정의되고 에이전트는 데이터만
    스트리밍하므로 렌더링이 가장 빠르고 예측 가능합니다.

자세한 내용은 CopilotKit의 [A2UI](https://docs.copilotkit.ai/generative-ui/a2ui), [동적 스키마](https://docs.copilotkit.ai/generative-ui/a2ui/dynamic-schema), [고정 스키마](https://docs.copilotkit.ai/generative-ui/a2ui/fixed-schema) 문서를
참고하세요. CopilotKit을 LangGraph 배포에 연결하는 방법은 [CopilotKit](https://docs.langchain.com/oss/python/langchain/frontend/integrations/copilotkit)을
참고하세요.

## 모범 사례

- **컴포넌트 설명을 자세히 작성하기**: AI는 이 설명으로 각 컴포넌트를 언제 사용할지
    이해합니다. 설명이 명확할수록 UI가 더 잘 생성됩니다.
- **렌더링하기 전에 검증하기**: 스트리밍은 부분 데이터를 전달하므로, Renderer에 전달하기
    전에 요소에 유효한 `type`과 null이 아닌 `props`가 있는지 항상 확인하세요.
- **스트리밍을 고려해 설계하기**: 아직 도착하지 않은 자식을 Renderer가 매끄럽게
    처리하도록 스트리밍 중에 `loading={true}`를 전달하세요. 사용자는 전체 응답을 기다리지
    않고 UI가 실시간으로 만들어지는 것을 봅니다.
- **디자인 토큰으로 스타일 지정하기**: 렌더링된 컴포넌트가 밝은 테마와 어두운 테마에
    자동으로 맞춰지도록 CSS 사용자 지정 속성을 사용하세요.
- **JSONUIProvider로 감싸기**: 상태, 가시성, 동작을 위한 json-render의 내부 컨텍스트에
    접근하려면 `Renderer`가 `JSONUIProvider` 안에 있어야 합니다.

## 함께 보기

- [생성형 UI 개요](generative-ui-overview.md)
- [제어형 생성형 UI](controlled-generative-ui.md)
- [개방형 생성형 UI](open-ended-generative-ui.md)
