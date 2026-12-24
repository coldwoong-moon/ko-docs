<!-- 원문: https://docs.langchain.com/langsmith/decision-model-evaluator | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 결정 모델 평가자를 정의하는 방법

결정 모델을 판정자로 사용하고, 각각 타입이 지정된 피드백을 반환하는 질문을 두는 LangSmith 평가자를 설정합니다.

결정 모델 평가자는 [결정 모델](https://docs.langchain.com/oss/python/langchain/decision-models)(decision model)을 판정자로 사용합니다. 정의한 각 질문은 타입이 지정된 답변을 반환하며, LangSmith는 이를 해당 질문의 피드백 키로 기록합니다.

이 안내에서는 [LangSmith UI](https://smith.langchain.com) 또는 [API](#create-the-evaluator-with-the-api)로 결정 모델 평가자를 정의하는 방법을 보여 줍니다. 데이터셋에 사용해 [실험에 평가를 자동으로 실행](bind-evaluator-to-dataset.md)하거나, [에이전트 환경](agent-environments.md)에 [온라인 평가자](online-evaluations-decision-models.md)로 사용할 수 있습니다. 대신 LLM을 판정자로 사용하려면 [LLM-as-a-judge 평가자를 정의하는 방법](llm-as-judge.md)을 참고하세요.

!!! note

    결정 모델 평가자는 LangSmith UI에서 만들거나 [LangSmith REST API 또는 SDK](#create-the-evaluator-with-the-api)로 만들 수 있습니다.

!!! note

    결정 모델 평가자를 사용하려면 LangSmith Plus 또는 Enterprise [플랜](https://docs.langchain.com/langsmith/pricing-plans)이 필요합니다. [BYOC](https://docs.langchain.com/langsmith/byoc) 배포에서는 사용할 수 없습니다.

## 1단계. 평가자 만들기

결정 모델 평가자는 결정 모델 제공자만, LLM-as-a-judge 평가자는 LLM 제공자만 제공합니다. LLM 판정자와 결정 모델 사이를 전환하려면 새 평가자를 만드세요.

결정 모델 평가자를 만들려면 다음과 같이 합니다.

1. 결정 모델 제공자의 API 키를 추가합니다. [워크스페이스 비밀 페이지를 열고](https://docs.langchain.com/langsmith/workspace-secrets#open-the-secrets-page) **+ Secret**을 클릭합니다.

    - OpenAI의 경우 **OpenAI**를 선택하고 OpenAI API 키를 붙여 넣습니다. LangSmith는 이를 워크스페이스 비밀 `OPENAI_API_KEY`로 저장합니다.
    - TypeSafe의 경우 **TypeSafe**를 선택하고 TypeSafe 계정의 키를 붙여 넣습니다. LangSmith는 이를 워크스페이스 비밀 `TYPESAFE_API_KEY`로 저장합니다.

    키를 다른 이름으로 저장하려면 **Custom**을 선택하고 원하는 비밀 이름을 입력합니다. 자세한 내용은 [비밀 추가하기](https://docs.langchain.com/langsmith/workspace-secrets#add-a-secret)를 참고하세요.

1. LangSmith UI에서 **Datasets & Experiments**에 있는 데이터셋의 **Evaluators** 탭 또는 **Tracing** 페이지에 있는 에이전트 환경의 **Online Evaluators** 탭을 열고 **+ Evaluator**를 클릭합니다.
1. **Configure Evaluator** 패널의 **Create from scratch**에서 **Decision Model Evaluator**를 선택합니다.
1. 평가자의 이름을 정합니다.

## 2단계. 평가자 구성하기

결정 모델 평가자는 자체 키 사용(BYOK) 방식으로 OpenAI와 TypeSafe 결정 모델을 지원합니다. 상태와 질문은 평가자 자체에서 정의합니다. 결정 모델 평가자는 [프롬프트 허브](prompt-context-hub.md#prompts)에서 프롬프트를 불러오거나 사용자 지정 출력 스키마를 사용할 수 없습니다. [퓨샷 예제](create-few-shot-evaluators.md)도 지원하지 않습니다. 결정 모델 평가자를 다른 데이터셋이나 에이전트 환경에서 재사용하려면 **Configure Evaluator** 패널에서 **Attach an existing evaluator**를 선택합니다.

### 모델

**Prompt & Model**에서 **Model Configuration**을 열고 제공자와 모델을 선택합니다.

- OpenAI의 경우 제공자로 **OpenAI**를 선택한 다음 결정 모델을 선택합니다. 키를 `OPENAI_API_KEY`가 아닌 이름으로 저장했다면 그 이름을 **API Key Name**에 입력합니다. **Apply**를 클릭합니다.
- TypeSafe의 경우 제공자로 **TypeSafe**를 선택한 다음 Jev 모델을 선택합니다. 키를 `TYPESAFE_API_KEY`가 아닌 이름으로 저장했다면 그 이름을 **API Key Name**에 입력합니다. **Apply**를 클릭합니다.
- OpenAI Decisions 호환 엔드포인트나 TypeSafe 호환 엔드포인트의 경우 **Other**에서 **OpenAI Decisions Compatible Endpoint** 또는 **TypeSafe Compatible Endpoint**를 선택하고 **Model**, **API Key Name**, **Base URL**을 입력한 다음 **Apply**를 클릭합니다. [호환되는 엔드포인트 사용하기](#use-a-compatible-endpoint)를 참고하세요.

!!! tip

    트레이스가 Jev의 컨텍스트 한도에 비해 너무 크면 Jev 모델 구성을 열고 **Extra Headers**에 값이 `true`인 `TypeSafe-Danger-Zone-Long-Context` 헤더를 추가합니다. 이 헤더는 각 요청의 컨텍스트 한도를 높입니다. 헤더가 있을 때와 없을 때의 한도는 TypeSafe 문서의 [Long context](https://docs.typesafe.ai/models#long-context)를 참고하세요.

지원되는 모델은 [지원되는 모델](online-evaluations-decision-models.md#supported-models)을 참고하세요.

#### 호환되는 엔드포인트 사용하기

호환되는 엔드포인트는 [OpenAI Decisions API](https://developers.openai.com/api/docs/guides/decisions)나 [TypeSafe System One API](https://docs.typesafe.ai)를 구현하는 임의의 서버를 평가자가 가리키게 합니다. OpenRouter나 직접 호스팅하는 결정 모델이 그 예입니다. 이 설정은 평가자에서 직접 합니다. 모델 구성으로도 저장할 수 있는 것은 TypeSafe 호환 엔드포인트뿐입니다. 설정, 설정 단계, 기본 URL 예제는 [호환되는 결정 모델 제공자에 연결하기](compatible-decision-model-provider.md)를 참고하세요.

### 상태

**State**는 결정 모델이 평가하는 컨텍스트입니다. 실행이나 예제의 변수를 여기에 매핑합니다.

- 데이터셋에서는 입력, 출력 또는 참조 출력을 매핑합니다.
- 에이전트 환경에서는 실행의 입력과 출력 같은 실행 또는 스레드 변수를 매핑합니다.

LLM 판정자용 프롬프트와 달리 상태에는 채점 지침을 포함하지 않아야 합니다. 대신 채점 기준은 질문에 넣으세요.

결정 모델은 텍스트만 평가합니다. 상태에 이미지 같은 멀티모달 콘텐츠가 포함되어 있으면 평가자 실행이 실패합니다.

### 질문

질문은 결정 모델 평가자가 사용하는 채점 기준입니다. 각 질문의 이름은 평가된 실행이나 스레드의 피드백 키가 됩니다. 질문을 정의하려면 다음과 같이 합니다.

1. **Feedback Configuration**에서 평가하려는 기준마다 질문을 하나씩 추가합니다.
1. 각 질문에 대해 **Name**을 입력하고 **Type**을 선택한 다음 **Instructions**를 작성합니다. 예/아니요 질문 유형은 OpenAI 모델과 OpenAI Decisions 호환 엔드포인트에서는 **Predicate**로, TypeSafe 모델과 TypeSafe 호환 엔드포인트에서는 **Noul**로 표시됩니다.
1. 질문 유형에 맞게 참과 거짓의 의미, 선택지 또는 수준을 정의합니다.

질문을 JSON으로 편집하려면 **Advanced**를 클릭합니다.

각 질문 유형이 반환하는 내용과 답변이 피드백에 매핑되는 방식은 [질문 유형](online-evaluations-decision-models.md#question-types)과 [답변을 피드백 키에 매핑하기](online-evaluations-decision-models.md#map-answers-to-feedback-keys)를 참고하세요.

## 3단계. 평가자 저장하기

평가자를 저장하려면 **Create** 또는 **Save**를 클릭합니다.

데이터셋에서는 새 실험마다 평가자가 실행됩니다. 에이전트 환경에서는 필터와 일치하는 들어오는 실행이나 스레드를 평가합니다. 필터, 샘플링 비율, 소급 적용에 대해서는 [결정 모델 온라인 평가자 설정하기](online-evaluations-decision-models.md)를 참고하세요.

## API로 평가자 만들기

한 번의 요청으로 결정 모델 평가자를 만들고 데이터셋이나 에이전트 환경에 연결하려면 `/api/v1/runs/rules/decision-models` 엔드포인트로 `POST` 요청을 보냅니다. 이 엔드포인트는 Jev, SemIf, OpenAI 결정 모델을 지원합니다. 각 질문의 키가 피드백 키가 됩니다.

LangSmith SDK는 Python에서는 `evaluators.create_decision_model()`(`langsmith>=0.14.16`, `Langsmith` 클라이언트), TypeScript에서는 `evaluators.createDecisionModel()`(`langsmith@>=0.11.5`)로 같은 엔드포인트를 호출합니다. 요청 본문과 같은 필드를 받습니다.

요청을 보내기 전에 [1단계](#step-1-create-the-evaluator)에서 설명한 대로 제공자의 API 키를 워크스페이스 비밀로 추가하세요.

다음 요청은 데이터셋에 Jev 평가자를 만듭니다. `LANGSMITH_API_KEY`를 LangSmith API 키로, `LANGSMITH_WORKSPACE_ID`를 데이터셋이 있는 워크스페이스의 ID로 설정하고, `<your-dataset-id>`를 평가할 데이터셋의 ID로 바꾸세요.

```bash
curl -X POST 'https://api.smith.langchain.com/api/v1/runs/rules/decision-models' \
  -H 'Content-Type: application/json' \
  -H "X-API-Key: $LANGSMITH_API_KEY" \
  -H "X-Tenant-Id: $LANGSMITH_WORKSPACE_ID" \
  -d '{
    "display_name": "answer-quality",
    "dataset_id": "<your-dataset-id>",
    "prompt": [["human", "Question: {{input}}\nAnswer: {{output}}"]],
    "variable_mapping": {"input": "input", "output": "output"},
    "provider": "typesafe",
    "model": "jev-latest",
    "questions": {
      "helpful": {
        "type": "noul",
        "instructions": "Does the answer address the question?",
        "yes": "It answers the question",
        "no": "It does not"
      },
      "tone": {
        "type": "choice",
        "instructions": "What is the tone of the answer?",
        "options": ["formal", "casual"]
      },
      "quality": {
        "type": "score",
        "instructions": "Rate the overall quality of the answer.",
        "levels": ["poor", "ok", "great"]
      }
    }
  }'
```

요청 본문은 다음 필드를 받습니다.

- **`display_name`**: 평가자 이름. 필수입니다.
- **`dataset_id`** 또는 **`session_id`**: 실험을 평가할 데이터셋, 또는 실행을 평가할 에이전트 환경의 `tracer_session_id`. 이 값을 얻는 방법은 [에이전트 환경 확인하기](resolve-an-agent.md)를 참고하세요.
- **`prompt`**: 결정 모델이 읽는 [상태](#state)로, `[role, template]` 쌍의 목록입니다. 필수입니다.
- **`template_format`**: `mustache`(기본값) 또는 `f-string`.
- **`variable_mapping`**: 각 프롬프트 변수를 `input`이나 `output` 같은 실행 또는 예제 필드에 매핑합니다. 프롬프트의 모든 변수를 매핑하세요. API는 매핑이 없는 요청도 받아들이지만, 각 변수를 매핑하기 전에는 LangSmith UI에서 평가자를 테스트하거나 저장할 수 없습니다.
- **`questions`**: 피드백 키를 키로 하는 [질문](#questions)으로, 질문할 순서대로 나열합니다. 필수입니다. 각 질문에는 `type`과 `instructions`가 있습니다.

    - **`noul`**: 0에서 1 사이의 점수를 매기는 예/아니요 질문입니다. 선택적으로 `yes`와 `no`를 모두 설정해 각 답변의 의미를 설명할 수 있습니다.
    - **`choice`**: 2~255개의 `options` 중 하나로, 이름의 목록 또는 설명에 매핑된 이름으로 제공합니다.
    - **`score`**: 2~10개의 `levels` 중 하나로, 가장 낮은 것부터 나열하며 위치에 따라 점수를 매깁니다.

- **`provider`**: Jev와 SemIf에는 `typesafe`(기본값), TypeSafe 호환 엔드포인트에는 `typesafe_compatible`, 또는 `openai_decisions`.
- **`model`**: 기본값은 `typesafe`의 경우 `jev-latest`, `openai_decisions`의 경우 `gpt-6-luna`입니다. SemIf에는 `semif-qwen3.5-4b`를 사용합니다.
- **`base_url`**: 워크스페이스의 `TYPESAFE_API_KEY` 또는 `OPENAI_API_KEY` 비밀을 사용해 LangSmith 게이트웨이를 거치지 않고 직접 호출할 모델 엔드포인트입니다. `typesafe_compatible`에는 필수입니다.
- **`model_headers`**: `TypeSafe-Danger-Zone-Long-Context`처럼 각 모델 호출과 함께 전송되는 헤더입니다. LangSmith는 이를 평가자의 프롬프트에 주어진 그대로 저장하므로 API 키를 넣지 마세요.
- **`timeout_seconds`**: 각 모델 호출을 기다리는 시간(초)입니다. `openai_decisions`에만 적용됩니다.
- **`max_retries`**: 실패한 모델 호출을 재시도하는 횟수입니다. `openai_decisions`에만 적용됩니다.

샘플링 비율, 필터, 저장된 모델 구성을 포함한 전체 스키마는 API 레퍼런스의 [Create decision model rule](https://docs.langchain.com/langsmith/smith-api/run/create-decision-model-rule)을 참고하세요.

## 함께 보기

- [결정 모델](online-evaluations-decision-models.md#decision-models): 지원되는 모델, 질문 유형, 피드백 키.
- [호환되는 결정 모델 제공자에 연결하기](compatible-decision-model-provider.md): 기본 URL 형식과 엔드포인트 예제.
- [LLM Gateway의 결정 모델](https://docs.langchain.com/langsmith/llm-gateway-decision-models): 자신의 애플리케이션에서 LLM Gateway를 통해 결정 모델을 호출합니다.
