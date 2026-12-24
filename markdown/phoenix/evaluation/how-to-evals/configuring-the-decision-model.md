<!-- 원문: https://arize.com/docs/phoenix/evaluation/how-to-evals/configuring-the-decision-model | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 결정 모델 설정하기

분류 평가자는 언어 모델 대신 **결정 모델**을 심사자로 사용할 수 있습니다. 결정 모델은 타입이 지정된 선택 질문에 직접 답하며, 레이블과 레이블별 확률(그리고 제공자가 보고하는 경우 신뢰도)을 반환하지만 설명은 반환하지 않습니다. 개념은 [심사자로서의 결정 모델](../concepts-evals/decision-models-as-a-judge.md)을 참고하세요.

대신 언어 모델 심사자를 설정하려면 [LLM 설정하기](configuring-the-llm.md)를 참고하세요.

## Python 설정

Phoenix evals Python 패키지는 `LLM` 인터페이스와 같은 형태의 `DecisionModel` 어댑터로 결정 제공자 SDK를 감쌉니다. `ClassificationEvaluator`, `create_classifier` 또는 내장 분류 평가자에 `DecisionModel`을 `llm`으로 전달하세요.

클라이언트 설정 매개변수(예: `api_key`, `base_url`)는 `DecisionModel`을 만들 때 `**kwargs`로 전달합니다. 이 매개변수는 클라이언트 자체를 설정합니다.

`DecisionModel`을 만들 때 다음을 지정합니다.

- `provider`: 결정 제공자 이름(예: `"openai"`, `"typesafe"`, `"google"`)
- `model`: 모델 식별자
- `client`(선택 사항): 제공자에 여러 클라이언트 SDK가 등록된 경우 사용할 SDK
- `initial_per_second_request_rate`(선택 사항): 속도 제한을 위한 초기 초당 요청 속도
- `sync_client_kwargs`(선택 사항): 동기 클라이언트에만 전달되는 클라이언트 설정
- `async_client_kwargs`(선택 사항): 비동기 클라이언트에만 전달되는 클라이언트 설정
- `**kwargs`: 동기와 비동기 클라이언트 생성자 모두에 전달되는 클라이언트 설정 매개변수

현재 지원되는 결정 제공자와 사용 가능 여부를 보려면 `show_decision_provider_availability` 함수를 사용하세요.

```python
from phoenix.evals.decision import show_decision_provider_availability

show_decision_provider_availability()
```

출력은 설치된 의존성에 따라 어떤 제공자를 사용할 수 있는지 보여 줍니다.

```
📦 AVAILABLE DECISION PROVIDERS (sorted by client priority)
------------------------------------------------
Provider | Status      | Client   | Dependencies
------------------------------------------------
openai   | ✓ Available | openai   | openai
typesafe | ✓ Available | typesafe | typesafe-sdk
google   | ✓ Available | google   | google-genai
```

각 행의 `status`는 활성 Python 환경에 해당 제공자의 의존성이 설치되어 있을 때만 "Available"로 표시됩니다(예: `typesafe`에는 `typesafe-sdk`가 필요합니다). Decisions API에 필요한 최소 `openai` 버전은 이 표에 반영되지 않고 클라이언트가 만들어질 때 강제됩니다. 아래의 OpenAI 결정 어댑터를 참고하세요.

!!! note

    결정 모델은 타입이 지정된 선택지 API로 답하므로 `temperature`, `max_tokens`, `top_p` 같은 언어 모델 생성 매개변수는 적용되지 않습니다. 평가자 생성자에 전달하는 `**kwargs`는 결정 SDK 호출로 전달됩니다(예: `timeout`, `extra_headers`).

### OpenAI 결정 어댑터

