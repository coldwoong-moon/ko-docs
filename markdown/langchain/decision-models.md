<!-- 원문: https://docs.langchain.com/oss/python/langchain/decision-models | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 결정 모델

LangChain의 공유 결정 모델 인터페이스인 BaseDecisionModel로 텍스트, 메시지, 구조화된 상태에 대한 타입이 지정된 질문에 답합니다.

결정 모델(decision model)은 텍스트, 메시지, 기타 입력에 대한 구조화된 질문에 답하고, 생성된 산문 대신 타입이 지정된 답을 반환합니다. 예를 들어 티켓이 긴급할 확률을 반환하거나, 라우팅할 팀을 고르거나, 장애가 얼마나 심각해 보이는지 점수를 매길 수 있습니다.

자유 형식의 모델 텍스트를 파싱하지 않고 코드가 답에 따라 바로 동작해야 할 때 결정 모델을 사용하세요. 채팅 [모델](models.md)은 메시지를 생성하고, 결정 모델은 입력을 분류하거나 점수를 매깁니다.

[`BaseDecisionModel`](https://reference.langchain.com/python/langchain-core/decisions/base/BaseDecisionModel)은 `langchain_core.decisions`의 공유 인터페이스입니다. 제공자 패키지가 이를 구현하므로 질문이나 답의 처리를 다시 작성하지 않고 분류기를 바꿀 수 있습니다.

!!! note

    결정 모델에는 `langchain-core>=1.8.0`이 필요합니다.

제공자 설정과 모델 ID는 [결정 모델 통합](https://docs.langchain.com/oss/python/integrations/decision_models/index)을 참고하세요.

!!! tip

    [LangSmith](https://docs.langchain.com/langsmith/observability)는 각 결정 모델 호출을 추적하므로 실행의 나머지 부분과 함께 상태, 질문, 타입이 지정된 답을 살펴볼 수 있습니다. 설정하려면 [추적 빠른 시작](https://docs.langchain.com/langsmith/trace-with-langchain)을 따르세요.

## 기본 사용법

[`BaseDecisionModel`](https://reference.langchain.com/python/langchain-core/decisions/base/BaseDecisionModel)을 구현한 제공자 클래스를 생성한 다음, 각 `invoke` 호출에 `state`와 이름 있는 `questions`를 함께 전달합니다. 상태를 공유하는 질문들은 한 번의 요청으로 답하므로, 판단마다 따로 호출하지 않고 여러 판단을 요청할 수 있습니다. 설치와 API 키는 제공자 페이지에서 다룹니다.

=== "TypeSafe"

    ```python
    from langchain_core.decisions import Choice, Noul, Score
    from langchain_typesafe import TypeSafeClassifier

    classifier = TypeSafeClassifier()

    response = classifier.invoke(
        {
            "state": (
                "The deploy failed twice and customers are seeing 500s. "
                "Can someone look now?"
            ),
            "questions": {
                "urgent": Noul(instructions="Does this need attention right now?"),
                "team": Choice(
                    instructions="Which team should pick this up?",
                    criteria={
                        "infra": "Deploys, availability, and on-call incidents.",
                        "billing": "Payments, invoices, and subscriptions.",
                    },
                ),
                "severity": Score(
                    instructions="How severe is the impact?",
                    criteria=["Cosmetic.", "Degraded for some users.", "Full outage."],
                ),
            },
        }
    )

    print(response.nouls["urgent"].noul)
    print(response.choices["team"].choice, response.choices["team"].confidence)
    print(response.scores["severity"].score)
    ```

    설정은 [TypeSafe](https://docs.langchain.com/oss/python/integrations/providers/typesafe)를 참고하세요.

=== "OpenAI"

    ```python
    from langchain_core.decisions import Choice, Noul, Score
    from langchain_openai.decisions import OpenAIClassifier

    classifier = OpenAIClassifier(model="gpt-6-luna")

    response = classifier.invoke(
        {
            "state": (
                "The deploy failed twice and customers are seeing 500s. "
                "Can someone look now?"
            ),
            "questions": {
                "urgent": Noul(instructions="Does this need attention right now?"),
                "team": Choice(
                    instructions="Which team should pick this up?",
                    criteria={
                        "infra": "Deploys, availability, and on-call incidents.",
                        "billing": "Payments, invoices, and subscriptions.",
                    },
                ),
                "severity": Score(
                    instructions="How severe is the impact?",
                    criteria=["Cosmetic.", "Degraded for some users.", "Full outage."],
                ),
            },
        }
    )

    print(response.nouls["urgent"].noul)
    print(response.choices["team"].choice, response.choices["team"].confidence)
    print(response.scores["severity"].score)
    ```

    설정은 [OpenAIClassifier](https://docs.langchain.com/oss/python/integrations/decision_models/openai_classifier)를 참고하세요.

=== "Google"

    ```python
    from langchain_core.decisions import Choice, Noul, Score
    from langchain_google_genai import GoogleGenAIClassifier

    classifier = GoogleGenAIClassifier(model="gemini-decision-1")

    response = classifier.invoke(
        {
            "state": (
                "The deploy failed twice and customers are seeing 500s. "
                "Can someone look now?"
            ),
            "questions": {
                "urgent": Noul(instructions="Does this need attention right now?"),
                "team": Choice(
                    instructions="Which team should pick this up?",
                    criteria={
                        "infra": "Deploys, availability, and on-call incidents.",
                        "billing": "Payments, invoices, and subscriptions.",
                    },
                ),
                "severity": Score(
                    instructions="How severe is the impact?",
                    criteria=["Cosmetic.", "Degraded for some users.", "Full outage."],
                ),
            },
        }
    )

    print(response.nouls["urgent"].noul)
    print(response.choices["team"].choice, response.choices["team"].confidence)
    print(response.scores["severity"].score)
    ```

    설정은 [Google Gemini Decisions](https://docs.langchain.com/oss/python/integrations/decision_models/google_generative_ai)를 참고하세요.

=== "Microsoft"

    ```python
    import os

    from langchain_azure_ai.decisions import AzureAIMicrosoftDecisionsClassifier
    from langchain_core.decisions import Choice, Noul, Score

    classifier = AzureAIMicrosoftDecisionsClassifier(
        project_endpoint=os.environ["AZURE_AI_PROJECT_ENDPOINT"],
        model="your-microsoft-decision-deployment",
    )

    response = classifier.invoke(
        {
            "state": (
                "The deploy failed twice and customers are seeing 500s. "
                "Can someone look now?"
            ),
            "questions": {
                "urgent": Noul(instructions="Does this need attention right now?"),
                "team": Choice(
                    instructions="Which team should pick this up?",
                    criteria={
                        "infra": "Deploys, availability, and on-call incidents.",
                        "billing": "Payments, invoices, and subscriptions.",
                    },
                ),
                "severity": Score(
                    instructions="How severe is the impact?",
                    criteria=["Cosmetic.", "Degraded for some users.", "Full outage."],
                ),
            },
        }
    )

    print(response.nouls["urgent"].noul)
    print(response.choices["team"].choice, response.choices["team"].confidence)
    print(response.scores["severity"].score)
    ```

    설정은 [Microsoft Foundry Decisions](https://docs.langchain.com/oss/python/integrations/decision_models/azure_ai)를 참고하세요. Azure OpenAI Decisions 배포에는 그 페이지의 `AzureAIOpenAIApiDecisionsClassifier`를 사용하세요.

답은 제공한 질문 이름을 키로 합니다. 타입별로 필터링된 맵(`nouls`, `choices`, `scores`, 지원되는 경우 `boxes`)이나 `answers`를 통해 접근합니다. 신뢰도와 확률 필드는 직접 정한 임계값과 함께 사용하세요. 인터페이스는 기본 기준값을 적용하지 않습니다.

`state`는 문자열, 구조화된 JSON, [LangChain 메시지](messages.md)일 수 있습니다. 각 어댑터가 받는 미디어 타입은 제공자 페이지에 문서화되어 있습니다.

## 질문 타입

`langchain_core.decisions`는 네 가지 질문 타입을 정의합니다. 모든 제공자가 모든 타입을 지원하지는 않습니다. 예를 들어 일부 어댑터는 `Box`를 거부합니다.

- **`Noul`**: 이진 판단. 답이 '예'일 확률을 반환합니다. `0.5`에 가까운 값은 중간 정도의 심각도가 아니라 불확실성을 뜻합니다. 순서가 있는 척도에는 `Score`를 우선하세요. 일부 제공자 API는 이 타입을 **predicate**라고 부릅니다.
- **`Choice`**: 고정되고 순서가 없는 집합에서 레이블 하나를 선택합니다. 답에는 선택된 레이블, 각 선택지의 확률, 신뢰도 값이 포함됩니다. 라우팅이나 의도 분류에 사용하세요.
- **`Score`**: 순서가 있는 등급에 따라 상태를 평가합니다. 반환되는 점수는 등급 인덱스의 확률 가중 평균이며 등급 사이의 값일 수 있습니다.
- **`Box`**: 상태에 있는 이미지에서 지시가 설명하는 것의 위치를 찾습니다. 답은 상자의 경계를 이미지 높이와 너비에 대한 비율로 제공합니다.

## 에이전트와 함께 사용하기

결정 기반 [미들웨어](middleware/overview.md)에서 결정 모델을 사용하려면 [`BaseDecisionModel`](https://reference.langchain.com/python/langchain-core/decisions/base/BaseDecisionModel)을 다음의 `classifier`로 전달합니다.

- [모델 라우터](middleware/built-in.md#model-router): 각 에이전트 실행을 처리할 채팅 모델을 선택합니다.
- [자동 모드](middleware/built-in.md#auto-mode): 나열된 도구 호출 중 결정 모델이 위험하다고 판단한 것을 차단합니다.

## 관련 문서

- **[결정 모델 통합](https://docs.langchain.com/oss/python/integrations/decision_models/index)**

    제공자 어댑터를 살펴보고, 패키지를 설치하고, API 키를 설정합니다.

- **[LLM Gateway](https://docs.langchain.com/langsmith/llm-gateway-decision-models)**

    워크스페이스 비밀 값을 사용해 LangSmith를 통해 TypeSafe와 OpenAI 결정 모델을 호출합니다.

- **[결정 모델 평가자](https://docs.langchain.com/langsmith/online-evaluations-decision-models)**

    실행이나 스레드를 판단하고 타입이 지정된 각 답을 피드백으로 기록합니다.
