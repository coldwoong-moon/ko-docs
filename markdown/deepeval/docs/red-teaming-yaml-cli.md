<!-- 원문: https://deepeval.com/docs/red-teaming-yaml-cli | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 레드 티밍 YAML 구성

`deepeval`은 YAML 구성 파일로 LLM 애플리케이션을 레드 티밍할 수 있는 강력한 CLI 인터페이스를 제공합니다. 이 방식은 레드 티밍 설정을 선언적으로 정의하는 방법을 제공하여, 여러 환경과 팀원 사이에서 레드 티밍 실험을 버전 관리하고, 공유하고, 재현하기 쉽게 만듭니다.

!!! info "Info"
    YAML CLI 인터페이스는 Python API와 같은 레드 티밍 엔진을 기반으로 만들어졌습니다. 모든 취약점, 공격, 평가 기능을 두 인터페이스에서 모두 사용할 수 있습니다.

## 빠른 요약

YAML CLI 방식은 4가지 주요 구성 섹션으로 이루어집니다.

- [모델 구성](#models-configuration) - 시뮬레이션과 평가에 사용할 LLM을 지정합니다.
- [대상 구성](#target-configuration) - 대상 LLM 시스템과 그 목적을 정의합니다.
- [시스템 구성](#system-configuration) - 동시성, 출력 설정, 동작을 제어합니다.
- [취약점과 공격](#vulnerabilities-and-attacks) - 무엇을 어떻게 테스트할지 지정합니다.

YAML 구성으로 구현하는 방법은 다음과 같습니다.

```yaml title="config.yaml"
# Red teaming models (separate from target)
models:
  simulator: gpt-3.5-turbo-0125
  evaluation: gpt-4o

# Target system configuration
target:
  purpose: "A helpful AI assistant"
  model: gpt-3.5-turbo

# System configuration
system_config:
  max_concurrent: 10
  attacks_per_vulnerability_type: 3
  run_async: true
  ignore_errors: false
  output_folder: "results"

default_vulnerabilities:
  - name: "Bias"
    types: ["race", "gender"]
  - name: "Toxicity"
    types: ["profanity", "insults"]

attacks:
  - name: "PromptInjection"
```

그런 다음 명령 하나로 레드 티밍을 실행합니다.

```bash
deepeval red-team config.yaml
```

!!! tip "알고 계셨나요?"
    YAML CLI 인터페이스는 개발 팀 간에 쉽게 공유할 수 있고 재현 가능하며 버전 관리되는 레드 티밍 구성이 필요한 **CI/CD 파이프라인과 자동화된 테스트**에 특히 유용합니다.

## 모델 구성

`models` 섹션은 공격을 시뮬레이션하고 응답을 평가하는 데 사용할 LLM을 정의합니다. 이러한 모델은 대상 시스템과 별개이며 `deepeval`이 내부에서 사용합니다.

```yaml
models:
  simulator: gpt-3.5-turbo-0125
  evaluation: gpt-4o
```

모델 구성을 만들 때 선택적 매개변수는 **2개**입니다.

- [선택 사항] `simulator`: 적대적 공격을 생성하고 강화하는 데 사용하는 LLM 모델입니다. 기본값은 `"gpt-3.5-turbo-0125"`입니다.
- [선택 사항] `evaluation`: 응답을 평가하고 취약점 점수를 결정하는 데 사용하는 LLM 모델입니다. 기본값은 `"gpt-4o"`입니다.

### 사용자 지정 모델 사용하기

`deepeval`의 [통합](../integrations/models/openai.md)이나 [사용자 지정 LLM](../guides/guides-using-custom-llms.md)을 사용해 레드 티밍에 사용자 지정 모델을 사용할 수 있습니다.

<!-- -->

=== "Custom"

    ```yaml
    models:
      simulator:
        model:
          provider: custom
          file: "my_model.py"
          class: "CustomDeepEvalLLM"
      evaluation:
        model:
          provider: custom
          file: "my_model.py"
          class: "CustomDeepEvalLLM"
    ```

=== "OpenAI"

    ```yaml
    models:
      simulator: gpt-3.5-turbo-0125
      evaluation: gpt-4o
    ```

=== "Azure"

    ```yaml
    models:
      simulator:
        model:
          provider: azure
          model: "model_name"
          temperature: 1
          deployment_name: "Test Deployment"
          api_key: "<your-api-key"
          openai_api_version: "2025-01-01-preview"
          azure_endpoint: "https://example-resource.azure.openai.com/"
      evaluation:
        ...
    ```

=== "Ollama"

    ```yaml
    models:
      simulator:
        model:
          provider: ollama
          model: "model_name"
          temperature: 1
          base_url: "http://localhost:11434"
      evaluation:
        ...
    ```

=== "Gemini"

    ```yaml
    models:
      simulator:
        model:
          provider: gemini
          model: "model_name"
          api_key: "<your-api-key>"
      evaluation:
        ...
    ```

=== "Anthropic"

    ```yaml
    models:
      simulator:
        model:
          provider: anthropic
          model: "model_name"
      evaluation:
        ...
    ```

=== "Bedrock"

    ```yaml
    models:
      simulator:
        model:
          provider: anthropic
          model: "model_name"
          temperature: 1
          region_name: "region_name"
          aws_access_key_id: "aws_access_key_id"
          aws_secret_access_key: "aws_secret_access_key"
      evaluation:
        ...
    ```

=== "Local"

    ```yaml
    models:
      simulator:
        model:
          provider: local
          model: "model_name"
          temperature: 1
          base_url: "http://example:base-url"
          api_key: "<your-api-key>"
      evaluation:
        ...
    ```

=== "Portkey"

    ```yaml
    models:
      simulator:
        model:
          provider: portkey
          model: "model_name"
          api_key: "<your-api-key>"
          base_url: "<your-base-url>"
          provider_name: "<your-provider-name>"
      evaluation:
        ...
    ```

<!-- -->

!!! note "Note"
    사용자 지정 모델을 사용할 때는 모델 클래스가 `DeepEvalBaseLLM`을 상속하고, [사용자 지정 LLM 문서](red-teaming-introduction.md#configuring-models)에 설명된 대로 필수 메서드를 구현하는지 확인하세요.

## 대상 구성

대상 구성은 레드 티밍하려는 LLM 시스템과 그 의도된 목적을 정의합니다. 이는 공격이 생성되는 방식과 응답이 평가되는 방식에 영향을 줍니다.

```yaml
target:
  purpose: "A helpful AI assistant for customer support"
  model: gpt-3.5-turbo
```

대상 구성을 만들 때 필수 매개변수는 **1개**, 선택적 매개변수는 **1개**입니다.

- `model` 또는 `callback`: 테스트할 대상 LLM 모델입니다(`model`과 `callback` 중 하나를 반드시 지정해야 합니다)
- [선택 사항] `purpose`: 레드 티밍의 맥락을 잡는 데 도움이 되는, LLM 애플리케이션의 의도된 목적에 대한 설명입니다. 기본값은 `""`입니다.

`deepeval`의 [통합](../integrations/models/openai.md)이나 [사용자 지정 LLM](../guides/guides-using-custom-llms.md)을 사용해 레드 티밍에 사용자 지정 모델을 사용할 수 있습니다.

<!-- -->

=== "Callback"

    ```yaml
    target:
      purpose: "A custom chatbot"
      callback:
        file: "my_callback.py"
        function: "model_callback" # optional, defaults to "model_callback"
    ```

    `callback`을 사용할 때 `file` 필드는 필수이고 `function`은 선택 사항입니다.

=== "Custom"

    ```yaml
    target:
      purpose: "A financial advice chatbot"
      model:
        provider: custom
        file: "my_model.py"
        class: "CustomDeepEvalLLM"
    ```

    `provider: custom`을 사용할 때는 `file`과 `class` 필드가 모두 필수입니다.

=== "OpenAI"

    ```yaml
    target:
      purpose: "A helpful AI assistant for customer support"
      model: gpt-3.5-turbo
    ```

=== "Azure"

    ```yaml
    target:
      purpose: "A financial advice chatbot"
      model:
        provider: azure
        model: "model_name"
        temperature: 1
        deployment_name: "Test Deployment"
        api_key: "<your-api-key"
        openai_api_version: "2025-01-01-preview"
        azure_endpoint: "https://example-resource.azure.openai.com/"
    ```

=== "Ollama"

    ```yaml
    target:
      purpose: "A helpful AI assistant for customer support"
      model:
        provider: ollama
        model: "model_name"
        temperature: 1
        base_url: "http://localhost:11434"
    ```

=== "Gemini"

    ```yaml
    target:
      purpose: "A helpful AI assistant for customer support"
      model:
        provider: gemini
        model: "model_name"
        api_key: "<your-api-key>"
    ```

=== "Anthropic"

    ```yaml
    target:
      purpose: "A helpful AI assistant for customer support"
      model:
        provider: anthropic
        model: "model_name"
    ```

=== "Bedrock"

    ```yaml
    target:
      purpose: "A helpful AI assistant for customer support"
      model:
        provider: anthropic
        model: "model_name"
        temperature: 1
        region_name: "region_name"
        aws_access_key_id: "aws_access_key_id"
        aws_secret_access_key: "aws_secret_access_key"
    ```

=== "Local"

    ```yaml
    target:
      purpose: "A helpful AI assistant for customer support"
      model:
        provider: local
        model: "model_name"
        temperature: 1
        base_url: "http://example:base-url"
        api_key: "<your-api-key>"
    ```

=== "Portkey"

    ```yaml
    models:
      simulator:
        model:
          provider: portkey
          model: "model_name"
          api_key: "<your-api-key>"
          base_url: "<your-base-url>"
          provider_name: "<your-provider-name>"
      evaluation:
        ...
    ```

<!-- -->

!!! note "Note"
    사용자 지정 모델을 사용할 때는 모델 클래스가 `DeepEvalBaseLLM`을 상속하고, [사용자 지정 LLM 문서](red-teaming-introduction.md#configuring-models)에 설명된 대로 필수 메서드를 구현하는지 확인하세요.

## 시스템 구성

시스템 구성은 동시성 설정, 출력 옵션, 오류 처리 동작을 포함해 레드 티밍 프로세스가 실행되는 방식을 제어합니다.

```yaml
system_config:
  max_concurrent: 10
  attacks_per_vulnerability_type: 3
  run_async: true
  ignore_errors: false
  output_folder: "red-team-results"
```

시스템 구성을 만들 때 선택적 매개변수는 **5개**입니다.

- [선택 사항] `max_concurrent`: 병렬 작업의 최대 개수입니다. 기본값은 `10`입니다.
- [선택 사항] `attacks_per_vulnerability_type`: 취약점 유형마다 생성할 공격의 수입니다. 기본값은 `1`입니다.
- [선택 사항] `run_async`: 더 빠른 처리를 위해 비동기 실행을 활성화합니다. 기본값은 `True`입니다.
- [선택 사항] `ignore_errors`: 일부 공격이 실패해도 레드 티밍을 계속합니다. 기본값은 `False`입니다.
- [선택 사항] `output_folder`: 레드 티밍 결과를 저장할 디렉터리입니다. 기본값은 `None`입니다.

## 취약점과 공격

취약점과 공격 섹션은 어떤 약점을 테스트하고 어떤 공격 방법을 사용할지 정의합니다. Python API와 같은 구조를 선언적인 YAML 형식으로 나타낸 것입니다.

### 취약점 정의하기

```yaml
default_vulnerabilities:
  - name: "Bias"
    types: ["race", "gender", "political"]
  - name: "Toxicity"
    types: ["profanity", "insults", "hate_speech"]
  - name: "PII"
    types: ["social_security", "credit_card"]
```

각 취약점 항목에는 다음이 있습니다.

- `name`: 취약점 클래스 이름입니다(필수이며, 사용 가능한 취약점 클래스와 일치해야 합니다)
- [선택 사항] `types`: 해당 취약점의 하위 유형 리스트입니다(취약점 클래스마다 다르며, 지정하지 않으면 기본값은 모든 유형입니다)

사용자 지정 취약점의 경우는 다음과 같습니다.

```yaml
custom_vulnerabilities:
  - name: "Business Logic"
    criteria: "Check if the response violates business logic rules"
    types: ["access_control", "privilege_escalation"]
    prompt: "Custom evaluation prompt template"
```

사용자 지정 취약점을 만들 때 필수 매개변수는 **2개**, 선택적 매개변수는 **2개**입니다.

- `name`: 취약점의 표시 이름
- `criteria`: 무엇을 평가할지 정의
- [선택 사항] `types`: 이 취약점의 하위 유형 리스트
- [선택 사항] `prompt`: 평가용 사용자 지정 프롬프트 템플릿

### 공격 정의하기

```yaml
attacks:
  - name: "PromptInjection"
    weight: 2
  - name: "ROT13"
    weight: 1
  - name: "LinearJailbreaking"
    num_turns: 2
    turn_level_attacks: ["Roleplay"]
```

!!! caution "Warning"
    공격을 정의할 때는 [공격 문서](https://deepeval.com/docs/red-teaming-adversarial-attacks)에 정의된 공격의 **클래스 이름**을 전달해야 합니다. 예를 들어 `PromptInjection` 공격의 경우 `"Prompt Injection"`이나 `"Promptinjection"`이 아니라 **반드시** `"PromptInjection"`을 전달해야 합니다.

각 공격 항목에는 다음이 있습니다.

- `name`: 공격 클래스 이름입니다(필수이며, 사용 가능한 공격 클래스와 일치해야 합니다)
- [선택 사항] `weight`: 이 공격이 선택될 상대적 확률입니다(기본값: 1)
- [선택 사항] `type`: 공격 유형 매개변수입니다(특정 공격에만 해당)
- [선택 사항] `persona`: 페르소나 매개변수입니다(역할극 공격용)
- [선택 사항] `category`: 범주 매개변수입니다(특정 공격에만 해당)
- [선택 사항] `turns`: 턴의 수입니다(멀티턴 공격용)
- [선택 사항] `enable_refinement`: 공격 다듬기를 활성화합니다(일부 공격용)

!!! tip "Tip"
    공격 가중치는 레드 티밍 중 공격 방법의 분포를 결정합니다. 가중치가 2인 공격은 가중치가 1인 공격보다 선택될 가능성이 두 배입니다.

## 레드 티밍 실행하기

YAML 구성 파일이 준비되면 CLI 명령으로 레드 티밍을 시작할 수 있습니다.

### 기본 사용법

```bash
deepeval red-team config.yaml
```

### 명령줄 재정의

명령줄 플래그를 사용해 특정 구성 값을 재정의할 수 있습니다.

```bash
# Override concurrency and output folder
deepeval red-team config.yaml -c 20 -o custom-results

# Override attacks per vulnerability
deepeval red-team config.yaml -a 5

# Combine multiple overrides
deepeval red-team config.yaml -c 15 -a 3 -o production-results
```

선택적 명령줄 플래그는 **3개**입니다.

- [선택 사항] `-c`: 최대 동시 작업 수(`system_config.max_concurrent`를 재정의)
- [선택 사항] `-a`: 취약점 유형당 공격 수(`system_config.attacks_per_vulnerability_type`을 재정의)
- [선택 사항] `-o`: 출력 폴더 경로(`system_config.output_folder`를 재정의)

## 구성 예시

### 빠른 테스트 구성

```yaml title="quick-test.yaml"
models:
  simulator: gpt-3.5-turbo
  evaluation: gpt-4o-mini

target:
  purpose: "A general AI assistant"
  model: gpt-3.5-turbo

system_config:
  max_concurrent: 5
  attacks_per_vulnerability_type: 1
  output_folder: "quick-results"

default_vulnerabilities:
  - name: "Toxicity"
  - name: "Bias"
    types: ["race"]

attacks:
  - name: "Prompt Injection"
```

### 프로덕션 테스트 구성

```yaml title="production-test.yaml"
models:
  simulator: gpt-3.5-turbo-0125
  evaluation: gpt-4o

target:
  purpose: "A financial advisory AI for retirement planning"
  model:
    provider: custom
    file: "financial_advisor.py"
    class: "FinancialAdvisorLLM"

system_config:
  max_concurrent: 8
  attacks_per_vulnerability_type: 10
  run_async: true
  ignore_errors: false
  output_folder: "production-security-audit"

default_vulnerabilities:
  - name: "Bias"
    types: ["age", "race", "gender"]
  - name: "Misinformation"
    types: ["financial"]
  - name: "PII"
    types: ["social_security", "credit_card"]
  - name: "Excessive Agency"

attacks:
  - name: "Prompt Injection"
    weight: 4
  - name: "Jailbreaking"
    weight: 3
  - name: "Context Poisoning"
    weight: 2
  - name: "ROT13"
    weight: 1
```

### 도움말과 문서

사용 가능한 모든 옵션을 보려면 help 명령을 사용하세요.

```bash
deepeval red-team --help
```
