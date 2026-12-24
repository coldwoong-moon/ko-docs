<!-- 원문: https://deepeval.com/tutorials/rag-qa-agent/introduction | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# RAG 에이전트 평가 튜토리얼

이 튜토리얼은 초기 개발부터 `deepeval`의 평가를 통한 반복적인 개선까지, 신뢰할 수 있는 **RAG(*Retrieval-Augmented Generation*) QA 에이전트**를
만드는 전체 과정을 안내합니다. 이 RAG QA 에이전트는 **OpenAI**, **LangChain**, **DeepEval**을 사용해 만듭니다.

- **OpenAI**
- **LangChain**
- **DeepEval**

!!! note "Note"
    이 튜토리얼은 **Theranos**라는 악명 높은 회사를 위한 RAG 기반 QA 에이전트를 만드는 데 초점을 맞춥니다. 하지만 이 튜토리얼에서 사용하는 개념과 관행은 모든 **RAG 기반 애플리케이션**에 적용할 수 있습니다. RAG 애플리케이션을 다루고 있다면 이 튜토리얼이 도움이 됩니다.

## 개요

DeepEval은 LLM 애플리케이션을 평가하고 반복 개선하는 데 도움이 되는 다양한 지표를 지원하는 오픈 소스 LLM 평가 프레임워크입니다.

아래 링크를 클릭해 이 튜토리얼의 원하는 단계로 이동할 수 있습니다.

- [**RAG 개발하기**](development.md)
    - OpenAI와 LangChain으로 RAG 만들기
    - OpenAI Embeddings 사용하기
    - LangChain의 벡터 저장소 사용하기
    - 완전한 RAG QA 에이전트 만들기
- [**검색기와 생성기 평가하기**](evaluation.md)
    - 평가 기준 정의하기
    - 검색기와 생성기를 따로 평가하기
    - RAG를 전체로 평가하기
    - 견고한 평가 파이프라인을 위한 데이터셋 만들기
- [**평가로 RAG 개선하기**](improvement.md)
    - 하이퍼파라미터 정의하기
    - DeepEval로 여러 구성 테스트하기
    - RAG에 가장 좋은 하이퍼파라미터 조합 찾기
- [**운영 환경에서 RAG 배포하고 테스트하기**](evals-in-prod.md)
    - QA마다 RAG 구성 요소 추적하기
    - 운영 환경에 적용할 지표 선택하기
    - 지식 베이스에 새 문서를 푸시할 때마다 RAG 테스트하기

## 무엇을 평가하나요

**RAG(검색 증강 생성)** 에이전트를 사용하면 기업이 대규모 모델을 파인튜닝하지 않고도 도메인에 특화된 어시스턴트를 만들 수 있습니다.
이 튜토리얼에서는 혈액 진단 회사인 **Theranos**에 대한 질문에 답하는 **RAG QA 에이전트**를 만듭니다. 에이전트의 다음 능력을 평가하겠습니다.

- 관련 있고 정확한 답 생성
- 질문에 대한 올바른 인용 제공

아래는 **Theranos** 내부의 RAG QA 에이전트가 어떤 모습일지 보여 주는 예시입니다.

![답 위에 접힌 인용 패널이 있고, NanoDrop 3000과 그 인증에 관한 질문에 답하는 QA 에이전트 웹 앱](../../../../deepeval/media/screenshots/example-apps/rag-qa-agent.webp)

이 튜토리얼의 다음 섹션에서는 올바른 데이터를 검색하고, 검색된 컨텍스트를 바탕으로 정확한 답을 생성하는
신뢰할 수 있는 RAG QA 에이전트를 만드는 방법을 배웁니다.
