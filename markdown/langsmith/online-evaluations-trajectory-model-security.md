<!-- 원문: https://docs.langchain.com/langsmith/online-evaluations-trajectory-model-security | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# raven-1 보안

raven-1이 평가 데이터를 처리하는 방식과 LangSmith에서 그 사용을 제어하는 방법입니다.

이 페이지에서는 raven-1이 평가 데이터를 처리하는 방식과 LangSmith에서 제어할 수 있는 항목을 설명합니다.

!!! note

    마지막 검토일: 2026년 12월 21일.

## raven-1은 기본적으로 켜져 있나요?

raven-1은 LangSmith 평가자와 LangSmith LLM Gateway를 통한 직접 호출 모두에서 기본적으로 꺼져 있습니다. 활성화하려면 [조직 관리자](rbac.md#organization-admin)가 [raven-1을 켜고](https://docs.langchain.com/langsmith/online-evaluations-trajectory-model#turn-on-raven-1) 데이터 처리 약관에 동의해야 합니다.

## raven-1은 어떤 데이터를 사용하나요?

평가할 때 LangSmith는 평가자의 질문과 스레드의 궤적을 추론 서비스로 보냅니다. 궤적의 메시지에 있는 이미지, 오디오, 파일도 포함됩니다. raven-1은 텍스트를 바탕으로 답합니다.

## raven-1은 ZDR인가요?

예. raven-1 추론은 처리하는 콘텐츠에 대해 데이터를 보존하지 않습니다(zero data retention, ZDR). 이는 평가자 피드백이나 트레이스처럼 LangSmith가 워크스페이스에 저장하는 내용을 바꾸지 않습니다. [raven-1은 무엇을 어디에 저장하나요?](#what-does-raven-1-store-and-where)를 참고하세요.

## raven-1은 무엇을 어디에 저장하나요?

raven-1은 콘텐츠를 메모리에서 처리하며, 추론 코드는 그 콘텐츠를 디스크, 큐, 영구 저장소에 쓰지 않습니다. raven-1의 추론 서비스는 요청 콘텐츠를 로그에 남기지 않습니다. 로그에는 요청 크기, 개수, 시간, 오류 유형 같은 메타데이터만 기록됩니다. [LLM Gateway](https://docs.langchain.com/langsmith/trajectory-model-llm-gateway)를 통해 raven-1을 직접 호출하면, 데이터 정책이 [트레이스 콘텐츠 저장](https://docs.langchain.com/langsmith/llm-gateway-data-policy#store-trace-content)을 켠 경우에만 워크스페이스의 게이트웨이 트레이스가 요청 콘텐츠를 저장합니다.

LangSmith는 평가자의 답변을 워크스페이스에 피드백으로 저장합니다. 피드백 근거는 인용한 텍스트의 사본이 아니라 트레이스에 대한 참조를 사용합니다. [평가자 추적을 활성화](evaluators.md#trace-evaluator-runs)하면 LangSmith는 평가자의 입력과 출력도 워크스페이스의 트레이스에 저장합니다. UI에서 평가자를 만들면 [평가된 트레이스의 확장 보존](evaluators.md#manage-evaluator-trace-retention)이 기본적으로 켜집니다.

## 내 데이터가 모델 학습에 사용되나요?

LangChain은 raven-1로 보낸 데이터나 raven-1의 답변을 모델 학습이나 파인튜닝에 사용하지 않습니다.

## 내 데이터는 어디에서 처리되나요?

raven-1은 미국에서만 추론을 실행합니다. 조직이 미국 외의 LangSmith 리전을 사용한다면 raven-1로 보낸 데이터는 그 리전을 벗어나 미국에서 처리됩니다. 조직 관리자는 [raven-1을 켤](https://docs.langchain.com/langsmith/online-evaluations-trajectory-model#turn-on-raven-1) 때 미국에서의 처리에 동의합니다.

## 누가 raven-1 데이터를 처리하나요?

Modal Labs가 미국에서 raven-1 추론을 실행합니다. [LangChain 하위 처리자 목록](https://trust.langchain.com/subprocessors)을 참고하세요.

## 민감한 데이터가 raven-1에 들어가지 않게 하거나 raven-1을 끄려면 어떻게 하나요?

평가를 위해 제출하는 데이터에서 민감한 콘텐츠를 빼세요. 예를 들어 LangSmith로 보내기 전에 [트레이스 입력과 출력을 마스킹](mask-inputs-outputs.md)합니다. 조직의 raven-1 평가자를 일시 정지하려면 [조직 관리자](rbac.md#organization-admin)가 [raven-1을 끌](https://docs.langchain.com/langsmith/online-evaluations-trajectory-model#turn-on-raven-1) 수 있습니다.

## raven-1에는 어떤 규정 준수 범위가 적용되나요?

raven-1은 LangSmith를 통해 사용하며, LangSmith에는 LangChain의 SOC 2 Type II 증명과 ISO/IEC 27001 인증이 적용됩니다. [보안 개요](https://docs.langchain.com/langsmith/security-overview)를 참고하세요. 추론 데이터 보존에 대해서는 [raven-1은 ZDR인가요?](#is-raven-1-zdr)를 참고하세요.

raven-1은 [베타](https://docs.langchain.com/langsmith/release-stages#beta)입니다. 감사 보고서와 기타 규정 준수 문서는 [LangChain Trust Center](https://trust.langchain.com/)를 참고하세요.

## 함께 보기

- [궤적 모델 평가자](https://docs.langchain.com/langsmith/online-evaluations-trajectory-model)
- [릴리스 단계](https://docs.langchain.com/langsmith/release-stages)
- [트레이스에 민감한 데이터가 기록되지 않도록 하기](mask-inputs-outputs.md)
- [LangChain Trust Center](https://trust.langchain.com/)

## 문의

raven-1에 관한 보안 문의는 [trust@langchain.dev](mailto:trust@langchain.dev)로 이메일을 보내세요.
