<!-- 원문: https://deepeval.com/tutorials/medical-chatbot/introduction | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 챗봇 평가 소개

**OpenAI**, **LangChain**, **Qdrant**, **DeepEval**을 사용해 개발부터 배포까지 신뢰할 수 있는 **LLM 기반 의료 챗봇**을 만들고 평가하는 방법을 배웁니다.

- **DeepEval**
- **OpenAI**
- **Qdrant**
- **LangChain**

!!! note "Note"
    **멀티턴 챗봇**을 다루고 있다면 이 튜토리얼이 도움이 됩니다. 신뢰할 수 있는 *멀티턴 챗봇*을 만드는 전체 과정과 `deepeval`로 평가하는 방법을 살펴보겠습니다

## 시작하기

튜토리얼의 원하는 섹션으로 바로 이동하거나, 계속 읽으며 흐름을 따라가세요.

- [**챗봇 만들기**](development.md)
    - OpenAI로 만들기
    - Qdrant를 지식 베이스로 사용하기
    - 오케스트레이션을 위한 LangChain
- [**멀티턴 대화 평가하기**](evaluation.md)
    - 멀티턴 테스트 케이스 사용 방법 배우기
    - 멀티턴 지표 선택하고 만들기
    - 데이터셋으로 LLM 평가 파이프라인 설정하기
    - 의료 챗봇의 약점 파악하기
- [**프롬프트, 모델 등 개선하기**](improvement.md)
    - 지표 점수로 기존 시스템 프롬프트 개선하기
    - 새 프롬프트로 여러 모델 실험하기
    - 회귀 테스트를 실행하고 올바른 방향으로 반복했는지 파악하기
- [**운영 환경에서 평가 설정하기**](evals-in-prod.md)
    - 첫 번째 LLM 완성 호출을 추적하고 대화로 묶기
    - 운영 환경에 가져갈 지표를 정하고 코드에서 정의하기
    - 운영 환경의 고위험 완성에 대해 그때그때 알림 받기

## 무엇을 평가하나요?

이 튜토리얼에서는 DeepEval을 사용해 **의료 챗봇**의 다음 능력을 평가하고 테스트하는 방법을 배웁니다.

- 증상 진단
- 예약 잡기

이 챗봇은 **멀티턴 대화형 에이전트**입니다. 즉, 이전 메시지를 기억하고, 후속 질문을 처리하고, 전체 대화를 바탕으로 행동을 취할 수 있습니다. 실제 환경에서 챗봇이 어떤 모습일지 더 잘 이해할 수 있도록 보기 좋은 UI를 보여 드리겠습니다.

![사용자가 오전 9시 30분 예약을 잡고, 어시스턴트가 이름, 이메일, 생년월일을 받은 뒤 예약을 확정하는 의료 챗봇 UI](../../../../deepeval/media/screenshots/example-apps/medical-chatbot.webp)

다음 섹션에서는 OpenAI, Qdrant, LangChain으로 만든 챗봇 구현을 살펴보는 것으로 시작하겠습니다.

!!! tip "Tip"
    대신 [평가 섹션](https://deepeval.com/tutorials/medical-chatbot/tutorial-medical-chatbot-evaluation)으로 바로 건너뛸 수도 있습니다.
