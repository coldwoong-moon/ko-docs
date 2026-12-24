<!-- 원문: https://docs.langchain.com/oss/python/langgraph/graph-api-visualize | LangGraph 1.3.6 | 라이선스: MIT | 번역 상태: 완료 -->

# 그래프 시각화하기

디버깅과 문서화를 위해 LangGraph 그래프를 Mermaid 다이어그램이나 PNG 이미지로 렌더링합니다.

컴파일된 그래프를 Mermaid 텍스트나 PNG 이미지로 렌더링해 토폴로지를 살펴보고 라우팅을 디버깅합니다. 대화형 UI가 필요하면 [로컬 서버](local-server.md)와 함께 [LangSmith Studio](https://docs.langchain.com/langsmith/studio)를 사용하세요.

[`StateGraph`](https://reference.langchain.com/python/langgraph/graph/state/StateGraph)를 포함해 `get_graph()`를 제공하는 모든 컴파일된 그래프를 시각화할 수 있습니다. [Graph](https://reference.langchain.com/python/langgraph/graphs/) 레퍼런스를 참고하세요.

아래 예제는 두 언어에서 같은 작은 그래프를 사용합니다. 노드 두 개, `node1`에서 나가는 조건부 에지, `node2`에서 되돌아오는 루프로 이루어져 있습니다.

```python
from typing import Literal

from typing_extensions import TypedDict

from langgraph.graph import END, START, StateGraph

class State(TypedDict):
    value: int

def node1(state: State):
    return {"value": state["value"] + 1}

def node2(state: State):
    return {"value": state["value"] * 2}

def router(state: State) -> Literal["node2", "__end__"]:
    if state["value"] < 10:
        return "node2"
    return END

app = (
    StateGraph(State)
    .add_node("node1", node1)
    .add_node("node2", node2)
    .add_edge(START, "node1")
    .add_conditional_edges("node1", router)
    .add_edge("node2", "node1")
    .compile()
)
```

## Mermaid

그릴 수 있는 그래프에서 `draw_mermaid()`를 호출하면 Mermaid 문법을 얻습니다. 이 문자열을 Mermaid 렌더러에 붙여 넣거나 문서와 PR에 보관하세요.

```python
print(app.get_graph().draw_mermaid())
```

```
---
config:
  flowchart:
    curve: linear
---
graph TD;
	__start__([<p>__start__</p>]):::first
	node1(node1)
	node2(node2)
	__end__([<p>__end__</p>]):::last
	__start__ --> node1;
	node1 -.-> __end__;
	node1 -.-> node2;
	node2 --> node1;
	classDef default fill:#f2f0ff,line-height:1.2
	classDef first fill-opacity:0
	classDef last fill:#bfb6fc
```

## PNG

다음 세 가지 방법 중 하나로 같은 그래프를 `.png`로 렌더링합니다.

* Mermaid.ink API(기본값, 추가 패키지 불필요)
* Mermaid + Pyppeteer(`pip install pyppeteer`)
* Graphviz(`pip install pygraphviz`와 시스템 [Graphviz](https://graphviz.org/download/) 바이너리)

**Mermaid.ink 사용하기**

기본적으로 `draw_mermaid_png()`는 Mermaid.ink API로 다이어그램을 생성합니다.

```python
from IPython.display import Image, display

display(Image(app.get_graph().draw_mermaid_png()))
```

![간단한 그래프 시각화](../../langgraph/img/graph_api_image_10.png)

**Mermaid + Pyppeteer 사용하기**

```python
import nest_asyncio
from IPython.display import Image, display
from langchain_core.runnables.graph import CurveStyle, MermaidDrawMethod, NodeStyles

nest_asyncio.apply()  # Required for Jupyter Notebook to run async functions

display(
    Image(
        app.get_graph().draw_mermaid_png(
            curve_style=CurveStyle.LINEAR,
            node_colors=NodeStyles(first="fill:#ffdfba", last="fill:#baffc9", default="fill:#fad7de"),
            wrap_label_n_words=9,
            output_file_path=None,
            draw_method=MermaidDrawMethod.PYPPETEER,
            background_color="white",
            padding=10,
        )
    )
)
```

**Graphviz 사용하기**

```python
from IPython.display import Image, display

try:
    display(Image(app.get_graph().draw_png()))
except ImportError:
    print(
        "Install pygraphviz to draw graphs with Graphviz: `pip install pygraphviz`. "
        "You also need the Graphviz system binary: https://graphviz.org/download/"
    )
```

## 함께 보기

* [Graph API 개요](graph-api.md)
* [Graph API 사용하기](use-graph-api.md)
* [LangSmith Studio](https://docs.langchain.com/langsmith/studio)
* [로컬 서버 실행하기](local-server.md)
