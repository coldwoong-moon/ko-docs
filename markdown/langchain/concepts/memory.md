<!-- 원문: https://docs.langchain.com/oss/python/concepts/memory | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 메모리 개요

[메모리](https://docs.langchain.com/oss/python/langgraph/add-memory)는 이전 상호작용에 대한 정보를 기억하는 시스템입니다. AI 에이전트에 메모리는 매우 중요합니다. 이전 상호작용을 기억하고, 피드백에서 배우고, 사용자 선호에 적응할 수 있게 하기 때문입니다. 에이전트가 수많은 사용자 상호작용이 있는 더 복잡한 작업을 다룰수록 이 역량은 효율성과 사용자 만족 모두에 필수가 됩니다.

이 개념 안내서는 회상 범위에 따른 두 가지 타입의 메모리를 다룹니다.

* [단기 메모리](#short-term-memory), 즉 [스레드](https://docs.langchain.com/oss/python/langgraph/checkpointers#threads) 범위 메모리는 세션 안에서 메시지 이력을 유지해 진행 중인 대화를 추적합니다. LangGraph는 단기 메모리를 에이전트 [상태](https://docs.langchain.com/oss/python/langgraph/graph-api#state)의 일부로 관리합니다. 상태는 [체크포인터](https://docs.langchain.com/oss/python/langgraph/checkpointers#checkpoints)를 사용해 데이터베이스에 저장되므로 언제든지 스레드를 재개할 수 있습니다. 단기 메모리는 그래프가 호출되거나 스텝이 완료될 때 업데이트되고, 상태는 각 스텝이 시작될 때 읽힙니다.
* [장기 메모리](#long-term-memory)는 사용자별 데이터나 애플리케이션 수준 데이터를 세션에 걸쳐 저장하며 대화 스레드 *사이에* 공유됩니다. *언제든지* *어떤 스레드에서든* 회상할 수 있습니다. 메모리의 범위는 단일 스레드 ID만이 아니라 모든 사용자 지정 네임스페이스로 지정할 수 있습니다. LangGraph는 장기 메모리를 저장하고 회상할 수 있는 [스토어](https://docs.langchain.com/oss/python/langgraph/stores)([레퍼런스 문서](https://reference.langchain.com/python/langgraph.store/base/BaseStore))를 제공합니다.

![단기와 장기 비교](../../../langchain/img/short-vs-long.png.webp)

## 단기 메모리

[단기 메모리](https://docs.langchain.com/oss/python/langgraph/add-memory#add-short-term-memory)를 사용하면 애플리케이션이 단일 [스레드](https://docs.langchain.com/oss/python/langgraph/checkpointers#threads)나 대화 안의 이전 상호작용을 기억할 수 있습니다. [스레드](https://docs.langchain.com/oss/python/langgraph/checkpointers#threads)는 이메일이 메시지를 하나의 대화로 묶는 것과 비슷하게 세션의 여러 상호작용을 구성합니다.

LangGraph는 단기 메모리를 에이전트 상태의 일부로 관리하며, 스레드 범위 체크포인트로 저장합니다. 이 상태에는 일반적으로 대화 이력과 함께 업로드된 파일, 검색된 문서, 생성된 아티팩트 같은 다른 상태 데이터가 포함될 수 있습니다. 이를 그래프의 상태에 저장하면 봇이 여러 스레드를 분리된 상태로 유지하면서 해당 대화의 전체 컨텍스트에 접근할 수 있습니다.

### 단기 메모리 관리하기

대화 이력은 가장 흔한 형태의 단기 메모리이며, 긴 대화는 오늘날의 LLM에 어려운 과제입니다. 전체 이력이 LLM의 컨텍스트 윈도에 들어가지 않아 복구할 수 없는 오류가 발생할 수 있습니다. LLM이 전체 컨텍스트 길이를 지원하더라도 대부분의 LLM은 긴 컨텍스트에서 성능이 떨어집니다. 오래되거나 주제에서 벗어난 콘텐츠에 "주의가 분산"되고, 응답 시간이 느려지고 비용도 커집니다.

채팅 모델은 개발자가 제공한 지시(시스템 메시지)와 사용자 입력(사람 메시지)이 포함된 메시지로 컨텍스트를 받습니다. 채팅 애플리케이션에서는 사람의 입력과 모델 응답이 번갈아 나오므로 시간이 지날수록 메시지 목록이 길어집니다. 컨텍스트 윈도에는 한계가 있고 토큰이 많은 메시지 목록은 비용이 클 수 있으므로, 많은 애플리케이션에서 오래된 정보를 수동으로 제거하거나 잊는 기법을 사용하면 도움이 됩니다.

![필터링](../../../langchain/img/filter.png.webp)

메시지를 관리하는 일반적인 기법에 대한 자세한 내용은 [메모리 추가 및 관리](https://docs.langchain.com/oss/python/langgraph/add-memory#manage-short-term-memory) 안내서를 참고하세요.

## 장기 메모리

LangGraph의 [장기 메모리](https://docs.langchain.com/oss/python/langgraph/add-memory#add-long-term-memory)를 사용하면 시스템이 여러 대화나 세션에 걸쳐 정보를 유지할 수 있습니다. **스레드 범위**인 단기 메모리와 달리 장기 메모리는 사용자 지정 "네임스페이스"에 저장됩니다.

장기 메모리는 모든 경우에 맞는 해법이 없는 복잡한 과제입니다. 하지만 다음 질문은 여러 기법을 살펴보는 데 도움이 되는 틀을 제공합니다.

* 메모리의 타입은 무엇인가? 사람은 메모리를 사용해 사실([의미 메모리](#semantic-memory)), 경험([일화 메모리](#episodic-memory)), 규칙([절차 메모리](#procedural-memory))을 기억합니다. AI 에이전트도 같은 방식으로 메모리를 사용할 수 있습니다. 예를 들어 AI 에이전트는 메모리를 사용해 작업을 수행하기 위한 사용자에 대한 구체적인 사실을 기억할 수 있습니다.
* [메모리를 언제 업데이트할 것인가?](#writing-memories) 메모리는 에이전트 애플리케이션 로직의 일부로(예: "핫 패스에서") 업데이트할 수 있습니다. 이 경우 에이전트는 일반적으로 사용자에게 응답하기 전에 사실을 기억하기로 결정합니다. 또는 백그라운드 작업(백그라운드에서 비동기로 실행되어 메모리를 생성하는 로직)으로 업데이트할 수 있습니다. 두 접근법의 장단점은 [아래 절](#writing-memories)에서 설명합니다.

애플리케이션마다 필요한 메모리의 타입이 다릅니다. 비유가 완벽하지는 않지만 [사람의 메모리 타입](https://www.psychologytoday.com/us/basics/memory/types-of-memory?ref=blog.langchain.dev)을 살펴보면 통찰을 얻을 수 있습니다. 일부 연구(예: [CoALA 논문](https://arxiv.org/pdf/2309.02427))는 이러한 사람의 메모리 타입을 AI 에이전트에서 사용되는 타입에 대응시키기도 했습니다.

| 메모리 타입 | 저장되는 것 | 사람의 예 | 에이전트의 예 |
|-------------|----------------|---------------|---------------|
| [의미](#semantic-memory) | 사실 | 학교에서 배운 것 | 사용자에 대한 사실 |
| [일화](#episodic-memory) | 경험 | 내가 한 일 | 과거 에이전트 동작 |
| [절차](#procedural-memory) | 지시 | 본능이나 운동 기능 | 에이전트 시스템 프롬프트 |

### 의미 메모리

[의미 메모리(semantic memory)](https://en.wikipedia.org/wiki/Semantic_memory)는 사람과 AI 에이전트 모두에서 구체적인 사실과 개념을 보유하는 것입니다. 사람의 경우 학교에서 배운 정보와 개념 및 그 관계에 대한 이해가 포함될 수 있습니다. AI 에이전트의 경우 의미 메모리는 과거 상호작용의 사실이나 개념을 기억해 애플리케이션을 개인화하는 데 자주 사용됩니다.

!!! note

    의미 메모리는 "의미"를 사용해(보통 임베딩으로) 비슷한 콘텐츠를 찾는 기법인 "시맨틱 검색"과 다릅니다. 의미 메모리는 심리학 용어로 사실과 지식을 저장하는 것을 가리키고, 시맨틱 검색은 정확한 일치가 아니라 의미를 바탕으로 정보를 검색하는 방법입니다.

의미 메모리는 여러 방법으로 관리할 수 있습니다.

#### 프로필

메모리는 사용자, 조직, 기타 엔터티(에이전트 자신 포함)에 대한, 범위가 명확하고 구체적인 정보를 계속 업데이트하는 단일 "프로필"일 수 있습니다. 프로필은 일반적으로 도메인을 나타내기 위해 선택한 여러 키-값 쌍이 있는 JSON 문서입니다.

프로필을 기억할 때는 매번 프로필을 **업데이트**해야 합니다. 따라서 이전 프로필을 전달하고 [모델에 새 프로필을 생성하도록 요청](https://github.com/langchain-ai/memory-template)하거나 이전 프로필에 적용할 [JSON 패치](https://github.com/hinthornw/trustcall)를 생성하게 합니다. 프로필이 커질수록 오류가 생기기 쉬우므로, 프로필을 여러 문서로 나누거나 메모리 스키마가 유효하게 유지되도록 문서를 생성할 때 **엄격한** 디코딩을 사용하는 것이 도움이 될 수 있습니다.

![프로필 업데이트](../../../langchain/img/update-profile.png.webp)

#### 컬렉션

또는 메모리가 시간이 지나면서 계속 업데이트되고 확장되는 문서 컬렉션일 수 있습니다. 각 메모리의 범위를 더 좁게 하고 더 쉽게 생성할 수 있으므로 시간이 지나도 정보를 **잃을** 가능성이 낮습니다. LLM에는 새 정보를 기존 프로필과 조정하는 것보다 새 정보에 대한 *새* 객체를 생성하는 것이 더 쉽습니다. 그 결과 문서 컬렉션은 [이후 단계에서 재현율이 더 높은](https://en.wikipedia.org/wiki/Precision_and_recall) 경향이 있습니다.

하지만 이 방식은 메모리 업데이트로 복잡도를 일부 옮깁니다. 이제 모델이 목록의 기존 항목을 *삭제*하거나 *업데이트*해야 하는데, 이는 까다로울 수 있습니다. 또한 어떤 모델은 지나치게 많이 삽입하고 어떤 모델은 지나치게 많이 업데이트하는 경향이 있습니다. 이를 관리하는 한 가지 방법은 [Trustcall](https://github.com/hinthornw/trustcall) 패키지를 참고하고, 동작을 조정하는 데 도움이 되도록 ([LangSmith](https://docs.langchain.com/langsmith/evaluation) 같은 도구를 사용한) 평가를 고려하세요.

문서 컬렉션을 사용하면 목록에 대한 메모리 **검색**으로도 복잡도가 옮겨갑니다. `Store`는 현재 [시맨틱 검색](https://reference.langchain.com/python/langgraph.store/base/SearchOp/query)과 [콘텐츠 기준 필터링](https://reference.langchain.com/python/langgraph.store/base/SearchOp/filter)을 모두 지원합니다.

마지막으로, 메모리 컬렉션을 사용하면 모델에 포괄적인 컨텍스트를 제공하기 어려울 수 있습니다. 개별 메모리가 특정 스키마를 따르더라도 이 구조가 메모리 사이의 전체 컨텍스트나 관계를 담지 못할 수 있습니다. 그 결과 이러한 메모리로 응답을 생성할 때, 통합된 프로필 접근법에서라면 더 쉽게 얻을 수 있는 중요한 컨텍스트 정보가 모델에 부족할 수 있습니다.

![목록 업데이트](../../../langchain/img/update-list.png.webp)

메모리 관리 접근법과 관계없이 핵심은 에이전트가 의미 메모리를 사용해 [응답의 근거로 삼는다](https://docs.langchain.com/oss/python/deepagents/retrieval)는 것이며, 이는 더 개인화되고 관련성 높은 상호작용으로 이어지는 경우가 많습니다.

### 일화 메모리

[일화 메모리(episodic memory)](https://en.wikipedia.org/wiki/Episodic_memory)는 사람과 AI 에이전트 모두에서 과거의 사건이나 행동을 회상하는 것입니다. [CoALA 논문](https://arxiv.org/pdf/2309.02427)은 이를 잘 정리합니다. 사실은 의미 메모리에 쓰고, *경험*은 일화 메모리에 쓸 수 있습니다. AI 에이전트의 경우 일화 메모리는 에이전트가 작업을 수행하는 방법을 기억하도록 돕는 데 자주 사용됩니다.

실제로 일화 메모리는 에이전트가 과거 시퀀스에서 작업을 올바르게 수행하는 법을 배우는 퓨샷(few-shot) 예제 프롬프팅으로 구현되는 경우가 많습니다. 때로는 "말하는" 것보다 "보여 주는" 것이 쉽고, LLM은 예제에서 잘 배웁니다. 퓨샷 학습을 사용하면 의도한 동작을 보여 주는 입력-출력 예제로 프롬프트를 업데이트해 LLM을 ["프로그래밍"](https://x.com/karpathy/status/1627366413840322562)할 수 있습니다. 퓨샷 예제를 생성하는 다양한 모범 사례가 있지만, 사용자 입력을 바탕으로 가장 관련 있는 예제를 선택하는 것이 어려운 경우가 많습니다.

메모리 [스토어](https://docs.langchain.com/oss/python/langgraph/stores)는 데이터를 퓨샷 예제로 저장하는 한 가지 방법일 뿐입니다. 개발자가 더 많이 관여하게 하거나 퓨샷을 평가 하네스와 더 긴밀하게 연결하고 싶다면, [LangSmith Dataset](https://docs.langchain.com/langsmith/manage-datasets)에 데이터를 저장하고 사용자 입력을 바탕으로 가장 관련 있는 예제를 선택하는 자체 검색 로직을 구현할 수도 있습니다.

퓨샷 프롬프팅으로 도구 호출 성능을 개선하는 [블로그 게시물](https://blog.langchain.dev/few-shot-prompting-to-improve-tool-calling-performance/)과, 퓨샷 예제를 사용해 LLM을 사람의 선호에 맞추는 [블로그 게시물](https://blog.langchain.dev/aligning-llm-as-a-judge-with-human-preferences/)을 참고하세요.

### 절차 메모리

[절차 메모리(procedural memory)](https://en.wikipedia.org/wiki/Procedural_memory)는 사람과 AI 에이전트 모두에서 작업을 수행하는 데 사용되는 규칙을 기억하는 것입니다. 사람의 경우 절차 메모리는 기본적인 운동 기능과 균형 감각으로 자전거를 타는 것처럼 작업을 수행하는 방법에 대한 내재화된 지식과 같습니다. 반면 일화 메모리는 보조 바퀴 없이 처음 자전거를 타는 데 성공한 때나 경치 좋은 길을 따라 자전거를 탄 기억에 남는 일처럼 구체적인 경험을 회상하는 것입니다. AI 에이전트의 경우 절차 메모리는 에이전트의 기능을 함께 결정하는 모델 가중치, 에이전트 코드, 에이전트 프롬프트의 조합입니다.

실제로 에이전트가 모델 가중치를 수정하거나 코드를 다시 작성하는 일은 상당히 드뭅니다. 하지만 에이전트가 자신의 프롬프트를 수정하는 일은 더 흔합니다.

에이전트의 지시를 다듬는 효과적인 접근법 중 하나는 ["리플렉션(Reflection)"](https://blog.langchain.dev/reflection-agents/) 또는 메타 프롬프팅입니다. 에이전트의 현재 지시(예: 시스템 프롬프트)를 최근 대화나 명시적인 사용자 피드백과 함께 에이전트에 프롬프트로 제공합니다. 그러면 에이전트가 이 입력을 바탕으로 자신의 지시를 다듬습니다. 이 방법은 에이전트가 상호작용에서 배우고 적응할 수 있으므로, 지시를 미리 명시하기 어려운 작업에 특히 유용합니다.

예를 들어 LangChain 팀은 외부 피드백과 프롬프트 재작성을 사용해 Twitter에 올릴 고품질 논문 요약을 만드는 [트윗 생성기](https://www.youtube.com/watch?v=Vn8A3BxfplE)를 만들었습니다. 이 경우 구체적인 요약 프롬프트를 *선험적으로* 명시하기는 어려웠지만, 사용자가 생성된 트윗을 비평하고 요약 과정을 개선할 방법에 대한 피드백을 제공하기는 꽤 쉬웠습니다.

아래 의사 코드는 LangGraph 메모리 [스토어](https://docs.langchain.com/oss/python/langgraph/stores)로 이를 구현하는 방법을 보여 줍니다. 스토어를 사용해 프롬프트를 저장하고, `update_instructions` 노드로 현재 프롬프트(와 `state["messages"]`에 담긴 사용자와의 대화 피드백)를 가져와 프롬프트를 업데이트하고, 새 프롬프트를 스토어에 다시 저장합니다. 그런 다음 `call_model`이 스토어에서 업데이트된 프롬프트를 가져와 응답을 생성하는 데 사용합니다.

```python
# Node that *uses* the instructions
def call_model(state: State, store: BaseStore):
    namespace = ("agent_instructions", )
    instructions = store.get(namespace, key="agent_a")[0]
    # Application logic
    prompt = prompt_template.format(instructions=instructions.value["instructions"])
    ...

# Node that updates instructions
def update_instructions(state: State, store: BaseStore):
    namespace = ("instructions",)
    instructions = store.search(namespace)[0]
    # Memory logic
    prompt = prompt_template.format(instructions=instructions.value["instructions"], conversation=state["messages"])
    output = llm.invoke(prompt)
    new_instructions = output['new_instructions']
    store.put(("agent_instructions",), "agent_a", {"instructions": new_instructions})
    ...
```

![지시 업데이트](../../../langchain/img/update-instructions.png.webp)

### 메모리 쓰기

에이전트가 메모리를 쓰는 주요 방법은 ["핫 패스에서"](#in-the-hot-path)와 ["백그라운드에서"](#in-the-background) 두 가지입니다.

![핫 패스와 백그라운드 비교](../../../langchain/img/hot_path_vs_background.png.webp)

#### 핫 패스에서

런타임 중에 메모리를 만드는 것에는 장점과 어려움이 모두 있습니다. 긍정적인 면으로는 실시간으로 업데이트할 수 있어 새 메모리를 이후 상호작용에서 바로 사용할 수 있습니다. 메모리가 만들어지고 저장될 때 사용자에게 알릴 수 있으므로 투명성도 확보됩니다.

하지만 이 방법에는 어려움도 있습니다. 메모리에 무엇을 커밋할지 결정하는 새 도구가 에이전트에 필요하면 복잡도가 높아질 수 있습니다. 또한 메모리에 무엇을 저장할지 추론하는 과정이 에이전트 지연 시간에 영향을 줄 수 있습니다. 마지막으로 에이전트가 메모리 생성과 다른 책임을 동시에 처리해야 하므로, 만들어지는 메모리의 양과 품질에 영향을 줄 수 있습니다.

예를 들어 ChatGPT는 [save_memories](https://openai.com/index/memory-and-new-controls-for-chatgpt/) 도구를 사용해 메모리를 콘텐츠 문자열로 업서트하며, 사용자 메시지마다 이 도구를 사용할지 여부와 방법을 결정합니다. 참조 구현은 [memory-agent](https://github.com/langchain-ai/memory-agent) 템플릿을 참고하세요.

#### 백그라운드에서

메모리를 별도의 백그라운드 작업으로 만들면 여러 장점이 있습니다. 주 애플리케이션의 지연 시간을 없애고, 애플리케이션 로직을 메모리 관리와 분리하고, 에이전트가 작업에 더 집중하게 합니다. 중복 작업을 피하도록 메모리를 만드는 시점을 유연하게 정할 수도 있습니다.

하지만 이 방법에도 자체적인 어려움이 있습니다. 업데이트가 드물면 다른 스레드에 새 컨텍스트가 없을 수 있으므로 메모리 쓰기의 빈도를 정하는 것이 매우 중요합니다. 메모리 형성을 언제 일으킬지 결정하는 것도 중요합니다. 일반적인 전략으로는 정해진 시간 뒤에 예약하기(새 이벤트가 발생하면 다시 예약), cron 일정 사용하기, 사용자나 애플리케이션 로직이 수동으로 일으키게 하기가 있습니다.

참조 구현은 [memory-service](https://github.com/langchain-ai/memory-template) 템플릿을 참고하세요.

### 메모리 저장소

LangGraph는 장기 메모리를 [스토어](https://docs.langchain.com/oss/python/langgraph/stores)에 JSON 문서로 저장합니다. 각 메모리는 (폴더와 비슷한) 사용자 지정 `namespace`와 (파일 이름과 같은) 고유한 `key` 아래에 구성됩니다. 네임스페이스에는 정보를 쉽게 정리할 수 있도록 사용자 ID, 조직 ID, 기타 레이블을 포함하는 경우가 많습니다. 이 구조로 메모리를 계층적으로 구성할 수 있습니다. 네임스페이스에 걸친 검색은 콘텐츠 필터를 통해 지원됩니다.

```python
from langgraph.store.memory import InMemoryStore

def embed(texts: list[str]) -> list[list[float]]:
    # Replace with an actual embedding function or LangChain embeddings object
    return [[1.0, 2.0] * len(texts)]

# InMemoryStore saves data to an in-memory dictionary. Use a DB-backed store in production use.
store = InMemoryStore(index={"embed": embed, "dims": 2})
user_id = "my-user"
application_context = "chitchat"
namespace = (user_id, application_context)
store.put(
    namespace,
    "a-memory",
    {
        "rules": [
            "User likes short, direct language",
            "User only speaks English & python",
        ],
        "my-key": "my-value",
    },
)
# get the "memory" by ID
item = store.get(namespace, "a-memory")
# search for "memories" within this namespace, filtering on content equivalence, sorted by vector similarity
items = store.search(
    namespace, filter={"my-key": "my-value"}, query="language preferences"
)
```

메모리 스토어에 대한 자세한 내용은 [지속성](https://docs.langchain.com/oss/python/langgraph/stores) 안내서를 참고하세요.

## 더 알아보기

- [컨텍스트 개념 개요](context.md)
- [LangChain의 단기 메모리](../short-term-memory.md)
- [LangGraph의 메모리](https://docs.langchain.com/oss/python/langgraph/add-memory)
