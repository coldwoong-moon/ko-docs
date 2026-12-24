<!-- 원문: https://docs.langchain.com/oss/python/langgraph/ui | LangGraph 1.3.6 | 라이선스: MIT | 번역 상태: 완료 -->

# 채팅 UI 만들기

useStream과 AI Elements나 CopilotKit 같은 컴포넌트 라이브러리로 채팅 UI를 에이전트에 연결합니다

[`useStream`](https://reference.langchain.com/javascript/langchain-react/index/useStream)으로 에이전트를 채팅 UI에 연결한 다음, 아래 컴포넌트 라이브러리 중 하나로 렌더링합니다. `useStream`은 [로컬](studio.md#set-up-local-agent-server) 에이전트와 [배포된](deploy.md) 에이전트 모두에서 작동합니다. 도구 호출, 휴먼 인 더 루프, 타임 트래블 같은 패턴은 [프런트엔드 개요](frontend/overview.md)를 참고하세요.

## 컴포넌트 라이브러리

- **[AI Elements](https://docs.langchain.com/oss/python/langchain/frontend/integrations/ai-elements)**

    AI 채팅을 위한 shadcn/ui 기반의 조합 가능한 컴포넌트입니다. `Conversation`, `Message`, `Tool`, `Reasoning`을 넣고 `stream.messages`에 직접 연결하면 됩니다.

- **[CopilotKit](https://docs.langchain.com/oss/python/langchain/frontend/integrations/copilotkit)**

    구조화된 생성형 UI를 지원하는 완전한 AI 채팅 런타임입니다. LangGraph 배포에 사용자 지정 CopilotKit 엔드포인트를 추가한 다음 React에서 동적 컴포넌트 트리를 렌더링합니다.

- **[assistant-ui](https://docs.langchain.com/oss/python/langchain/frontend/integrations/assistant-ui)**

    전체 런타임 계층을 갖춘 헤드리스 React 프레임워크입니다. `useExternalStoreRuntime` 어댑터로 `useStream`을 `AssistantRuntimeProvider`에 연결합니다.

- **[OpenUI](https://docs.langchain.com/oss/python/langchain/frontend/integrations/openui)**

    에이전트가 선언적 컴포넌트 DSL로 완전한 대화형 대시보드를 만들 수 있게 하는 생성형 UI 라이브러리입니다. 데이터가 풍부한 보고서형 UI에 특화되어 있습니다.
