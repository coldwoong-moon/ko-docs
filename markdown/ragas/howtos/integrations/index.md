<!-- 원문: https://docs.ragas.io/en/stable/howtos/integrations/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 통합

Ragas는 프레임워크이며 다양한 프레임워크 및 도구와 통합할 수 있으므로,
자신의 도구 체인에서 Ragas를 사용할 수 있습니다. 원하는 도구가 지원되지 않으면
자유롭게 [이슈](https://github.com/vibrantlabsai/ragas/issues/new)를 등록해 주세요. 기꺼이
살펴보겠습니다 🙂


## 프레임워크

- [Amazon Bedrock](amazon_bedrock.md) - Amazon Bedrock은 지능형 에이전트와 통합 AI 솔루션을 구축, 배포, 확장하기 위한 관리형 프레임워크입니다. 자세한 내용은 [여기](https://aws.amazon.com/bedrock/)에서 확인할 수 있습니다.
- [Haystack](haystack.md) - Haystack은 사용자 지정할 수 있고 운영 환경에 바로 쓸 수 있는 LLM 애플리케이션을 만드는 LLM 오케스트레이션 프레임워크입니다. 자세한 내용은 [여기](https://haystack.deepset.ai/)에서 확인할 수 있습니다.
- [Griptape](griptape.md) - Griptape 프레임워크는 LLM, RAG 등에 대한 유연한 추상화로 생성형 AI 애플리케이션 개발을 간소화합니다. 자세한 내용은 [여기](https://docs.griptape.ai/stable/griptape-framework/)에서 확인할 수 있습니다.
- [Langchain](langchain.md) - Langchain은 LLM 애플리케이션을 만들기 위한 프레임워크입니다. 자세한 내용은 [여기](https://www.langchain.com/)에서 확인할 수 있습니다.
- [RAG용 LlamaIndex](_llamaindex.md) - LlamaIndex는 RAG 애플리케이션을 만들기 위한 프레임워크입니다. 자세한 내용은 [여기](https://www.llamaindex.ai/)에서 확인할 수 있습니다.
- [에이전트용 LlamaIndex](llamaindex_agents.md) - LlamaIndex를 사용하면 지능적이고 반자율적인 에이전트를 만들 수 있습니다. 자세한 내용은 [여기](https://www.llamaindex.ai/)에서 확인할 수 있습니다.
- [LlamaStack](llama_stack.md) - 로컬, 클라우드, 모바일에 걸쳐 생성형 AI 앱을 구축하고 배포하기 위한 Meta의 통합 프레임워크입니다. [문서](https://llama-stack.readthedocs.io/en/latest/)를 참고하세요.
- [OCI Gen AI](oci_genai.md) - Oracle Cloud Infrastructure Generative AI는 RAG 평가를 위해 Cohere, Meta, Mistral 모델을 포함한 다양한 LLM 모델에 대한 접근을 제공합니다.
- [R2R](r2r.md) - R2R은 운영 환경에 바로 쓸 수 있는 기능을 갖춘 AI 검색 증강 생성(RAG)용 올인원 솔루션입니다. 자세한 내용은 [여기](https://r2r-docs.sciphi.ai/introduction)에서 확인할 수 있습니다.
- [Swarm](swarm_agent_evaluation.md) - Swarm은 여러 AI 에이전트를 오케스트레이션하는 프레임워크입니다. 자세한 내용은 [여기](https://github.com/openai/swarm)에서 확인할 수 있습니다.

## 추적 도구

LLM 호출을 추적하는 데 도움을 주는 도구를 Ragas와 통합하면 평가자 LLM의 추적을 얻을 수 있습니다.

-  [Arize Phoenix](_arize.md) - Arize는 LLM의 관측 가능성과 디버깅을 위한 플랫폼입니다. 자세한 내용은 [여기](https://phoenix.arize.com/)에서 확인할 수 있습니다.
- [LangSmith](langsmith.md) - LangSmith는 LLM의 관측 가능성과 디버깅을 위한 LangChain의 플랫폼입니다. 자세한 내용은 [여기](https://www.langchain.com/langsmith)에서 확인할 수 있습니다.
