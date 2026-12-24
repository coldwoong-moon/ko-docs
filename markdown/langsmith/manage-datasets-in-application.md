<!-- 원문: https://docs.langchain.com/langsmith/manage-datasets-in-application | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# UI에서 데이터셋 만들고 관리하기

[*데이터셋*](evaluation-concepts.md#datasets)을 사용하면 일관된 데이터로 시간이 지나도 반복 가능한 평가를 수행할 수 있습니다. 데이터셋은 입력, 출력, 그리고 선택적으로 참조 출력을 저장하는 [*예제*](evaluation-concepts.md#examples)로 구성됩니다.

이 페이지에서는 [UI](https://smith.langchain.com)에서 데이터셋을 [만들고](#create-a-dataset-and-add-examples) [관리하는](#manage-a-dataset) 여러 방법을 설명합니다.

## 데이터셋을 만들고 예제 추가하기

다음 절에서는 LangSmith에서 데이터셋을 만들고 예제를 추가하는 여러 방법을 설명합니다. 워크플로에 따라 예제를 수동으로 선별하거나, 추적에서 자동으로 수집하거나, 파일을 가져오거나, 합성 데이터를 생성할 수도 있습니다.

- [에이전트 환경에서 수동으로 추가하기](#manually-from-an-agent-environment)
- [에이전트 환경에서 자동으로 추가하기](#automatically-from-an-agent-environment)
- [주석 대기열의 예제에서 추가하기](#from-examples-in-an-annotation-queue)
- [플레이그라운드에서 추가하기](#from-the-playground)
- [CSV 또는 JSONL 파일에서 데이터셋 가져오기](#import-a-dataset-from-a-csv-or-jsonl-file)
- [데이터셋 페이지에서 새 데이터셋 만들기](#create-a-new-dataset-from-the-datasets-experiments-page)
- [데이터셋 UI로 LLM이 만든 합성 예제 추가하기](#add-synthetic-examples-created-by-an-llm)

### 에이전트 환경에서 수동으로 추가하기

데이터셋을 구성하는 일반적인 패턴은 에이전트의 주목할 만한 트레이스를 데이터셋 예제로 변환하는 것입니다. 이 방식을 사용하려면 [LangSmith로의 추적을 설정](observability-concepts.md)해 두어야 합니다.

!!! note

    데이터셋을 만드는 한 가지 기법은 부정적인 사용자 피드백 태그가 있는 트레이스처럼 가장 흥미로운 트레이스를 필터링해 데이터셋에 추가하는 것입니다. 트레이스를 필터링하는 요령은 [트레이스 필터링하기](filter-traces.md) 안내를 참고하세요.

에이전트 환경의 데이터를 데이터셋에 수동으로 추가하는 방법은 세 가지입니다. 먼저 에이전트를 선택하고 **Tracing**으로 이동해 환경을 선택합니다. 그런 다음 다음 중 하나를 수행합니다.

1. 실행 테이블에서 여러 실행을 선택합니다. **Runs** 탭에서 여러 실행을 선택하고, 페이지 아래쪽의 **Add to Dataset**을 클릭합니다.
1. **Runs** 탭의 테이블에서 실행을 선택합니다. 개별 실행 세부 정보 페이지의 오른쪽 위에서 **+ Add to** > **Add to Dataset**을 선택합니다.

    실행 세부 정보 페이지에서 데이터셋을 선택하면 [변환](dataset-transformations.md)이 적용되었는지 또는 스키마 유효성 검사가 실패했는지 보여 주는 모달이 표시됩니다.

    그런 다음 필요하면 데이터셋에 추가하기 전에 실행을 편집할 수 있습니다.

1. 스레드 테이블에서 여러 스레드를 선택합니다. **Threads** 탭에서 여러 스레드를 선택하고, 페이지 아래쪽의 **Add to Dataset**을 클릭합니다. 한 번의 작업으로 최대 **100**개의 스레드를 추가할 수 있습니다.

    대신 스레드를 새 데이터셋으로 보내려면 데이터셋 선택기에서 **New Dataset**을 클릭합니다. 이 창에서는 데이터셋을 처음부터 새로 만드는 것만 가능하며 스키마 편집기는 제공하지 않습니다.

데이터셋에 스레드를 추가하는 것은 실행을 추가하는 것과 다릅니다.

- **스레드당 예제 하나**: 각 스레드의 전체 대화가 예제 하나로 저장됩니다. 스레드의 실행을 추가하면 각 실행이 별도의 예제가 됩니다.
- **참조 출력 없음**: 스레드 예제에는 대화가 입력으로만 포함됩니다. 참조 출력은 포함되지 않습니다.

### 에이전트 환경에서 자동으로 추가하기

[자동화 규칙](rules.md)을 사용하면 지정한 조건을 충족하는 트레이스를 데이터셋에 자동으로 추가할 수 있습니다. 예를 들어 특정 사용 사례의 [태그](observability-concepts.md#tags)가 있거나 [피드백 점수가 낮은](observability-concepts.md#feedback) 트레이스를 추가합니다.

규칙의 [항목 유형](rules.md#set-the-item-type-to-runs-or-threads)은 추가하는 대상을 제어합니다. 항목 유형이 **Runs**인 규칙은 일치하는 트레이스마다 예제를 하나 추가합니다. 항목 유형이 **Threads**인 규칙은 대화가 유휴 상태가 될 때까지 기다린 다음 일치하는 스레드마다 예제를 하나 추가합니다.

### 주석 대기열의 예제에서 추가하기

!!! note

    의미 있는 데이터셋을 만드는 데 분야 전문가가 필요하다면 [주석 대기열](annotation-queues.md)을 사용해 검토자에게 간소화된 보기를 제공하세요. 사람 검토자는 데이터셋에 추가하기 전에 트레이스의 입력/출력/참조 출력을 선택적으로 수정할 수 있습니다.

주석 대기열의 실행 항목에 기본 데이터셋을 설정할 수 있습니다. 스레드 항목은 기본 데이터셋을 지원하지 않습니다. 실행이나 스레드를 다른 데이터셋에 추가하려면 데이터셋 전환기를 사용하세요. 데이터셋을 선택한 뒤 **Add to Dataset**을 클릭하거나 `D`를 누릅니다. 실행 항목은 실행을 추가하고, 스레드 항목은 전체 대화를 예제 하나로 추가합니다.

주석 대기열에서 실행에 적용한 변경 사항은 메타데이터를 포함해 데이터셋에 복사됩니다. 스레드 항목은 편집할 수 없으며 추적된 그대로 추가됩니다.

!!! note

    스레드 항목에는 기본 데이터셋을 사용할 수 없습니다.

!!! tip

    특정 기준을 충족하는 실행이나 스레드를 주석 대기열에 추가하려면 [자동화 규칙](rules.md)을 사용하세요.

### 플레이그라운드에서 추가하기

[**Playground**](prompt-engineering-concepts.md#playground) 페이지에서 다음을 수행합니다.

1. **Set up Evaluation**을 선택합니다.
1. 새 데이터셋을 시작하려면 **+New**를 클릭하고, 그렇지 않으면 기존 데이터셋에서 선택합니다.

    !!! note

        중첩된 키가 있는 데이터셋은 플레이그라운드 안에서 인라인으로 만들 수 없습니다. 중첩된 키가 있는 예제를 추가하거나 편집하려면 [데이터셋 페이지에서](#create-a-new-dataset-from-the-datasets-experiments-page) 편집해야 합니다.

1. 예제를 편집합니다.

    - 데이터셋에 새 예제를 추가하려면 **+Row**를 사용합니다.
    - 예제를 삭제하려면 테이블 오른쪽의 **⋮** 드롭다운을 사용합니다.
    - 참조가 없는 데이터셋을 만드는 경우 **Reference Output** 열의 **x** 버튼으로 열을 제거합니다. 이 작업은 되돌릴 수 없습니다.

### CSV 또는 JSONL 파일에서 데이터셋 가져오기

**Datasets & Experiments** 페이지에서 **+New Dataset**을 클릭한 다음 **Import**로 CSV 또는 JSONL 파일의 기존 데이터셋을 가져옵니다.

### Datasets & Experiments 페이지에서 새 데이터셋 만들기

1. 왼쪽 메뉴에서 **Datasets & Experiments** 페이지로 이동합니다.
1. **+ New Dataset**을 클릭합니다.
1. **New Dataset** 페이지에서 **Create from scratch** 탭을 선택합니다.
1. 데이터셋의 이름과 설명을 추가합니다.
1. (선택 사항) 데이터셋의 유효성을 검사하기 위한 [데이터셋 스키마](#create-a-dataset-schema)를 만듭니다.
1. **Create**를 클릭하면 빈 데이터셋이 만들어집니다.
1. 예제를 인라인으로 추가하려면 데이터셋 페이지에서 **Examples** 탭으로 이동해 **+ Example**을 클릭합니다.
1. JSON으로 예제를 정의하고 **Submit**을 클릭합니다. 데이터셋 분할에 대한 자세한 내용은 [데이터셋 분할 만들고 관리하기](#create-and-manage-dataset-splits)를 참고하세요.

### LLM이 만든 합성 예제 추가하기

기존 예제가 있고 데이터셋에 [스키마](#create-a-dataset-schema)가 정의되어 있으면 **+ Example**을 클릭할 때 **Add AI-Generated Examples** 옵션이 표시됩니다. 이 옵션은 LLM을 사용해 [합성](evaluation-concepts.md#building-datasets) 예제를 만듭니다.

**Generate examples**에서 다음을 수행합니다.

1. 창 오른쪽 위의 **API Key**를 클릭해 OpenAI API 키를 [워크스페이스 비밀](https://docs.langchain.com/langsmith/workspace-secrets)으로 설정합니다. 워크스페이스에 이미 OpenAI API 키가 설정되어 있으면 이 단계를 건너뛸 수 있습니다.
1. <abbr title="작업 수행 방법을 모델에 안내하는 몇 개의 샘플 입력–출력 쌍입니다.">퓨샷 예제</abbr> 선택: 참조 예제를 **Automatic** 또는 **Manual**로 전환합니다. 데이터셋에서 예제를 직접 선택하거나 자동 선택 옵션을 사용할 수 있습니다.
1. 생성할 합성 예제의 개수를 입력합니다.
1. **Generate**를 클릭합니다.

    ![AI-Generated Examples 설정 창. 수동 및 자동 선택과 생성할 예제 개수.](../../langsmith/img/generate-synthetic-light.png.webp)

1. 예제가 **Select generated examples** 페이지에 표시됩니다. 데이터셋에 추가할 예제를 고르며, 확정하기 전에 편집할 수도 있습니다. **Save Examples**를 클릭합니다.
1. 각 예제는 지정한 데이터셋 스키마로 유효성을 검사하며, 소스 메타데이터에 **synthetic** 태그가 지정됩니다.

    ![생성된 예제가 선택되어 있고 Save examples 버튼이 있는 Select generated examples 페이지.](../../langsmith/img/select-generated-examples-light.png.webp)

## 데이터셋 관리하기

### 데이터셋 스키마 만들기

LangSmith 데이터셋은 임의의 JSON 객체를 저장합니다. 데이터셋이 특정 JSON 스키마를 따르도록 스키마를 정의하는 것이 좋습니다(필수는 아닙니다). 데이터셋 스키마는 표준 [JSON 스키마](https://json-schema.org/)로 정의하며, 메시지와 도구 같은 일반적인 기본 요소의 타입을 더 쉽게 지정할 수 있도록 몇 가지 [미리 만들어진 타입](dataset-json-types.md)이 추가되어 있습니다.

스키마의 일부 필드에는 `+ Transformations` 옵션이 있습니다. 변환은 전처리 단계로, 활성화하면 예제를 데이터셋에 추가할 때 예제를 업데이트합니다. 예를 들어 `convert to OpenAI messages` 변환은 LangChain 메시지처럼 메시지와 비슷한 객체를 OpenAI 메시지 형식으로 변환합니다.

사용할 수 있는 변환의 전체 목록은 [데이터셋 변환 레퍼런스](dataset-transformations.md)를 참고하세요.

!!! note

    LangChain [ChatModels](https://docs.langchain.com/oss/python/langchain/models)나 [LangSmith OpenAI 래퍼](annotate-code.md)를 사용한 OpenAI 호출에서 프로덕션 트레이스를 데이터셋에 수집할 계획이라면, 메시지와 도구를 업계 표준 openai 형식으로 변환하는 미리 만들어진 Chat Model 스키마를 사용할 수 있습니다. 이 형식은 이후 테스트에서 어떤 모델과도 사용할 수 있습니다. 사용 사례에 맞게 템플릿 설정을 사용자 지정할 수도 있습니다.

    자세한 내용은 [데이터셋 변환 레퍼런스](dataset-transformations.md)를 참고하세요.

### 데이터셋 분할 만들고 관리하기

분할을 언제, 왜 사용하는지에 대한 개요는 [데이터셋 구성](evaluation-concepts.md#dataset-organization)을 참고하세요.

UI에서 분할을 만들고 관리하려면 다음을 수행합니다.

1. 데이터셋에서 예제를 선택합니다.
1. **Add to Split**을 클릭합니다.
1. 나타나는 팝업 메뉴에서 선택한 예제의 분할을 선택하거나 해제하고, 새 분할을 만들 수 있습니다.

![분할에 추가](../../langsmith/img/add-to-split2.png.webp)

### 예제 메타데이터 편집하기

예제에 메타데이터를 추가하려면 다음을 수행합니다.

1. 예제를 클릭한 다음 팝오버 오른쪽 위의 **Edit**를 클릭합니다.
1. 이 페이지에서 기존 메타데이터를 업데이트하거나 삭제하고, 새 메타데이터를 추가합니다.

태그나 버전 정보처럼 예제에 대한 정보를 저장하는 데 사용할 수 있으며, 이후 실험 결과를 분석할 때 [그룹화](analyze-an-experiment.md#group-results-by-metadata)하거나 SDK에서 `list_examples`를 호출할 때 [필터링](manage-datasets-programmatically.md#list-examples-by-metadata)하는 기준으로 쓸 수 있습니다.

### 예제 필터링하기

예제를 분할이나 메타데이터 키/값으로 필터링하거나 예제 전체를 대상으로 전문 검색을 수행할 수 있습니다. 이 필터링 옵션은 예제 테이블의 왼쪽 위에 있습니다.

- **분할로 필터링**: Select split > 필터링할 분할을 선택합니다.
- **메타데이터로 필터링**: Filters > 드롭다운에서 **Metadata** 선택 > 필터링할 메타데이터 키와 값을 선택합니다.
- **전문 검색**: Filters > 드롭다운에서 **Full Text** 선택 > 검색 기준을 입력합니다.

필터를 여러 개 추가할 수 있으며, 모든 필터를 충족하는 예제만 테이블에 표시됩니다.

![예제에 적용된 필터](../../langsmith/img/filters-applied.png.webp)
