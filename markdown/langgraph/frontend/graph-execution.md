<!-- 원문: https://docs.langchain.com/oss/python/langgraph/frontend/graph-execution | LangGraph 1.3.6 | 라이선스: MIT | 번역 상태: 완료 -->

# 그래프 실행

여러 단계 그래프 파이프라인을 노드별 상태와 스트리밍 콘텐츠로 시각화합니다

LangGraph 에이전트는 블랙박스가 아닙니다. 모든 그래프는 분류, 조사, 분석, 종합처럼 순차적으로 또는 병렬로 실행되는 **이름 있는 노드**로 이루어집니다. 그래프 실행 카드는 노드마다 카드를 렌더링해 상태를 표시하고, 콘텐츠를 실시간으로 스트리밍하고, 전체 워크플로의 완료를 추적함으로써 이 파이프라인을 눈에 보이게 합니다. 사용자는 에이전트가 정확히 무엇을 하고 있는지, 어느 단계에 있는지, 각 단계가 무엇을 만들었는지 볼 수 있습니다.

이 패턴은 그래프 구조를 제품 UX로 바꿔 주므로 프로덕션 에이전트에 특히 유용합니다. 실행을 하나의 어시스턴트 응답으로 취급하는 대신, LangGraph가 내부에서 사용하는 것과 같은 체크포인트, 노드 이름, 상태 키, 스트림 메타데이터를 보여 줄 수 있습니다.

