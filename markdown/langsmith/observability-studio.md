<!-- 원문: https://docs.langchain.com/langsmith/observability-studio | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Studio의 관측 기능

LangSmith [Studio](studio.md)는 실행을 넘어 앱을 살펴보고, 디버그하고, 개선하는 도구를 제공합니다. 트레이스, 데이터셋, 프롬프트를 다루면서 애플리케이션이 어떻게 동작하는지 자세히 보고, 성능을 측정하고, 출력을 다듬을 수 있습니다.

- [프롬프트 반복 개선하기](#iterate-on-prompts): 그래프 노드 안의 프롬프트를 직접 또는 플레이그라운드로 수정합니다.
- [데이터셋에 실험 실행하기](#run-experiments-over-a-dataset): LangSmith 데이터셋에 대해 어시스턴트를 실행해 점수를 매기고 결과를 비교합니다.
- [LangSmith 트레이스 디버그하기](#debug-langsmith-traces): 추적된 실행을 Studio로 가져오고, 선택적으로 로컬 에이전트에 복제합니다.
- [데이터셋에 노드 추가하기](#add-node-to-dataset): 스레드 이력의 일부를 평가나 추가 분석을 위한 데이터셋 예제로 바꿉니다.

## 프롬프트 반복 개선하기

Studio는 그래프의 프롬프트를 수정하는 다음 방법을 지원합니다.

- [노드 직접 편집](#direct-node-editing)
- [플레이그라운드 인터페이스](#playground)

### 노드 직접 편집

Studio에서는 개별 노드 안에서 사용되는 프롬프트를 그래프 인터페이스에서 직접 편집할 수 있습니다.

### 그래프 구성

[구성](https://docs.langchain.com/oss/python/langgraph/graph-api-nodes#add-runtime-configuration)을 정의할 때 `langgraph_nodes`와 `langgraph_type` 키를 사용해 프롬프트 필드와 연관된 노드를 지정합니다.

#### `langgraph_nodes`

- **설명**: 구성 필드가 그래프의 어느 노드와 연관되는지 지정합니다.
- **값 타입**: 문자열의 배열로, 각 문자열은 그래프에 있는 노드의 이름입니다.
- **사용 위치**: Pydantic 모델은 `json_schema_extra` 딕셔너리에, dataclass는 `metadata["json_schema_extra"]` 딕셔너리에 포함합니다.
- **예제**:

    ```python
    system_prompt: str = Field(
        default="You are a helpful AI assistant.",
        json_schema_extra={"langgraph_nodes": ["call_model", "other_node"]},
    )
    ```

#### `langgraph_type`

- **설명**: 구성 필드의 타입을 지정하며, 이에 따라 UI에서 처리되는 방식이 결정됩니다.
- **값 타입**: 문자열
- **지원되는 값**:

    * `"prompt"`: 필드에 UI에서 특별하게 취급해야 하는 프롬프트 텍스트가 들어 있음을 나타냅니다.

- **사용 위치**: Pydantic 모델은 `json_schema_extra` 딕셔너리에, dataclass는 `metadata["json_schema_extra"]` 딕셔너리에 포함합니다.
- **예제**:

    ```python
    system_prompt: str = Field(
        default="You are a helpful AI assistant.",
        json_schema_extra={
            "langgraph_nodes": ["call_model"],
            "langgraph_type": "prompt",
        },
    )
    ```

??? note "전체 구성 예제"

    ```python
    ## Using Pydantic
    from pydantic import BaseModel, Field
    from typing import Annotated, Literal

    class Configuration(BaseModel):
        """The configuration for the agent."""

        system_prompt: str = Field(
            default="You are a helpful AI assistant.",
            description="The system prompt to use for the agent's interactions. "
            "This prompt sets the context and behavior for the agent.",
            json_schema_extra={
                "langgraph_nodes": ["call_model"],
                "langgraph_type": "prompt",
            },
        )

        model: Annotated[
            Literal[
                "anthropic/claude-sonnet-4-6",
                "anthropic/claude-haiku-4-5-20251001",
                "openai/gpt-6.1-sol",
                "openai/gpt-5.4-mini",
            ],
            {"__template_metadata__": {"kind": "llm"}},
        ] = Field(
            default="openai/gpt-5.4-mini",
            description="The name of the language model to use for the agent's main interactions. "
            "Should be in the form: provider/model-name.",
            json_schema_extra={"langgraph_nodes": ["call_model"]},
        )

    ## Using Dataclasses
    from dataclasses import dataclass, field

    @dataclass(kw_only=True)
    class Configuration:
        """The configuration for the agent."""

        system_prompt: str = field(
            default="You are a helpful AI assistant.",
            metadata={
                "description": "The system prompt to use for the agent's interactions. "
                "This prompt sets the context and behavior for the agent.",
                "json_schema_extra": {"langgraph_nodes": ["call_model"]},
            },
        )

        model: Annotated[str, {"__template_metadata__": {"kind": "llm"}}] = field(
            default="anthropic/claude-sonnet-4-6",
            metadata={
                "description": "The name of the language model to use for the agent's main interactions. "
                "Should be in the form: provider/model-name.",
                "json_schema_extra": {"langgraph_nodes": ["call_model"]},
            },
        )

    ```

#### UI에서 프롬프트 편집하기

1. 연관된 구성 필드가 있는 노드에서 톱니바퀴 아이콘을 찾습니다.
1. 클릭해 구성 모달을 엽니다.
1. 값을 편집합니다.
1. 저장해 현재 어시스턴트 버전을 업데이트하거나 새 버전을 만듭니다.

### 플레이그라운드

[플레이그라운드](create-a-prompt.md) 인터페이스를 사용하면 전체 그래프를 실행하지 않고 개별 LLM 호출을 테스트할 수 있습니다.

1. 스레드를 선택합니다.
1. 노드에서 **View LLM Runs**를 클릭합니다. 노드 안에서 이루어진 모든 LLM 호출이 (있으면) 나열됩니다.
1. LLM 실행을 선택해 플레이그라운드에서 엽니다.
1. 프롬프트를 수정하고 다양한 모델과 도구 설정을 테스트합니다.
1. 업데이트한 프롬프트를 그래프에 다시 복사합니다.

## 데이터셋에 실험 실행하기

Studio에서는 미리 정의된 LangSmith [데이터셋](evaluation-concepts.md#datasets)에 대해 어시스턴트를 실행해 [평가](evaluation-concepts.md)를 수행할 수 있습니다. 이를 통해 다양한 입력에 걸쳐 성능을 테스트하고, 출력을 참조 답변과 비교하고, 구성된 [평가자](evaluation-concepts.md#evaluators)로 결과에 점수를 매길 수 있습니다.

이 안내에서는 Studio에서 직접 전체 엔드투엔드 실험을 실행하는 방법을 보여 줍니다.

### 사전 준비 사항

실험을 실행하기 전에 다음이 준비되어 있는지 확인하세요.

- **LangSmith 데이터셋**: 데이터셋에는 테스트할 입력과, 선택적으로 비교용 참조 출력이 들어 있어야 합니다. 입력의 스키마는 어시스턴트에 필요한 입력 스키마와 일치해야 합니다. 스키마에 대한 자세한 내용은 [그래프 API 스키마 문서](https://docs.langchain.com/oss/python/langgraph/graph-api#schema)를 참고하세요. 데이터셋 만들기에 대한 자세한 내용은 [데이터셋 관리 방법](manage-datasets-in-application.md#create-a-dataset-and-add-examples)을 참고하세요.
- **(선택) 평가자**: LangSmith에서 데이터셋에 평가자(예: LLM-as-a-Judge, 휴리스틱, 사용자 지정 함수)를 연결할 수 있습니다. 그래프가 모든 입력을 처리한 뒤 자동으로 실행됩니다.
- **실행 중인 애플리케이션**: 다음에 대해 실험을 실행할 수 있습니다.

    - [LangSmith에 배포된](deploy-overview.md) 애플리케이션.
    - [langgraph-cli](local-dev-testing.md)로 시작해 로컬에서 실행 중인 애플리케이션.

!!! note

    Studio 실험은 다른 실험과 같은 [데이터 보존](usage-and-billing.md#data-retention) 규칙을 따릅니다. 즉, 실행은 기본적으로 확장 보존으로 만들어집니다. 조직이나 워크스페이스에서 [확장 트레이스 보존을 비활성화](https://docs.langchain.com/langsmith/data-purging-compliance#disable-extended-trace-retention)했다면 실험 실행은 기본 보존을 사용합니다. 자세한 내용은 [보존이 후속 기능에 미치는 영향](usage-and-billing.md#how-retention-affects-downstream-features)을 참고하세요.

### 실험 설정

1. 실험을 시작합니다. Studio 페이지 오른쪽 위의 **Run experiment** 버튼을 클릭합니다.
1. 데이터셋을 선택합니다. 나타나는 모달에서 실험에 사용할 데이터셋(또는 특정 데이터셋 분할)을 선택하고 **Start**를 클릭합니다.
1. 진행 상황을 모니터링합니다. 이제 데이터셋의 모든 입력이 활성 어시스턴트에 대해 실행됩니다. 오른쪽 위의 배지로 실험의 진행 상황을 모니터링합니다.
1. 실험이 백그라운드에서 실행되는 동안 Studio에서 계속 작업할 수 있습니다. 언제든지 화살표 아이콘 버튼을 클릭하면 LangSmith로 이동해 자세한 실험 결과를 볼 수 있습니다.

## LangSmith 트레이스 디버그하기

이 안내에서는 대화형으로 조사하고 디버그할 수 있도록 Studio에서 LangSmith 트레이스를 여는 방법을 설명합니다.

### 배포된 스레드 열기

1. LangSmith 트레이스를 열고 루트 실행을 선택합니다.
1. **Run in Studio**를 클릭합니다.

그러면 연관된 배포에 연결된 Studio가 트레이스의 상위 스레드가 선택된 상태로 열립니다.

### 원격 트레이스로 로컬 에이전트 테스트하기

이 절에서는 LangSmith의 원격 트레이스로 로컬 에이전트를 테스트하는 방법을 설명합니다. 이를 통해 프로덕션 트레이스를 로컬 테스트의 입력으로 사용해, 개발 환경에서 에이전트 수정 사항을 디버그하고 검증할 수 있습니다.

#### 사전 준비 사항

- LangSmith에 추적된 스레드
- [로컬에서 실행 중인 에이전트](local-dev-testing.md).

!!! info

    **로컬 에이전트 요구 사항**

    * langgraph>=0.3.18
    * langgraph-api>=0.0.32
    * 원격 트레이스에 있는 것과 같은 노드 집합을 포함

#### 스레드 복제하기

1. LangSmith 트레이스를 열고 루트 실행을 선택합니다.
2. **Run in Studio** 옆의 드롭다운을 클릭합니다.
3. 로컬 에이전트의 URL을 입력합니다.
4. **Clone thread locally**를 선택합니다.
5. 그래프가 여러 개 있으면 대상 그래프를 선택합니다.

원격 스레드에서 추론하고 복사한 스레드 이력으로 로컬 에이전트에 새 스레드가 만들어지고, 로컬에서 실행 중인 애플리케이션의 Studio로 이동합니다.

## 데이터셋에 노드 추가하기

스레드 로그의 노드에서 [LangSmith 데이터셋](manage-datasets.md)에 [예제](evaluation-concepts.md#examples)를 추가합니다. 에이전트의 개별 단계를 평가할 때 유용합니다.

1. 스레드를 선택합니다.
1. **Add to Dataset**을 클릭합니다.
1. 입력/출력을 데이터셋에 추가할 노드를 선택합니다.
1. 선택한 각 노드에 대해 예제를 만들 대상 데이터셋을 선택합니다. 기본적으로 특정 어시스턴트와 노드용 데이터셋이 선택됩니다. 이 데이터셋이 아직 없으면 만들어집니다.
1. 데이터셋에 추가하기 전에 필요하면 예제의 입력/출력을 편집합니다.
1. 페이지 아래쪽의 **Add to dataset**을 선택해 선택한 모든 노드를 각각의 데이터셋에 추가합니다.

자세한 내용은 [애플리케이션의 중간 단계를 평가하는 방법](evaluate-on-intermediate-steps.md)을 참고하세요.
