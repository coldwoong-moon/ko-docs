<!-- 원문: https://docs.langchain.com/oss/python/langgraph/frontend/overview | LangGraph 1.3.6 | 라이선스: MIT | 번역 상태: 완료 -->

# 개요

LangGraph 에이전트를 프런트엔드에 렌더링하기

LangGraph 파이프라인을 실시간으로 시각화하는 프런트엔드를 만듭니다. 이 패턴들은 사용자 지정 `StateGraph` 워크플로의 여러 단계 그래프 실행을 노드별 상태 및 스트리밍 콘텐츠와 함께 렌더링하는 방법을 보여 줍니다.

프런트엔드에서 LangGraph의 장점은 UI가 그래프와 같은 구조를 따를 수 있다는 것입니다. 노드, 상태 키, 체크포인트, 인터럽트, 서브그래프, 스트리밍되는 메시지는 모두 눈에 보이는 런타임 개념입니다. 따라서 하나의 어시스턴트 메시지 뒤에 실행을 숨기는 대신 시스템이 무엇을 하고 있는지 설명하는 인터페이스를 만들 수 있습니다.

!!! note

    이 패턴들은 `@langchain/react` 2.0을 사용합니다. 이전 버전을 사용한다면 [`@langchain/react` 2.0 마이그레이션 안내서](https://docs.langchain.com/oss/javascript/migrate/react-v2)를 참고하세요. Vue, Svelte, Angular 패키지는 더 이상 유지보수되지 않습니다. 이 프레임워크에서는 `@langchain/langgraph-sdk`의 `client.runs.stream`을 대신 사용하세요. [배포에서 스트리밍하기](https://docs.langchain.com/oss/javascript/migrate/event-streaming#stream-from-a-deployment)를 참고하세요.

## 아키텍처

LangGraph 그래프는 에지로 연결된 이름 있는 노드로 이루어집니다. 각 노드는 단계(분류, 조사, 분석, 종합)를 실행하고 특정 상태 키에 출력을 씁니다. 프런트엔드에서는 SDK 스트림 핸들이 노드 출력, 스트리밍 토큰, 발견된 서브그래프에 반응형으로 접근할 수 있게 해 주므로 각 노드를 UI 카드에 대응시킬 수 있습니다.

```mermaid
%%{
  init: {
    "fontFamily": "monospace",
    "flowchart": {
      "curve": "curve"
    }
  }
}%%
graph LR
  FRONTEND["useStream()"]
  GRAPH["StateGraph"]
  N1["Node A"]
  N2["Node B"]
  N3["Node C"]

  GRAPH --"stream"--> FRONTEND
  FRONTEND --"submit"--> GRAPH
  GRAPH --> N1
  N1 --> N2
  N2 --> N3

  classDef blueHighlight fill:#DBEAFE,stroke:#2563EB,color:#1E3A8A;
  classDef greenHighlight fill:#DCFCE7,stroke:#16A34A,color:#14532D;
  classDef orangeHighlight fill:#FEF3C7,stroke:#D97706,color:#92400E;
  class FRONTEND blueHighlight;
  class GRAPH greenHighlight;
  class N1,N2,N3 orangeHighlight;
```

```python
from langgraph.graph import StateGraph, MessagesState, START, END

class State(MessagesState):
    classification: str
    research: str
    analysis: str
    synthesis: str

graph = StateGraph(State)
graph.add_node("classify", classify_node)
graph.add_node("do_research", research_node)
graph.add_node("analyze", analyze_node)
graph.add_node("synthesize", synthesize_node)
graph.add_edge(START, "classify")
graph.add_edge("classify", "do_research")
graph.add_edge("do_research", "analyze")
graph.add_edge("analyze", "synthesize")
graph.add_edge("synthesize", END)

app = graph.compile()
```

프런트엔드에서 [`useStream`](https://reference.langchain.com/javascript/langchain-react/index/useStream)은 그래프 노드 발견을 위한 `stream.subgraphs`와, 노드 범위의 스트리밍 콘텐츠를 위한 `useMessages(stream, node)` 같은 셀렉터 도우미를 제공합니다. 최종 `synthesis` 같은 필드가 필요할 때는 `stream.values`가 여전히 전체 그래프 상태를 담고 있습니다.

```ts
import { useStream } from "@langchain/react";

function Pipeline() {
  const stream = useStream<typeof graph>({
    apiUrl: "http://localhost:2024",
    assistantId: "pipeline",
  });

  const classification = stream.values?.classification;
  const research = stream.values?.research;
  const analysis = stream.values?.analysis;
  const graphNodes = [...stream.subgraphs.values()];
}
```

## 채팅 스트림과 다른 점

사용자 지정 그래프는 조사 파이프라인, 승인 흐름, 데이터 파이프라인, 데이터 보강, 코드 리뷰, 계획, 여러 단계 분석 같은 제품 워크플로를 구동하는 경우가 많습니다. 프런트엔드 SDK를 사용하면 그래프 고유의 신호로 이런 워크플로를 렌더링할 수 있습니다.

| 런타임 개념 | 프런트엔드 UX |
| --- | --- |
| **이름 있는 노드** | 그래프 노드마다 카드, 타임라인 단계, 상태 배지 하나. |
| **상태 키** | 분류, 출처, 분석, 최종 종합 같은 타입이 지정된 출력을 위한 전용 UI 영역. |
| **스트리밍 메타데이터** | 부분 메시지를 만든 노드로 라우팅합니다. |
| **체크포인트** | 디버깅과 감사를 위해 이전 그래프 상태를 살펴보거나 그 상태에서 재개합니다. |
| **인터럽트** | 사람의 입력, 승인, 수정을 위해 노드를 일시 정지한 다음 계속합니다. |
| **서브그래프** | 사용자에게 더 자세한 내용이 필요할 때만 중첩된 실행을 보여 줍니다. |

SDK가 이런 개념을 직접 제공하므로 백엔드 프로토콜을 바꾸지 않고 간단한 채팅 패널에서 완전한 워크플로 디버거까지 확장할 수 있습니다.

## 패턴

- **[그래프 실행](graph-execution.md)**

    여러 단계 그래프 파이프라인을 노드별 상태와 스트리밍 콘텐츠로 시각화합니다.

- **[사용자 지정 스트림 채널](custom-stream-channels.md)**

    사용자 지정 서버 측 데이터를 프런트엔드로 스트리밍하고 `useChannel`과 `useChannelEffect`로 읽습니다.

## 관련 패턴

마크다운 메시지, 도구 호출, 휴먼 인 더 루프, 재개 가능한 스트림, 타임 트래블 등의 [LangChain 프런트엔드 패턴](https://docs.langchain.com/oss/python/langchain/frontend/overview)은 모든 LangGraph 그래프에서 작동합니다. 스트림 API는 `createAgent`, `createDeepAgent`, 사용자 지정 `StateGraph` 중 무엇을 사용하든 같은 핵심 데이터 모델을 제공합니다.
