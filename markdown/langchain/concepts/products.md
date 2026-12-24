<!-- 원문: https://docs.langchain.com/oss/python/concepts/products | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 런타임, 프레임워크, 하네스

LangChain, LangGraph, Deep Agents의 차이와 각각을 사용할 시점 이해하기

LangChain은 에이전트를 만드는 데 도움이 되는 여러 오픈 소스 패키지를 유지 관리합니다. 각 패키지는 에이전트 개발 스택에서 서로 다른 목적을 가집니다. [에이전트 프레임워크](#agent-frameworks-like-langchain), [에이전트 런타임](#agent-runtimes-like-langgraph), [에이전트 하네스](#agent-harnesses-like-the-deep-agents-sdk)의 구분을 이해하면 필요에 알맞은 도구를 선택하는 데 도움이 됩니다.

|  | 런타임 | 프레임워크 | 하네스 |
| --- | --- | --- | --- |
| 제공하는 가치 | 지속 실행<br>스트리밍<br>HITL<br>지속성 | 추상화<br>통합 | 미리 정의된 도구<br>프롬프트<br>서브에이전트 |
| 사용 시점 | 저수준 제어<br>오래 실행되고 상태가 있는 워크플로와 에이전트 | 빠르게 시작하기<br>팀의 개발 방식 표준화하기 | 더 자율적인 에이전트<br>복잡하고 비결정적인 작업을 다루는 에이전트 |
| 선택지 | LangGraph<br>Temporal<br>Inngest | LangChain<br>Vercel의 AI SDK<br>CrewAI<br>OpenAI Agents SDK<br>Google ADK<br>LlamaIndex | Deep Agents SDK<br>Claude Agent SDK<br>Manus |

## 에이전트 프레임워크(LangChain 등)

에이전트 프레임워크는 LLM으로 개발할 때 더 쉽게 시작할 수 있게 하는 추상화를 제공합니다.

[LangChain](../overview.md)은 구조화된 콘텐츠 블록, 에이전트 루프, 미들웨어 같은 추상화를 제공하는 에이전트 프레임워크입니다.

LangChain의 추상화는 고급 사용 사례에 필요한 유연성을 제공하면서도 쉽게 시작할 수 있도록 설계되었습니다.

LangChain은 [LangGraph](https://docs.langchain.com/oss/python/langgraph/overview) 위에 만들어졌지만, LangChain을 사용하기 위해 LangGraph를 알 필요는 없습니다.

에이전트 프레임워크의 다른 예로는 [Vercel의 AI SDK](https://ai-sdk.dev/docs/introduction), [CrewAI](https://www.crewai.com/), [OpenAI Agents SDK](https://openai.github.io/openai-agents-python/), [Google ADK](https://google.github.io/adk-docs/), [LlamaIndex](https://www.llamaindex.ai/) 등이 있습니다.

### LangChain을 사용할 시점

다음과 같은 경우 LangChain을 사용하세요.

- 에이전트와 자율 애플리케이션을 빠르게 만들고 싶을 때.
- 모델, 도구, 에이전트 루프에 대한 표준 추상화가 필요할 때.
- 유연성을 제공하면서도 사용하기 쉬운 프레임워크를 원할 때.
- 복잡한 오케스트레이션이 필요 없는 단순한 에이전트 애플리케이션을 만들 때.

## 에이전트 런타임(LangGraph 등)

에이전트 런타임은 프로덕션에서 에이전트를 실행하기 위한 도구를 제공합니다.
지원하는 도구에는 다음이 포함될 수 있습니다.

- **지속 실행**: 에이전트가 실패를 견디며 오랜 시간 실행되고, 멈춘 지점부터 재개할 수 있습니다.
- **스트리밍**: 워크플로와 응답의 스트리밍을 지원합니다.
- **휴먼 인 더 루프**: 에이전트 상태를 살펴보고 수정해 사람의 감독을 통합합니다.
- **지속성**: 상태 관리를 위한 스레드 수준 및 스레드 간 지속성.
- **저수준 제어**: 고수준 추상화 없이 에이전트 오케스트레이션을 직접 제어합니다.

[LangGraph](https://docs.langchain.com/oss/python/langgraph/overview)는 오래 실행되고 상태가 있는 에이전트를 만들고, 관리하고, 배포하기 위한 저수준 오케스트레이션 프레임워크이자 런타임입니다.

에이전트 프레임워크는 일반적으로 더 상위 수준이며 에이전트 런타임 위에서 실행됩니다.
예를 들어 LangChain 1.0은 LangGraph 위에 만들어졌습니다.

에이전트 런타임의 다른 예로는 [Temporal](https://temporal.io/), [Inngest](https://www.inngest.com/), 기타 지속 실행 엔진이 있습니다.

### LangGraph를 사용할 시점

다음과 같은 경우 LangGraph를 사용하세요.

- 에이전트 오케스트레이션을 세밀하게 저수준으로 제어해야 할 때.
- 오래 실행되고 상태가 있는 에이전트를 위한 지속 실행이 필요할 때.
- 결정적 단계와 에이전트 단계를 결합한 복잡한 워크플로를 만들 때.
- 에이전트 배포를 위한 프로덕션 수준의 인프라가 필요할 때.

## 에이전트 하네스(Deep Agents SDK 등)

에이전트 하네스는 정교하고 오래 실행되는 에이전트를 만들기 위한 내장 도구와 역량을 갖춘, 정해진 방식이 있고 모든 것이 갖춰진 프레임워크입니다.
지원하는 도구에는 다음이 포함될 수 있습니다.

- **계획 역량**: 할 일 목록으로 여러 작업을 추적합니다.
- **작업 위임**: 서브에이전트에 작업을 위임하고 컨텍스트를 깨끗하게 유지합니다.
- **파일 시스템**: 교체 가능한 여러 저장소 백엔드의 파일에 읽고 쓸 수 있습니다.
- **토큰 관리**: 대화 이력을 요약하고 큰 도구 결과를 제거합니다.

[Deep Agents SDK](https://docs.langchain.com/oss/python/deepagents/overview)는 LangGraph 위에 만들어졌으며 계획 역량, 컨텍스트 관리를 위한 파일 시스템, 서브에이전트를 만드는 기능 등을 추가합니다.
Deep Agents는 계획과 분해가 필요한 복잡한 여러 단계의 작업을 위해 설계되었습니다.

작업의 예로는 상태에 있는 검색 결과, 스크립트, 기타 아티팩트를 다루는 일이 있습니다.

에이전트 하네스의 다른 예로는 [Claude Agent SDK](https://platform.claude.com/docs/en/agent-sdk/overview), [Manus](https://manus.im/), 기타 코딩 CLI가 있습니다.

### Deep Agents를 사용할 시점

다음과 같은 경우 Deep Agents를 사용하세요.

- 오랜 시간 실행되는 에이전트를 만들 때.
- 복잡한 여러 단계의 작업을 처리해야 하는 에이전트를 만들 때.
- 파일 시스템 작업, bash 실행, 자동화된 컨텍스트 엔지니어링 같은 미리 정의된 도구를 사용하고 싶을 때.
- 미리 정의된 프롬프트와 서브에이전트를 사용하고 싶을 때.

인프라를 관리하지 않고 이 하네스를 프로덕션에서 실행하려면 [LangSmith Managed Agents](https://docs.langchain.com/langsmith/managed-agents-overview)로 시작하세요. 또는 같은 Deep Agents 하네스를 사용하면서 유연성을 최대한 확보하려면 [Deep Agents SDK](https://docs.langchain.com/oss/python/deepagents/overview#self-host-with-the-sdk)를 사용해 에이전트를 직접 호스팅하거나, 사용자 지정 [Agent Server](https://docs.langchain.com/langsmith/agent-server)를 실행하세요.

## 기능 비교

LangChain, LangGraph, Deep Agents로 비슷한 작업을 수행할 수 있지만 통합하는 수준이 다릅니다.

| 기능 | LangGraph | LangChain   | Deep Agents |
| ------- | --------- | ----------- | ----------- |
| 단기 메모리 | [단기 메모리](https://docs.langchain.com/oss/python/langgraph/add-memory#add-short-term-memory) | [단기 메모리](../short-term-memory.md) | [`StateBackend`](https://docs.langchain.com/oss/python/deepagents/backends#statebackend) |
| 장기 메모리 | [장기 메모리](https://docs.langchain.com/oss/python/langgraph/add-memory#add-long-term-memory) | [장기 메모리](../long-term-memory.md) | [장기 메모리](https://docs.langchain.com/oss/python/deepagents/memory) |
| 스킬  | - | [다중 에이전트 스킬](../multi-agent/skills.md) | [스킬](https://docs.langchain.com/oss/python/deepagents/skills) |
| 서브에이전트 | [서브그래프](https://docs.langchain.com/oss/python/langgraph/use-subgraphs) | [다중 에이전트 서브에이전트](../multi-agent/subagents.md) | [서브에이전트](https://docs.langchain.com/oss/python/deepagents/subagents) |
| 휴먼 인 더 루프 | [인터럽트](https://docs.langchain.com/oss/python/langgraph/interrupts) | [휴먼 인 더 루프 미들웨어](../human-in-the-loop.md) | [`interrupt_on` 매개변수](https://docs.langchain.com/oss/python/deepagents/overview#human-in-the-loop) |
| 스트리밍 | [스트리밍](https://docs.langchain.com/oss/python/langgraph/streaming) | [에이전트 스트리밍](../streaming.md) | [스트리밍](https://docs.langchain.com/oss/python/deepagents/streaming) |

## 더 알아보기

- [LangChain 개요](../overview.md)
- [LangGraph 개요](https://docs.langchain.com/oss/python/langgraph/overview)
- [LangSmith Managed Agents](https://docs.langchain.com/langsmith/managed-agents-overview)
- [Deep Agents 개요](https://docs.langchain.com/oss/python/deepagents/overview)