[대화형 예제(원문 페이지): graph-execution-cards](https://docs.langchain.com/oss/python/langgraph/frontend/graph-execution)

## 그래프 노드가 UI 카드에 대응하는 방식

LangGraph 그래프는 각각 특정 작업을 담당하는 일련의 노드를 정의합니다. 예를 들어 조사 파이프라인에는 다음 노드가 있을 수 있습니다.

1. **Classify**: 사용자의 쿼리를 분류합니다
2. **Research**: 관련 정보를 수집합니다
3. **Analyze**: 조사 결과에서 결론을 도출합니다
4. **Synthesize**: 다듬어진 최종 응답을 만듭니다

각 노드는 그래프 상태의 특정 키에 출력을 씁니다. 프런트엔드에서 이 대응 관계를 하드코딩할 필요는 없습니다. [`useStream`](https://reference.langchain.com/javascript/langchain-react/index/useStream)이 `stream.subgraphs`를 통해 각 노드가 실행될 때 이를 발견하고, 관찰된 모든 단계에 대해 [`SubgraphDiscoverySnapshot`](https://reference.langchain.com/javascript/langchain-react/SubgraphDiscoverySnapshot)을 제공하기 때문입니다.

```ts
// Nodes are discovered automatically — no hardcoded list needed
const graphNodes = [...stream.subgraphs.values()];

// Each snapshot carries the node name and current status
graphNodes.forEach((node) => {
  console.log(node.nodeName, node.status); // "classify", "running"
});
```

진행 표시줄과 카드 헤더의 레이블에는 `node.nodeName`을 사용합니다. 각 스냅숏을 `useMessages(stream, node)`에 전달하면 UI를 그래프 상태 키 이름에 결합하지 않고 노드 범위의 스트리밍 콘텐츠를 렌더링할 수 있습니다.

이 대응 관계가 그래프와 UI 사이의 계약이 됩니다. 백엔드 작성자는 의도에 따라 노드를 추가하거나, 이름을 바꾸거나, 순서를 바꿀 수 있고, 프런트엔드 작성자는 각 상태 키를 상태 배지, 마크다운 패널, 표, 차트, 트레이스 보기, 승인 카드 등으로 어떻게 시각화할지 결정합니다.

## `useStream` 설정하기

평소처럼 [`useStream`](https://reference.langchain.com/javascript/langchain-react/index/useStream)을 연결합니다. 사용할 주요 프로퍼티는 (대화를 위한) `messages`와 (현재 실행에서 발견된 그래프 노드를 위한) `subgraphs`입니다. 발견된 각 서브그래프 스냅숏을 셀렉터에 전달해 그 노드 범위의 메시지를 읽습니다.

!!! info

    코드 예제는 타입 안전한 스트림 상태를 위해 `useStream<typeof myAgent>`를 사용합니다. [Python](https://docs.langchain.com/oss/python/langchain/frontend/overview#type-inference) 또는 [JavaScript](https://docs.langchain.com/oss/javascript/langchain/frontend/overview#type-inference) 백엔드의 타입 추론을 참고하세요.

```tsx
import { useStream } from "@langchain/react";

const AGENT_URL = "http://localhost:2024";

export function PipelineChat() {
  const stream = useStream<typeof myAgent>({
    apiUrl: AGENT_URL,
    assistantId: "graph_execution_cards",
  });
  const graphNodes = [...stream.subgraphs.values()];

  return (
    <div>
      <PipelineProgress nodes={graphNodes} isLoading={stream.isLoading} />
      <NodeCardList nodes={graphNodes} stream={stream} isLoading={stream.isLoading} />
    </div>
  );
}
```

## 스트리밍 토큰을 노드로 라우팅하기

그래프가 스트리밍되는 동안 발견된 각 서브그래프 스냅숏은 자신이 속한 노드를 식별합니다. 그 스냅숏을 셀렉터 훅에 전달해 해당 노드 범위의 메시지를 읽습니다.

```tsx
import { AIMessage } from "langchain";
import { useMessages, type AnyStream, type SubgraphDiscoverySnapshot } from "@langchain/react";

function NodeCard({
  node,
  stream,
}: {
  node: SubgraphDiscoverySnapshot;
  stream: AnyStream;
}) {
  const messages = useMessages(stream, node);
  const lastAIMessage = messages.find(AIMessage.isInstance);
  const streamingContent = lastAIMessage?.text ?? "";

  return <NodeCardBody node={node} content={streamingContent} />;
}
```

처음 마운트된 셀렉터가 해당 노드 네임스페이스에 대한 범위 지정 구독을 엽니다. 노드 카드가 언마운트되면 구독이 자동으로 해제됩니다.

## 노드 상태 판별하기

발견된 각 노드는 현재 상태를 담고 있습니다. `node.status`를 직접 사용하세요. 발견 스냅숏은 `"running"`, `"complete"`, `"error"` 중 하나를 보고합니다.

```ts
type NodeStatus = SubgraphDiscoverySnapshot["status"];

const status: NodeStatus = node.status;
```

## 파이프라인 진행 표시줄 만들기

상단의 가로 진행 표시줄은 사용자에게 전체 파이프라인을 한눈에 보여 줍니다. 각 단계는 노드가 완료되면서 채워지는 레이블이 붙은 구간입니다.

```tsx
function PipelineProgress({
  nodes,
  isLoading,
}: {
  nodes: SubgraphDiscoverySnapshot[];
  isLoading: boolean;
}) {
  const firstIncompleteIdx = nodes.findIndex((node) => node.status !== "complete");

  return (
    <div className="flex items-center gap-1">
      {nodes.map((node, i) => {
        const isRunning =
          isLoading && node.status !== "complete" && firstIncompleteIdx === i;
        const colors = {
          running: "bg-blue-400 text-white animate-pulse",
          complete: "bg-green-500 text-white",
          error: "bg-red-500 text-white",
        };
        const status = isRunning ? "running" : node.status;

        return (
          <div key={node.id} className="flex items-center">
            <div
              className={`rounded-full px-3 py-1 text-xs font-medium ${colors[status]}`}
            >
              {node.nodeName}
            </div>
            {i < nodes.length - 1 && (
              <div
                className={`mx-1 h-0.5 w-6 ${
                  status === "complete" ? "bg-green-500" : "bg-gray-200"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
```

## 접을 수 있는 NodeCard 컴포넌트 만들기

각 노드에는 상태 배지, 콘텐츠(스트리밍 중이거나 최종), 긴 출력을 위한 접을 수 있는 본문을 표시하는 자체 카드가 있습니다.

```tsx
function NodeCard({
  node,
  stream,
}: {
  node: SubgraphDiscoverySnapshot;
  stream: AnyStream;
}) {
  const [open, setOpen] = useState(node.status === "running");
  const messages = useMessages(stream, node);
  const lastAIMessage = messages.find(AIMessage.isInstance);

  useEffect(() => {
    if (node.status === "running") setOpen(true);
    if (node.status === "complete") setOpen(false);
  }, [node.status]);

  return (
    <div className="rounded-lg border bg-white shadow-sm">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between p-4"
      >
        <div className="flex items-center gap-3">
          <h3 className="font-semibold">{node.nodeName}</h3>
          <StatusBadge status={node.status} />
        </div>
        <span className={open ? "rotate-90" : ""}>▶</span>
      </button>

      {open && (
        <div className="border-t px-4 py-3">
          <div className="prose prose-sm max-w-none">
            {lastAIMessage?.text?.trim()
              ? <Markdown>{lastAIMessage.text}</Markdown>
              : <p className="italic text-gray-500">Processing...</p>}
          </div>
        </div>
      )}
    </div>
  );
}
```

## 스트리밍 콘텐츠와 완료된 콘텐츠

노드 카드는 스트리밍 콘텐츠와 최종 콘텐츠 모두에 대해 범위가 지정된 메시지를 읽습니다. 이렇게 하면 그래프 노드 이름이 노드가 쓰는 상태 키와 일치한다고 가정하지 않아도 됩니다(예: 플레이그라운드 그래프에서 `do_research`는 `research`에 씁니다).

| 출처 | 사용 시점 |
| --- | --- |
| `useMessages(stream, node)` | 노드 범위의 스트리밍 메시지와 최종 메시지를 렌더링할 때 |
| `stream.values` | 최종 `synthesis` 필드처럼 전체 그래프 상태를 실제 상태 키로 읽을 때 |

패턴은 다음과 같습니다. 노드 카드에는 범위가 지정된 가장 최근 AI 메시지를 표시하고, `stream.values`는 의도적으로 그래프 상태 필드가 필요할 때만 사용합니다.

범위가 지정된 메시지는 이를 만든 노드에 연결되어 있으므로, UI는 메시지 순서로 추측하지 않고도 병렬 그래프 경로를 지원할 수 있습니다. 각 카드는 자기 노드에 속한 스트림 이벤트로 업데이트되고, 완료된 값은 `stream.values`를 통해 계속 사용할 수 있습니다.

```ts
function NodeContent({ stream, node }: { stream: AnyStream; node: SubgraphDiscoverySnapshot }) {
  const messages = useMessages(stream, node);
  const content = messages.find(AIMessage.isInstance)?.text ?? "";

  return <Markdown>{content}</Markdown>;
}
```

!!! tip

    스트리밍 콘텐츠에는 부분 토큰이나 아직 완성되지 않은 마크다운이 포함될 수 있습니다. 마크다운을 렌더링한다면 렌더러가 불완전한 문법(예: 닫히지 않은 굵은 글씨 표시 `**`)을 적절히 처리하는지 확인하세요.

## 전체 조합하기

라우팅, 상태 감지, 카드 렌더링을 결합한 전체 카드 목록은 다음과 같습니다.

```tsx
function NodeCardList({
  nodes,
  stream,
  isLoading,
}: {
  nodes: SubgraphDiscoverySnapshot[];
  stream: AnyStream;
  isLoading: boolean;
}) {
  const firstIncompleteIdx = nodes.findIndex((node) => node.status !== "complete");

  return (
    <div className="space-y-3">
      {nodes.map((node, i) => {
        const isComplete = node.status === "complete";
        const isRunning = isLoading && !isComplete && firstIncompleteIdx === i;
        if (!isComplete && !isRunning) return null;

        return <NodeCard key={node.id} node={node} stream={stream} />;
      })}
    </div>
  );
}
```

## 사용 사례

그래프 실행 카드는 가시성이 중요한 모든 여러 단계 파이프라인에 잘 맞습니다.

- **조사 파이프라인**: 분류 → 출처 수집 → 분석 → 보고서 종합
- **콘텐츠 생성**: 개요 → 초안 → 사실 확인 → 편집 → 게시
- **데이터 처리**: 수집 → 검증 → 변환 → 집계 → 내보내기
- **코드 생성**: 요구 사항 이해 → 아키텍처 계획 → 코드 작성 → 리뷰 → 테스트
- **의사 결정 워크플로**: 컨텍스트 수집 → 선택지 평가 → 대안 점수 매기기 → 추천

## 동적 파이프라인 처리하기

모든 그래프의 노드 집합이 고정되어 있지는 않습니다. 일부 파이프라인은 입력에 따라 노드를 추가하거나 건너뜁니다. 발견 맵에는 현재 스레드에서 관찰된 노드만 들어 있습니다. 페이지가 스레드를 불러올 때는 비어 있고, 실행이 스트리밍되면서 채워집니다.

```ts
const activeNodes = [...stream.subgraphs.values()];
```

이렇게 하면 UI가 현재 실행과 관련된 노드의 카드만 표시하므로 빈 자리표시자 카드가 생기지 않습니다.

!!! info

    그래프에 조건부 분기가 있으면(예: 단순한 사실 질의에는 "Research"를 건너뜀) 건너뛴 노드는 `stream.subgraphs`에 나타나지 않습니다. 파이프라인 진행 표시줄은 발견된 노드만 렌더링하거나, 일치하는 스냅숏이 없는 예상 노드를 흐리게 표시할 수 있습니다.

## 모범 사례

- **스트림에서 노드를 발견하세요**. 예상 노드를 하드코딩하지 말고 `stream.subgraphs`로 카드를 렌더링하세요. 조건부 단계나 건너뛴 단계는 실행될 때까지 나타나지 않습니다.
- **상태 키를 UI 계약으로 취급하세요**. 프런트엔드가 렌더링할 만큼 안정적이어야 하는 그래프 출력이 무엇인지 결정하고, 그 키를 그래프 정의 옆에 문서로 남기세요.
- **노드 카드에는 범위가 지정된 메시지를 사용하세요**. UI 카드를 상태 키 이름에 결합하지 않고도 노드가 스트리밍되는 동안과 완료된 뒤에 모두 작동합니다.
- **완료된 노드는 자동으로 접으세요**. 긴 파이프라인에서는 사용자가 현재 진행 중인 단계에 집중할 수 있도록 끝난 카드를 자동으로 접으세요.
- **예상 소요 시간을 표시하세요**. 각 노드의 소요 시간에 대한 과거 데이터가 있으면 사용자가 기대치를 가늠할 수 있도록 예상 시간을 표시하세요.
- **전체 진행 표시기를 추가하세요**. 파이프라인 보기 상단에 전체 진행 표시줄(예: "Step 2 of 4")을 두어 노드별 카드를 보완하세요.
- **노드별로 오류를 처리하세요**. 노드가 실패하면 전체 파이프라인을 접지 말고 그 카드에 오류를 표시하세요. 다른 노드는 여전히 성공적으로 완료될 수 있습니다.
