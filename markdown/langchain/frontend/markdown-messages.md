<!-- 원문: https://docs.langchain.com/oss/python/langchain/frontend/markdown-messages | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 마크다운 메시지

스트리밍을 제대로 지원하면서 LLM 응답을 서식 있는 마크다운으로 렌더링합니다

LLM은 제목, 목록, 코드 블록, 표, 인라인 서식을 포함한 마크다운 형식의 텍스트를 자연스럽게
만들어 냅니다. 이 콘텐츠를 일반 텍스트로 렌더링하면 모델이 제공하는 구조를 낭비하게 됩니다.
이 패턴은 에이전트에서 스트리밍되는 마크다운을 React 앱에서 실시간으로 파싱하고 렌더링하는
방법을 보여 줍니다.

[대화형 예제(원문 페이지): markdown-messages](https://docs.langchain.com/oss/python/langchain/frontend/markdown-messages)

## 마크다운 렌더링의 작동 방식

렌더링 파이프라인은 세 단계로 이루어집니다.

1. **수신:** [`useStream`](https://reference.langchain.com/javascript/langchain-react/index/useStream)은 스트리밍된 텍스트를 각 AI 메시지의 `msg.text`에 누적하며,
    새 토큰이 도착하면 반응형으로 업데이트합니다.
2. **파싱:** 마크다운 파서가 원시 텍스트를 HTML(또는 React 요소 트리)로 변환합니다.
    업데이트마다 실행되지만 채팅 길이의 콘텐츠에는 충분히 빠릅니다(5 KB 메시지에
    5ms 미만).
3. **렌더링:** React가 가상 DOM 비교를 사용해 파싱된 출력을 DOM에
    렌더링합니다.

## `useStream` 설정하기

마크다운 패턴은 특별한 설정이 없는 간단한 채팅 에이전트를 사용합니다.
에이전트 URL과 어시스턴트 ID로 [`useStream`](https://reference.langchain.com/javascript/langchain-react/index/useStream)을 연결하세요.

!!! info

    코드 예제는 타입 안전한 스트림 상태를 위해 `useStream<typeof myAgent>`를 사용합니다. [Python](overview.md#type-inference) 또는 [JavaScript](https://docs.langchain.com/oss/javascript/langchain/frontend/overview#type-inference) 백엔드의 타입 추론을 참고하세요.

```tsx
import { useStream } from "@langchain/react";
import { AIMessage, HumanMessage } from "langchain";

const AGENT_URL = "http://localhost:2024";

export function Chat() {
  const stream = useStream<typeof myAgent>({
    apiUrl: AGENT_URL,
    assistantId: "simple_agent",
  });

  return (
    <div>
      {stream.messages.map((msg) => {
        if (AIMessage.isInstance(msg)) {
          return <Markdown key={msg.id}>{msg.text}</Markdown>;
        }
        if (HumanMessage.isInstance(msg)) {
          return <p key={msg.id}>{msg.text}</p>;
        }
      })}
    </div>
  );
}
```

## 마크다운 라이브러리 선택하기

`remark-gfm` 플러그인과 함께 `react-markdown`을 사용하세요. `react-markdown`은 마크다운을
React 요소로 직접 변환하므로 출력이 `dangerouslySetInnerHTML` 없이 가상 DOM 비교를 거치며
HTML 정제가 필요 없습니다. `remark-gfm`은 GitHub Flavored Markdown을 추가합니다.

## Markdown 컴포넌트 만들기

```tsx
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export function Markdown({ children }: { children: string }) {
  return (
    <div className="markdown-content">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>
        {children}
      </ReactMarkdown>
    </div>
  );
}
```

## HTML 출력 정제하기

대신 `marked`와 `dangerouslySetInnerHTML`을 사용하는 등 파싱된 마크다운을 원시 HTML로
렌더링한다면, 크로스 사이트 스크립팅(XSS)을 막기 위해 반드시 출력을 정제해야 합니다. LLM
응답에는 마크다운 파서가 실행 가능한 HTML로 바꿀 수 있는 마크업을 포함해 임의의 텍스트가
들어 있을 수 있습니다.

`dompurify`를 사용해 위험한 요소를 제거합니다.

```ts
import DOMPurify from "dompurify";

const safeHtml = DOMPurify.sanitize(rawHtml);
```

DOMPurify는 제목, 목록, 코드 블록, 표, 링크 같은 안전한 마크다운 출력을 유지하면서
`<script>` 태그, `onclick` 어트리뷰트, `javascript:` URL, 기타 XSS 벡터를 제거합니다.

!!! note

    React의 `react-markdown`은 React 요소를 직접 만들고 원시 HTML을 주입하지 않으므로
    `dompurify`가 필요하지 않습니다.

## 스트리밍 고려 사항

`useStream`은 토큰이 도착할 때마다 `msg.text`를 반응형으로 업데이트합니다. 마크다운
컴포넌트는 업데이트마다 다시 파싱합니다. 일반적인 채팅 메시지에서는 성능이 충분합니다.

- `marked`는 ~1 MB/s로 파싱합니다. 5 KB 메시지에 5ms 미만이 걸립니다
- `react-markdown` + remark 파이프라인도 채팅 길이의 콘텐츠에서 비슷하게 빠릅니다
- 브라우저의 레이아웃 엔진이 DOM 업데이트를 효율적으로 처리합니다

매우 긴 응답(50 KB 초과)에는 다음 최적화를 고려하세요.

- **렌더링 조절하기:** 토큰마다 다시 렌더링하는 대신 `requestAnimationFrame`을 사용해
    60fps로 업데이트를 묶습니다
- **점진적으로 파싱하기:** 새 콘텐츠만 파싱해 렌더링된 버퍼에 추가합니다(고급, 채팅
    UI에는 일반적으로 필요하지 않음)

!!! info

    대부분의 채팅 애플리케이션에서는 토큰마다 전체 메시지를 다시 파싱하는 간단한 접근법으로
    충분합니다. 매우 긴 메시지에서 스크롤이 끊기거나 프레임이 떨어질 때만 최적화하세요.

## 모범 사례

- **원시 HTML은 항상 정제하기:** 파싱된 마크다운을 `dangerouslySetInnerHTML`로 렌더링할
    때는 항상 파싱된 출력을 `dompurify`에 통과시키세요. LLM 출력을 입력으로 받은 마크다운
    파서의 원시 HTML을 절대 신뢰하지 마세요.
- **GFM 활성화하기:** GitHub Flavored Markdown은 표, 취소선, 작업 목록, 자동 링크를
    추가합니다. LLM이 흔히 사용하는 기능입니다.
- **빈 콘텐츠 처리하기:** 빈 컨테이너가 렌더링되지 않도록 파싱하기 전에 빈 문자열인지
    확인하세요.
- **단일 줄바꿈 유지하기:** LLM은 시각적으로 구분하기 위해 단일 줄바꿈을 자주 사용합니다.
    무시되지 않고 `<br>`로 렌더링되도록 `remark-breaks` 플러그인(또는 `marked`의
    `breaks: true`)을 추가하세요.
- **채팅 컨텍스트에 맞게 스타일 지정하기:** 전체 너비의 글 레이아웃이 아니라 채팅 말풍선에
    적합한 좁은 여백과 크기를 사용하세요.
- **풍부한 콘텐츠로 테스트하기:** 제목, 중첩 목록, 줄이 긴 코드 블록, 넓은 표, 인용구로
    렌더링을 확인해 넘침이나 레이아웃 문제를 찾아내세요.