**클라이언트**: `openai.OpenAI()` 또는 `openai.AsyncOpenAI()`
**호출**: `client.decisions`(OpenAI Decisions API)
**요구 사항**: `openai>=3.26.0`. 설치된 SDK가 `decisions` 리소스를 노출해야 합니다.
**문서**: [OpenAI Decisions API](https://developers.openai.com/api/docs/guides/decisions)

```python
from phoenix.evals import DecisionModel

decision_model = DecisionModel(
    provider="openai",
    model="gpt-6-luna",
    api_key="your-api-key",  # Client config param (or set OPENAI_API_KEY)
)
```

### TypeSafe 결정 어댑터

**클라이언트**: `typesafe_sdk.TypeSafeClient()` 또는 `typesafe_sdk.AsyncTypeSafeClient()`
`typesafe-sdk`를 설치하고 `TYPESAFE_API_KEY`를 설정하거나 `api_key`를 명시적으로 전달하세요.

```python
from phoenix.evals import DecisionModel

decision_model = DecisionModel(
    provider="typesafe",
    model="jev-latest",
    api_key="your-api-key",
)
```

### Google Gemini 결정 어댑터

**클라이언트**: `google.genai.Client()`
**호출**: `client.decisions`(Gemini Decisions API)
**요구 사항**: `arize-phoenix-evals>=5.1.0`과 `google-genai>=3.2`. `GEMINI_API_KEY`나 `GOOGLE_API_KEY`를 설정하거나 `api_key`를 명시적으로 전달하세요.

```python
from phoenix.evals import DecisionModel

decision_model = DecisionModel(
    provider="google",
    model="gemini-decision-1",
)
```

### 동기/비동기 클라이언트를 따로 설정하기

`LLM`과 마찬가지로 결정 제공자는 내부적으로 동기와 비동기 SDK 클라이언트를 따로 만듭니다. `sync_client_kwargs`와 `async_client_kwargs`를 사용해 각 클라이언트를 설정하세요. 공유 옵션과 클라이언트별 옵션이 같은 키를 설정하면 클라이언트별 값이 우선합니다.

```python
from phoenix.evals import DecisionModel

decision_model = DecisionModel(
    provider="openai",
    model="gpt-6-luna",
    api_key="your-api-key",
    sync_client_kwargs={"timeout": 30.0},
    async_client_kwargs={"timeout": 120.0},
)
```

## TypeScript 설정

TypeScript 라이브러리는 [AI SDK의](https://sdk.vercel.ai/docs) 결정 모델 타입을 사용합니다. 제공자의 결정 모델 객체를 `model`로 전달하세요. 문자열 모델 ID는 언어 모델을 선택합니다.

### OpenAI

`@ai-sdk/openai` 4.0.89 이상을 설치합니다.

```typescript
import { openai } from "@ai-sdk/openai";

// A decision model (not a language model)
const decisionModel = openai.decisionModel("gpt-6-luna");
```

AI SDK는 환경 변수(예: `OPENAI_API_KEY`)로 인증을 처리하며, `createOpenAI`로 설정을 직접 전달할 수도 있습니다.

```typescript
import { createOpenAI } from "@ai-sdk/openai";

const openai = createOpenAI({
  apiKey: "my-openai-api-key",
  baseURL: "https://custom-endpoint.com/v1",
});
const decisionModel = openai.decisionModel("gpt-6-luna");
```

### Google Gemini

`@ai-sdk/google` 4.0.118 이상을 설치하고, Gemini Decisions API에 접근할 수 있는 키를 `GOOGLE_GENERATIVE_AI_API_KEY`로 설정합니다.

```typescript
import { google } from "@ai-sdk/google";

const decisionModel = google.decisionModel("gemini-decision-1");
```

### TypeSafe AI

`@ai-sdk/typesafe-ai`를 설치하고 `TYPESAFE_AI_API_KEY`를 설정합니다.

```typescript
import { typeSafeAi } from "@ai-sdk/typesafe-ai";

const decisionModel = typeSafeAi.evaluationModel("jev-latest");
```

## 평가자와 함께 결정 모델 사용하기

결정 모델을 분류 평가자에 전달하고 선택할 수 있는 레이블을 정의합니다.

=== "Python"

    ```python
    from phoenix.evals import ClassificationEvaluator, DecisionModel

    evaluator = ClassificationEvaluator(
        name="sentiment",
        llm=DecisionModel(provider="openai", model="gpt-6-luna"),
        prompt_template="Classify the sentiment of this review: {review}",
        choices={"positive": 1, "negative": 0},
    )

    [score] = evaluator.evaluate({"review": "The battery died in a day."})
    print(score.label)
    ```

## 분류 요청의 동작 방식

평가자는 프롬프트를 렌더링하고, 정의한 레이블을 가능한 답변으로 사용해 선택 질문을 합니다. 작업과 컨텍스트는 프롬프트에 넣으세요. 레이블 선택은 결정 API가 처리하므로 도구 호출, 구조화된 출력, 설명에 대한 언어 모델 옵션은 적용되지 않습니다.

| SDK와 제공자 | 제공자에 전송되는 프롬프트 |
| --- | --- |
| Python, OpenAI | 문자열은 변경 없이 그대로 전달됩니다. 메시지 목록은 메시지 역할과 텍스트 파트를 유지합니다. |
| Python, TypeSafe AI | 일반 텍스트 문자열 하나. 메시지 역할은 제거됩니다. |
| TypeScript | 일반 텍스트 문자열 하나. 메시지 역할은 제거됩니다. |

이러한 평가자 경로는 텍스트만 전달합니다. 이미지와 파일 파트는 버려집니다. 제공자는 자체적인 입력 제한과 선택지 제한을 둡니다. 레이블 정의는 프롬프트에 넣거나, 지원되는 경우 선택지 설명으로 제공하세요. Python은 `{label: (score, description)}`과 이름이 있는 기준에서 설명을 지원합니다. TypeScript는 이름이 있는 기준에서 설명을 지원합니다.

## 결과와 거부

성공한 분류는 선택된 레이블과, 설정한 경우 매핑된 점수를 반환합니다. 글로 된 설명은 포함하지 않습니다.

| 메타데이터 | Python | TypeScript |
| --- | --- | --- |
| 레이블 확률 | `score.metadata["probabilities"]` | `result.metadata.probabilities` |
| 확인된 모델 ID | `score.metadata["model_id"]` | `result.metadata.modelId` |
| 신뢰도(보고되는 경우) | `score.metadata["confidence"]` | `result.metadata.confidence` |

선택된 레이블의 확률을 사용해 검토할 결과에 플래그를 지정하세요. 임계값은 자체 작업의 레이블 지정 예제를 사용해 선택하세요.

Python은 OpenAI의 거부를 레이블과 숫자 점수가 없고, `explanation`에 이유가 있으며, `metadata["failure_kind"]`가 `"refusal"`로 설정된 점수로 나타냅니다. TypeScript는 단일 결과 분류기를 사용할 때 AI SDK의 `Experimental_DecisionRefusalError`를 던집니다. [여러 기준](https://arize.com/docs/phoenix/sdk-api-reference/typescript/packages/phoenix-evals/classification#classify-multiple-criteria)을 사용하면 거부된 기준은 실패 결과를 가지며, 평가자는 여전히 다른 기준을 분류할 수 있습니다.

## 추적과 비용

추적이 설정되어 있으면 Python은 결정 모델 호출에 대해 [DECISION 스팬](../../tracing/concepts-tracing/otel-openinference/span-kinds.md#decision)을 만듭니다. 스팬은 제공자, 모델, 요청, 결과를 기록합니다. 제공자가 토큰 사용량을 보고하면 Python이 스팬에 추가합니다. [TypeSafe AI 계측](https://arize.com/docs/phoenix/integrations/llm-providers/typesafe)도 활성화하면 내부 SDK 호출에 대한 별도의 스팬을 볼 수 있습니다.

TypeScript는 텔레메트리를 AI SDK에 전달하며 기본적으로 활성화합니다. 스팬을 Phoenix로 내보내려면 [AI SDK 추적](https://arize.com/docs/phoenix/integrations/agent-frameworks/vercel)을 설정하고, 평가자의 텔레메트리를 비활성화하려면 `telemetry: { isEnabled: false }`를 전달하세요.

Phoenix는 Decision 모델 가격을 사용해 DECISION 스팬의 비용을 계산합니다. **Settings > Models**에서 이 스팬에 적용할 가격으로 **Decision**을 선택하세요. Phoenix가 사용하는 토큰 및 모델 어트리뷰트는 [비용 추적](../../tracing/how-to-tracing/cost-tracking.md#decision-spans)을 참고하세요.

## 다음 단계

- [실험](../../datasets-and-experiments/overview-datasets.md): 데이터셋을 만들고 그 데이터셋에서 애플리케이션의 버전을 비교합니다.
- [arize-phoenix-evals](https://arize.com/docs/phoenix/sdk-api-reference/python/arize-phoenix-evals): `arize-phoenix-evals`의 Python 레퍼런스입니다.
- [분류](https://arize.com/docs/phoenix/sdk-api-reference/typescript/packages/phoenix-evals/classification#decision-models): `@arizeai/phoenix-evals`의 결정 모델입니다.
