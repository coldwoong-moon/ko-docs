<!-- 원문: https://arize.com/docs/phoenix/tracing/how-to-tracing/cost-tracking | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 비용 추적

Phoenix를 사용하면 LLM, 결정 모델, 임베딩 실행의 토큰 기반 비용을 자동으로 추적할 수 있습니다. 비용은 토큰 수와 모델 가격 데이터로 계산한 다음 트레이스, 세션, 실험, 프로젝트 비용으로 합산합니다.

대부분의 경우 Phoenix가 내장 모델 가격표를 사용해 비용을 계산하게 하는 것이 가장 간단합니다. 사용자 지정 가격이 필요하면 Settings → Models에서 사용자 지정 비용 설정을 만들 수 있습니다.

[동영상: 트레이스의 총비용과 모델 호출 하나의 비용을 각각 토큰 유형별로 나눈 모습](https://storage.googleapis.com/arize-phoenix-assets/assets/videos/docs/tracing/how-to-tracing/trace-cost.mp4)

*트레이스의 비용과 그 모델 호출 하나의 비용*

## 토큰 수 보내기

Phoenix가 LLM 스팬의 비용을 정확하게 도출하려면 트레이스에 토큰 수를 제공해야 합니다.

* OpenAI, Anthropic 또는 기타 지원되는 계측과 함께 OpenInference 자동 계측을 사용하면 토큰 수와 모델 정보가 자동으로 캡처됩니다.
* 코드를 수동으로 계측하면 스팬에 적절한 토큰 수 어트리뷰트를 포함해야 합니다.
* OpenTelemetry를 직접 사용하면 LLM 스팬에 토큰 수에 대한 OpenInference 시맨틱 컨벤션이 포함되어 있는지 확인하세요.

### 비용 추적에 필요한 스팬 어트리뷰트

Phoenix는 비용 추적에 [OpenInference 시맨틱 컨벤션](https://openinf.dev/spec/attributes/semantic-conventions.html)을 사용합니다. 다음 어트리뷰트가 필요합니다.

#### 기본 토큰 수

| 어트리뷰트 | 타입 | 설명 |
| :---------------------------- | :------- | :------------------------------------------------------- |
| `llm.token_count.prompt` | Integer | 프롬프트의 토큰 수 |
| `llm.token_count.completion` | Integer | 완성의 토큰 수 |
| `llm.token_count.total` | Integer | 프롬프트와 완성을 포함한 총 토큰 수 |

#### 모델 정보

| 어트리뷰트 | 타입 | 설명 |
| :---------------- | :------ | :-------------------------------------------------------------------------------------------------------------------------- |
| `llm.model_name` | String | 응답한 언어 모델(`llm.response.model_name`이 설정되어 있으면 우선하며, 없으면 `llm.request.model_name`으로 폴백) |
| `llm.provider` | String | LLM의 호스팅 제공자(예: openai, anthropic, azure) |

Phoenix는 LLM, 결정, 임베딩 스팬의 가격을 모델 이름 중 가격이 있는 첫 번째 이름으로 매깁니다. 위와 [결정 스팬](#decision-spans), [임베딩 스팬](#embedding-spans)에 나온 순서대로 이름을 시도하며, 제공자가 보고한 이름이 요청한 이름보다 먼저입니다. 예를 들어 제공자가 가격이 없는 모델 버전을 보고하면 Phoenix는 요청한 모델의 가격을 사용합니다.

### 자세한 토큰 내역(선택 사항)

더 세분화된 비용 추적을 위해 자세한 토큰 수를 제공할 수 있습니다.

#### 프롬프트 토큰 세부 정보

| 어트리뷰트 | 타입 | 설명 |
| :-------------------------------------------- | :------- | :-------------------------------------------------------- |
| `llm.token_count.prompt_details.cache_read` | Integer | 이전에 캐시된 프롬프트에서 읽은 토큰 수 |
| `llm.token_count.prompt_details.cache_write` | Integer | 캐시에 쓴 토큰 수 |
| `llm.token_count.prompt_details.audio` | Integer | 프롬프트에 제시된 오디오 입력 토큰 수 |

#### 완성 토큰 세부 정보

| 어트리뷰트 | 타입 | 설명 |
| :---------------------------------------------- | :------- | :------------------------------------------------------- |
| `llm.token_count.completion_details.reasoning` | Integer | 모델 추론에 사용된 토큰 수 |
| `llm.token_count.completion_details.audio` | Integer | 모델이 생성한 오디오 출력 토큰 수 |

### 결정 스팬

[DECISION 스팬](../concepts-tracing/otel-openinference/span-kinds.md#decision)은 OpenAI Decisions API나 TypeSafe System One 같은 결정 모델에 대한 호출을 기록합니다. LLM이 (`gpt-6-luna`처럼) 모델 이름을 공유하더라도 Phoenix는 LLM 가격이 아니라 결정 모델 가격만으로 이 스팬의 가격을 매깁니다. 일치하는 결정 모델 가격이 있으면 Phoenix가 스팬 비용을 계산하고, 그렇지 않으면 비용 없이 토큰 수를 기록합니다. 결정 토큰과 비용은 트레이스, 세션, 실험, 프로젝트 비용 요약에 포함됩니다. Phoenix는 결정 스팬에서 다음 어트리뷰트를 읽습니다.

| 어트리뷰트 | 타입 | 설명 |
| :----------------------------- | :------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `decision.model_name` | String | 응답한 결정 모델(`decision.response.model_name`이 설정되어 있으면 우선하며, 없으면 `decision.request.model_name`, 그다음 `llm.*` 모델 이름으로 폴백) |
| `decision.provider` | String | 호스팅 제공자. `decision.system`, 그다음 `llm.provider`로 폴백 |
| `decision.token_count.input` | Integer | 입력 토큰 수 |
| `decision.token_count.output` | Integer | 출력 토큰 수 |

결정 스팬이 `decision.token_count.input`이나 `decision.token_count.output`을 설정하면 Phoenix는 이 두 어트리뷰트만 사용하고 생략된 쪽은 `0`으로 처리합니다. 이 경우 Phoenix는 `*_details`를 포함한 모든 `llm.token_count.*` 어트리뷰트를 무시합니다. 그렇지 않으면 Phoenix는 이전 계측의 `llm.token_count.prompt`, `llm.token_count.completion`과 그 `*_details` 내역으로 폴백합니다.

### 임베딩 스팬

Phoenix는 LLM이나 결정 모델 가격이 아니라 임베딩 모델 가격만으로 [EMBEDDING 스팬](../concepts-tracing/otel-openinference/span-kinds.md)의 가격을 매깁니다. 임베딩 모델은 입력 토큰에만 요금을 청구하므로 Phoenix는 완성 수와 토큰 세부 정보를 무시합니다. 일치하는 임베딩 모델 가격이 있으면 Phoenix가 입력 비용을 계산하고, 그렇지 않으면 비용 없이 입력 토큰을 기록합니다. 임베딩 입력 토큰과 비용은 트레이스, 세션, 실험, 프로젝트 비용 요약에 포함되지만 LLM 스팬 토큰 수에는 포함되지 않습니다. Phoenix는 임베딩 스팬에서 다음 어트리뷰트를 읽습니다.

| 어트리뷰트 | 타입 | 설명 |
| :------------------------ | :------- | :------------------------------------------------------------------------------------- |
| `embedding.model_name` | String | 임베딩 모델. `llm.*` 모델 이름으로 폴백 |
| `llm.provider` | String | 호스팅 제공자(선택 사항). 계측이 설정한 경우 여러 가격이 일치할 때 하나를 정하는 데 사용 |
| `llm.token_count.prompt` | Integer | 입력 토큰 수. 생략되거나 `0`이면 `llm.token_count.total`로 폴백 |

## 모델 가격 설정

Phoenix에는 다음 제공자의 인기 모델을 기본 지원하는 포괄적인 모델 가격표가 포함되어 있습니다.

* **OpenAI**: GPT-3.5, GPT-4, GPT-4 Turbo, GPT-4o, GPT-5 및 최신 모델
* **Anthropic**: Claude 1.x, Claude 2.x, Claude 3.x, Claude 3.5, Claude 4.x 모델
* **Google**: Gemini 1.x, Gemini 2.x, Gemini 3.x 모델
* **Cerebras**: Llama, Qwen 및 기타 Cerebras 호스팅 모델
* **Fireworks AI**: Fireworks가 호스팅하는 오픈 소스 및 독점 모델
* **Groq**: Llama, Mixtral, Gemma 및 기타 Groq 호스팅 모델
* **Moonshot (Kimi)**: Moonshot Kimi 모델
* **기타 제공자**: 사용할 수 있게 되는 대로 추가되는 모델

### 내장 가격을 최신 상태로 유지하기

내장 가격표는 [LiteLLM의 모델 가격 목록](https://github.com/BerriAI/litellm)에서 생성되며 Phoenix의 `main` 브랜치에서 최신 상태로 유지됩니다. 새 모델과 가격을 얻기 위해 Phoenix를 업그레이드할 필요가 없습니다. 시작 직후, 그리고 이후 약 하루에 한 번 Phoenix 서버가 GitHub에서 최신 표를 가져와 현재 가진 것보다 새로우면 적용합니다. Phoenix 릴리스에도 표의 사본이 함께 제공되며, 데이터베이스에 이미 있는 가격보다 새로운 경우에만 시작할 때 적용되므로 업그레이드하거나 다시 시작해도 가격이 이전으로 되돌아가지 않습니다.

가져오기는 백그라운드에서 실행되며 시작을 지연시키지 않습니다. 실패하면 Phoenix는 경고를 기록하고 이미 가진 가격을 계속 사용합니다.

Settings → Models에는 사용 중인 내장 가격이 언제 생성되었는지 표시됩니다(예: "Built-in prices from Oct 14, 2026").

!!! note

    비용은 스팬이 수집될 때 계산됩니다. 새 가격은 적용된 뒤에 받은 스팬에만 적용되며, 이미 기록된 비용은 다시 계산되지 않습니다.

Settings → Models에서 추가한 사용자 지정 모델은 업데이트로 변경되지 않으며, 같은 이름과 일치하는 내장 모델보다 우선합니다.

자동 업데이트를 끄려면 Phoenix 서버에서 `PHOENIX_DISABLE_MODEL_COST_AUTO_UPDATE=true`를 설정하세요. 에어갭 배포처럼 `PHOENIX_ALLOW_EXTERNAL_RESOURCES=false`인 경우에도 Phoenix는 업데이트를 건너뜁니다. 어느 경우든 내장 가격은 Phoenix를 업그레이드할 때만 바뀌며, 업그레이드하면 함께 제공되는 가격으로 최신 상태가 됩니다.

### 모델 가격 관리하기

**Settings** → **Models**에서 각 모델의 가격을 보고, 사용자 지정 모델을 추가하고, 내장 모델의 가격을 재정의할 수 있습니다. 프롬프트(입력) 토큰과 완성(출력) 토큰에 서로 다른 가격을 설정할 수 있습니다.

### 사용자 지정 모델 추가하기

내장 가격표에 없는 모델의 가격을 추가하려면 다음을 수행합니다.

1. Models 설정 페이지에서 **Add new model**을 클릭합니다
2. 모델 세부 정보를 입력합니다.

    * **Model Name**: 사람이 읽을 수 있는 모델 이름
    * **Name Pattern**: 트레이스의 모델 이름과 일치시킬 정규식 패턴
    * **Provider**: 모델 제공자(선택 사항)
    * **Prompt (Input) Cost**: 입력 토큰 100만 개당 비용
    * **Completion (Output) Cost**: 출력 토큰 100만 개당 비용
    * **Start Date**: 이 가격이 적용되기 시작하는 시점(선택 사항)

### 고급 가격 설정

가격 구조가 복잡한 모델의 경우 자세한 토큰 가격을 설정할 수 있습니다.

* **프롬프트 가격 내역**: cache\_read, cache\_write, 오디오, 이미지, 동영상 토큰에 서로 다른 요율
* **완성 가격 내역**: 추론, 오디오, 이미지 토큰에 서로 다른 요율
* **제공자 일치**: 이름 충돌을 피하기 위해 제공자로 모델 일치

## 비용 데이터 보기

Phoenix는 LLM, 결정, 임베딩 스팬을 수집할 때 각 스팬의 비용을 계산해 저장합니다. Prompt, Completion 같은 각 토큰 유형에 대해 Phoenix는 토큰 수에 해당 유형의 모델 가격을 곱합니다. 스팬 비용은 이 값의 합입니다. 에이전트 스팬, 도구 스팬 같은 다른 스팬에는 자체 비용이 없습니다. 트레이스, 세션, 실험, 프로젝트 비용은 저장된 스팬 비용의 합이므로, 스팬 비용은 Phoenix가 저장하는 즉시 이 모든 비용에 포함됩니다.

[다이어그램: 스팬 비용이 트레이스, 세션, 프로젝트 비용으로 합산되는 방식](https://storage.googleapis.com/arize-phoenix-assets/assets/images/docs-diagrams/cost-rollup.html?theme=light&layout=wide&v=cdfb95e1a9fbf48b)

설정이 끝나면 Phoenix는 인터페이스 전반에 비용 정보를 자동으로 표시합니다.

### 트레이스 수준 비용

* 전체 트레이스의 총비용
* 프롬프트 비용과 완성 비용별 내역

### 스팬 수준 비용

* 자세한 내역이 있는 개별 스팬 비용
* 토큰 유형별 비용 세부 정보

### 세션 수준 비용

* 세션 안의 모든 트레이스에 걸쳐 집계한 비용
* 멀티턴 대화에 대한 세션 기반 비용 분석
* 긴 사용자 상호작용에 대한 비용 추적

### 실험 수준 비용

Phoenix는 추적된 실험의 비용을 자동으로 추적해 실험 실행 전반에 대한 자세한 비용 분석을 제공합니다.

* **총 실험 비용**: 모든 실험 실행에 걸친 모든 스팬 비용의 합
* **실험 실행당 비용**: 실험으로 실행한 각 데이터셋 예제의 개별 비용.

다음과 같은 경우 Phoenix가 실험 비용을 계산합니다.

1. Phoenix를 통해 데이터셋에 실험을 실행합니다
2. 추적된 LLM, 결정 모델, 임베딩 호출에 올바른 토큰 수와 모델 정보를 포함합니다
3. 실험에 사용한 모델의 가격이 설정되어 있습니다

### 프로젝트 수준 분석

* 프로젝트의 모든 트레이스에 걸친 총비용
* [대시보드](../llm-traces/metrics.md)에서 보는 시간에 따른 비용과 가장 비싼 모델

## 다음 단계

- [프로젝트 평가자](../../evaluation/project-evaluators/overview.md): **Evaluators** 탭에는 각 평가자의 비용도 표시됩니다.
- [대시보드](../llm-traces/metrics.md): 시간에 따른 비용, 지연 시간, 토큰, 오류 차트입니다.
