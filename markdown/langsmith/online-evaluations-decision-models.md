<!-- 원문: https://docs.langchain.com/langsmith/online-evaluations-decision-models | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 결정 모델 온라인 평가자 설정하기

결정 모델을 심사자로 사용해 LangSmith에서 프로덕션 트레이스를 평가하고 타입이 지정된 각 답변을 피드백으로 기록합니다.

[온라인 평가](evaluation-concepts.md#online-evaluations)는 프로덕션 트레이스에 대한 실시간 피드백을 제공합니다. 온라인 평가자는 LLM, 결정 모델, 궤적 모델을 심사자로 사용할 수 있습니다. 이 페이지에서는 결정 모델을 다룹니다. 다른 모델은 [LLM-as-a-judge 온라인 평가자 설정하기](online-evaluations-llm-as-judge.md)와 [궤적 모델 온라인 평가자 설정하기](https://docs.langchain.com/langsmith/online-evaluations-trajectory-model)를 참고하세요.

!!! note

    온라인 평가자는 기본적으로 트레이스 보존을 연장합니다. 에이전트 환경이 기본 보존을 사용한다면 [개별 평가자에 대해 제외](evaluators.md#manage-evaluator-trace-retention)할 수 있습니다. 다른 작업이 여전히 해당 트레이스를 연장할 수 있습니다. [조직이나 워크스페이스에 대해 확장 보존이 비활성화](https://docs.langchain.com/langsmith/data-purging-compliance#disable-extended-trace-retention)되어 있으면, 저장된 환경 기본값과 관계없이 새로운 보존 업그레이드 없이 평가가 계속됩니다.

## 결정 모델

[결정 모델](https://docs.langchain.com/oss/python/langchain/decision-models)은 텍스트에 대한 구조화된 질문에 답하고, 자유 형식 텍스트 대신 확률, 선택한 옵션, 점수 같은 타입이 지정된 답변을 반환합니다. [LLM Gateway의 결정 모델](https://docs.langchain.com/langsmith/llm-gateway-decision-models)을 사용해 LangSmith를 통해 호출하세요. 결정 모델을 심사자로 사용하면 LangSmith는 정의한 각 질문의 답변을 자체 피드백 키로 기록합니다. 출력 스키마를 작성하거나 자유 형식의 추론을 파싱할 필요가 없습니다.

### 지원되는 모델

LangSmith는 에이전트 환경과 데이터셋 모두에서 평가자용 OpenAI 및 TypeSafe 결정 모델을 지원합니다. 다른 제공자나 자체 서버를 통해 결정 모델을 호출하려면 OpenAI-Decisions 호환 또는 TypeSafe 호환 엔드포인트를 사용하세요. [호환되는 결정 모델 제공자에 연결하기](compatible-decision-model-provider.md)를 참고하세요.

| 모델 | 제공자 | 설정 |
|-------|----------|-------|
| [`gpt-6-luna`](https://docs.langchain.com/langsmith/llm-gateway-decision-models#use-openai-decision-models) | **OpenAI** | 워크스페이스 시크릿으로 저장된 OpenAI API 키가 필요합니다. 기본값은 `OPENAI_API_KEY`입니다. |
| [Jev](https://docs.langchain.com/langsmith/llm-gateway-decision-models#use-typesafe-jev) | **TypeSafe** | 워크스페이스 시크릿으로 저장된 TypeSafe API 키가 필요합니다. 기본값은 `TYPESAFE_API_KEY`입니다. |

!!! note

    결정 모델 평가자는 LangSmith UI나 [LangSmith REST API 또는 SDK](decision-model-evaluator.md#create-the-evaluator-with-the-api)로 만들 수 있습니다. 자신의 애플리케이션에서 LLM Gateway를 통해 결정 모델을 호출하려면 [LLM Gateway의 결정 모델](https://docs.langchain.com/langsmith/llm-gateway-decision-models)을 참고하세요.

### 질문 유형

결정 모델 평가자에 추가하는 각 질문은 세 가지 유형 중 하나입니다. 전체 정의는 [TypeSafe 프리미티브 문서](https://docs.typesafe.ai/primitives)나 [OpenAI Decisions 안내](https://developers.openai.com/api/docs/guides/decisions)를 참고하세요.

- **Predicate** 또는 **Noul**: 연속적인 불리언입니다. OpenAI 모델과 OpenAI-Decisions 호환 엔드포인트는 이 유형을 **Predicate**로, TypeSafe 모델과 TypeSafe 호환 엔드포인트는 **Noul**로 표시합니다. 진술이 참일 확률을 0에서 1 사이로 반환합니다. 1에 가까운 값은 예, 0에 가까운 값은 아니요를 뜻하고, 0.5에 가까운 값은 모델이 확신하지 못함을 뜻합니다. 출력에 개인 식별 정보가 포함되어 있는지 여부처럼 예/아니요 검사에 사용하세요. 지침을 예/아니요 질문으로 작성하고, 선택적으로 참과 거짓의 의미를 설명합니다.
- **Choice**: 고정된 순서 없는 목록에서 옵션 하나를 고릅니다. 예를 들어 사용자가 질문(`question`)을 하는지, 요청(`request`)을 하는지, 둘 다 아닌지(`other`) 분류할 때 사용합니다. 각 옵션에 이름을 지정하고, 이름만으로 뜻이 분명하지 않으면 설명도 지정하세요.
- **Score**: 순서가 있는 수준에 따라 상태를 평가합니다. 예를 들어 사용자가 차분한 상태부터 매우 화난 상태까지 얼마나 불만스러운지 평가합니다. 수준 0부터 순서대로 수준을 정의하세요. 점수는 두 수준 사이에 올 수 있습니다.

OpenAI Decisions API에는 predicate의 참과 거짓 설명을 위한 필드가 없습니다. OpenAI 모델과 OpenAI-Decisions 호환 엔드포인트에서는 LangSmith가 이를 질문의 지침에 덧붙입니다.

LangSmith는 결정 모델 질문에 다음 한도를 적용합니다.

| 한도 | 값 |
|-------|-------|
| choice 질문당 옵션 | 2~255 |
| score 질문당 수준 | 2~10 |

### 답변을 피드백 키에 매핑하기

각 질문의 이름은 평가된 실행이나 스레드의 피드백 키가 됩니다. LangSmith는 타입이 지정된 각 답변을 다음과 같이 피드백으로 변환합니다.

| 질문 유형 | 피드백 필드 | 값 |
|---------------|----------------|-------|
| Predicate 또는 Noul | `score` | 0에서 1 사이의 숫자 |
| Choice | `value` | 선택된 옵션의 이름 |
| Score | `score` | 0에서 가장 높은 수준의 인덱스 사이의 숫자. 예를 들어 수준이 네 개인 질문은 0에서 3 사이의 점수를 반환합니다. |

피드백에는 점수나 값만 저장됩니다. choice 및 score 질문의 `probabilities`와 `confidence`를 포함한 모델의 전체 답변은 평가자의 트레이스에 나타납니다. LangSmith는 평가자의 추적을 켰을 때만 이 트레이스를 기록합니다. 새 평가자는 추적이 꺼진 상태로 시작합니다. 추적을 켜고 트레이스를 열려면 [평가자 실행 추적하기](evaluators.md#trace-evaluator-runs)를 참고하세요. 각 답변은 표준 피드백이므로 다른 평가자의 피드백과 마찬가지로 이를 필터링하고, 차트로 만들고, 알림을 설정하고, 이를 기준으로 [자동화](rules.md)를 트리거할 수 있습니다.

질문 이름은 다른 피드백 키와 같은 제한을 따르며 평가자 안에서 고유해야 합니다.

## 결정 모델 온라인 평가자 추가하기

결정 모델 평가자에는 LangSmith Plus 또는 Enterprise [플랜](https://docs.langchain.com/langsmith/pricing-plans)이 필요합니다. [BYOC](https://docs.langchain.com/langsmith/byoc) 배포에서는 사용할 수 없습니다.

결정 모델 온라인 평가자를 추가하려면 다음과 같이 합니다.

1. [LangSmith UI](https://smith.langchain.com)에서 에이전트를 선택하고 **Tracing**으로 이동해 환경을 선택합니다.
1. **Online Evaluators** 탭을 클릭합니다.
1. **+ Evaluator**를 클릭해 **Configure Evaluator** 패널을 엽니다.
1. **Create from scratch** 아래에서 **Decision Model Evaluator**를 선택한 다음 평가자의 이름을 지정합니다.
1. 결정 모델을 선택하고, 실행 또는 스레드 변수를 **State**에 매핑하고, 질문을 추가합니다. 각 설정은 [결정 모델 평가자를 정의하는 방법](decision-model-evaluator.md)을 참고하세요.
1. (선택 사항) [필터](online-evaluations-llm-as-judge.md#apply-a-filter-to-runs-that-trigger-the-evaluator)를 적용하거나, [샘플링 비율](online-evaluations-llm-as-judge.md#configure-a-sampling-rate)을 설정하거나, [과거 실행이나 스레드에 규칙을 적용](online-evaluations-llm-as-judge.md#apply-a-rule-to-past-runs-or-threads)합니다. 이 설정은 LLM-as-a-judge 온라인 평가자에서와 같은 방식으로 동작합니다.

    **Trigger On**이 **Threads**로 설정되어 있으면 [검색 표시줄](online-evaluations-llm-as-judge.md#filter-with-the-search-bar) 필터를 추가하지 마세요. 스레드에서 실행되는 결정 모델 평가자는 검색 표시줄 필터와 함께 저장할 수 없습니다.

1. 평가자를 저장하려면 **Create** 또는 **Save**를 클릭합니다.

평가자는 필터와 일치하는 새 실행이나 스레드를 각각 검사합니다. 각 질문의 답변은 자체 피드백 키 아래에 나타납니다.

## 함께 보기

- [결정 모델 평가자를 정의하는 방법](decision-model-evaluator.md): 모델, 상태, 질문을 설정합니다.
- [호환되는 결정 모델 제공자에 연결하기](compatible-decision-model-provider.md): 기본 URL 형식과 엔드포인트 예.
- [LLM Gateway의 결정 모델](https://docs.langchain.com/langsmith/llm-gateway-decision-models): 자신의 애플리케이션에서 LLM Gateway를 통해 결정 모델을 호출합니다.
