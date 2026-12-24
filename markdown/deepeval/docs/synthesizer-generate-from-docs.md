<!-- 원문: https://deepeval.com/docs/synthesizer-generate-from-docs | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 문서에서 골든 생성하기

애플리케이션이 검색 증강 생성(RAG) 시스템이라면 문서에서 골든을 생성하는 것이 특히 유용할 수 있습니다. **지식 베이스를 구성하는 문서**에 이미 접근할 수 있다면 더욱 그렇습니다.

이 문서를 제공하기만 하면 `deepeval`의 Synthesizer가 테스트 골든을 합성하는 데 필요한 관련 컨텍스트의 생성을 자동으로 처리합니다.

  ![문서가 세 컨텍스트로 분할되고, 각 컨텍스트가 입력과 예상 출력이 있는 합성 골든을 생성함](../../../deepeval/media/diagrams/in-house/datasets/goldens-from-docs.svg)

!!! tip "알고 계셨나요?"
    `generate_goldens_from_docs()`와 `generate_goldens_from_contexts()` 메서드의 유일한 차이는 `generate_goldens_from_docs()`에 추가 [컨텍스트 구성 단계](#how-does-context-construction-work)가 있다는 점입니다.

## 사전 요구 사항

시작하기 전에, 문서에서 생성할 때는 추가 의존성을 설치해야 합니다.

- `chromadb`: 컨텍스트 구성 파이프라인에서 청크 저장과 검색에 필요합니다.
- `langchain-core`, `langchain-community`, `langchain-text-splitters`: 문서 파싱과 청킹에 필요합니다.

```bash
pip install chromadb langchain-core langchain-community langchain-text-splitters
```

## 골든 생성하기

!!! note "Note"
    `OPENAI_API_KEY` 없이 골든을 합성하려면 사용자 지정 LLM과 함께 [사용자 지정 임베딩 모델](../guides/guides-using-custom-embedding-models.md)을 사용해야 합니다.

문서에서 단일 턴 또는 멀티턴 합성 골든을 생성하려면 문서 경로 목록을 제공하기만 하면 됩니다.

<!-- -->

=== "Single-Turn"

    ```python
    from deepeval.synthesizer import Synthesizer

    synthesizer = Synthesizer()
    goldens = synthesizer.generate_goldens_from_docs(
        document_paths=['example.txt', 'example.docx', 'example.pdf'],
    )
    ```

    `generate_goldens_from_docs` 메서드를 사용할 때 필수 매개변수는 **1개**, 선택적 매개변수는 **3개**입니다.

    - `document_paths`: 컨텍스트를 추출할 문서의 경로를 나타내는 문자열 리스트입니다. 지원하는 문서 유형은 `.txt`, `.docx`, `.pdf`, `.md`, `.markdown`, `.mdx`입니다.
    - [선택 사항] `include_expected_output`: `True`로 설정하면 각 합성 `Golden`에 대해 `expected_output`을 추가로 생성하는 불리언입니다. 기본값은 `True`입니다.
    - [선택 사항] `max_goldens_per_context`: 컨텍스트마다 생성할 골든의 최대 수입니다. 기본값은 2입니다.
    - [선택 사항] `context_construction_config`: 문서에서 [구성하는 컨텍스트의 품질과 속성을 사용자 지정](#customize-context-construction)할 수 있는 `ContextConstructionConfig` 타입의 인스턴스입니다. 기본값은 기본 `ContextConstructionConfig` 값입니다.

=== "Multi-Turn"

    ```python
    from deepeval.synthesizer import Synthesizer

    synthesizer = Synthesizer()
    conversational_goldens = synthesizer.generate_conversational_goldens_from_docs(
        document_paths=['example.txt', 'example.docx', 'example.pdf'],
    )
    ```

    `generate_conversational_goldens_from_docs` 메서드를 사용할 때 필수 매개변수는 **1개**, 선택적 매개변수는 **3개**입니다.

    - `document_paths`: 컨텍스트를 추출할 문서의 경로를 나타내는 문자열 리스트입니다. 지원하는 문서 유형은 `.txt`, `.docx`, `.pdf`, `.md`, `.markdown`, `.mdx`입니다.
    - [선택 사항] `include_expected_outcome`: `True`로 설정하면 각 합성 `ConversationalGolden`에 대해 `expected_outcome`을 추가로 생성하는 불리언입니다. 기본값은 `True`입니다.
    - [선택 사항] `max_goldens_per_context`: 컨텍스트마다 생성할 골든의 최대 수입니다. 기본값은 2입니다.
    - [선택 사항] `context_construction_config`: 문서에서 [구성하는 컨텍스트의 품질과 속성을 사용자 지정](#customize-context-construction)할 수 있는 `ContextConstructionConfig` 타입의 인스턴스입니다. 기본값은 기본 `ContextConstructionConfig` 값입니다.

<!-- -->

**단일 턴 생성**은 단일 턴 `Golden`을, **멀티턴 생성**은 멀티턴 `ConversationalGolden`을 만들어 냅니다. 골든에 대해 더 알아보려면 [여기를 클릭하세요.](evaluation-datasets.md#what-are-goldens)

!!! info "Info"
    생성되는 골든의 최종 최대 수는 단순히 `max_goldens_per_context`가 **아니라**, `max_goldens_per_context`에 `context_construction_config`에 지정한 `max_contexts_per_document`를 곱한 값입니다.

## 컨텍스트 구성 사용자 지정하기

생성 시점에 `generate_goldens_from_docs()` 메서드에 `ContextConstructionConfig` 인스턴스를 제공해 문서에서 구성하는 컨텍스트의 품질을 사용자 지정할 수 있습니다.

다음은 단일 턴 생성의 예제입니다(멀티턴에도 적용할 수 있습니다).

```python
from deepeval.synthesizer.config import ContextConstructionConfig

...
synthesizer.generate_goldens_from_docs(
  document_paths=['example.txt', 'example.docx', 'example.pdf', 'example.md', 'example.mdx'],
  context_construction_config=ContextConstructionConfig()
)
```

`ContextConstructionConfig`를 만들 때 선택적 매개변수는 **15개**입니다.

- [선택 사항] `critic_model`: 컨텍스트의 `quality_score`를 결정하는 데 사용할 OpenAI의 GPT 모델을 지정하는 문자열, **또는** `DeepEvalBaseLLM` 타입의 [모든 사용자 지정 LLM 모델](metrics-introduction.md#configure-llm-judges)입니다. 기본값은 **`Synthesizer`에서 사용하는 모델**이며, 독립 인스턴스로 초기화하면 `gpt-5.4`입니다.
- [선택 사항] `encoding`: 일반 텍스트 기반 파일(`.txt`, `.md`, `.markdown`, `.mdx`)을 디코딩하는 데 사용할 인코딩입니다. 기본값은 인코딩 자동 감지입니다.
- [선택 사항] `max_contexts_per_document`: 문서마다 생성할 컨텍스트의 최대 수입니다. 기본값은 3입니다.
- [선택 사항] `min_contexts_per_document`: 문서마다 생성할 컨텍스트의 최소 수입니다. 기본값은 1입니다.
- [선택 사항] `max_context_length`: 컨텍스트마다 생성할 텍스트 청크의 수(컨텍스트 길이)를 지정합니다. 기본값은 3입니다.
- [선택 사항] `min_context_length`: 컨텍스트마다 생성할 텍스트 청크의 최소 수(컨텍스트 길이)를 지정합니다. 기본값은 1입니다.
- [선택 사항] `chunk_size`: [문서 파싱](#synthesizer-generate-from-docs#document-parsing) 중에 고려할 텍스트 청크의 크기(토큰 단위)를 지정합니다. 기본값은 1024입니다.
- [선택 사항] `chunk_overlap`: [문서 파싱](#synthesizer-generate-from-docs#document-parsing) 중에 연속된 텍스트 청크가 겹치는 크기를 결정하는 정수입니다. 기본값은 0입니다.
- [선택 사항] `context_quality_threshold`: [컨텍스트 선택](#context-selection)의 최소 품질 임곗값을 나타내는 부동소수점 수입니다. 컨텍스트 품질이 임곗값보다 낮으면 컨텍스트가 거부됩니다. 기본값은 `0.5`입니다.
- [선택 사항] `context_similarity_threshold`: [컨텍스트 그룹화](#context-grouping)에 필요한 최소 유사도 점수를 나타내는 부동소수점 수입니다. 유사도 점수가 이 임곗값보다 낮은 컨텍스트는 거부됩니다. 기본값은 `0.5`입니다.
- [선택 사항] `max_retries`: 필요한 품질 **또는** 유사도 임곗값을 충족하지 못할 때 컨텍스트 선택 **또는** 그룹화를 재시도할 횟수를 지정하는 정수입니다. 기본값은 `3`입니다.
- [선택 사항] `embedder`: 문서 파싱과 컨텍스트 그룹화 중에 사용할 OpenAI의 임베딩 모델을 지정하는 문자열, **또는** `DeepEvalBaseEmbeddingModel` 타입의 [모든 사용자 지정 임베딩 모델](../guides/guides-using-custom-embedding-models.md)입니다. 기본값은 'text-embedding-3-small'입니다.
- [선택 사항] `allow_cross_file_contexts`: 서로 다른 파일에서 컨텍스트를 구성하도록 허용할지 지정하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `target_files_per_context`: 컨텍스트마다 사용할 파일의 정확한 수를 지정하는 정수입니다. 2보다 작을 수 없습니다. 기본값은 `None`입니다.
- [선택 사항] `max_files_per_context`: 컨텍스트마다 사용할 수 있는 파일의 최대 수를 지정하는 정수입니다. 2보다 작을 수 없습니다. 기본값은 `3`입니다.

!!! caution "Caution"
    **`Synthesizer`의 인스턴스를 만드는 시점에 `Synthesizer` 생성 파이프라인의 설정을 정의하는 다른 사용자 지정과 달리**, 컨텍스트 구성의 사용자 지정은 생성 수준에서 이루어집니다. 컨텍스트 구성은 `generate_goldens_from_docs()` 메서드에만 있기 때문입니다.

    출력 형식, 진화 복잡도 등 생성 파이프라인의 다른 모든 측면을 사용자 지정하는 방법을 알아보려면 [여기를 클릭하세요.](golden-synthesizer.md#customize-your-generations)

## 컨텍스트 구성은 어떻게 작동하나요?

`generate_goldens_from_docs()` 메서드에는 [골든 생성 파이프라인](golden-synthesizer.md#how-does-it-work)에 앞서는 추가 컨텍스트 구성 파이프라인이 있습니다. 컨텍스트에 근거한 골든을 생성하려면 먼저 제공된 문서에서 찾은 컨텍스트 그룹을 추출하고 구성해야 하기 때문입니다.

컨텍스트 구성 파이프라인은 세 가지 주요 단계로 구성됩니다.

- **문서 파싱**: 문서를 더 작고 다루기 쉬운 청크로 분할합니다.
- **컨텍스트 선택**: 파싱하고 임베딩한 문서에서 무작위 청크를 선택합니다.
- **컨텍스트 그룹화**: (코사인 유사도를 사용해) 의미가 비슷한 청크를 묶어 이후 생성에 충분히 의미 있는 컨텍스트 그룹을 만듭니다.

컨텍스트 구성 파이프라인에 사용하는 모든 매개변수를 사용자 지정하는 방법을 알아보려면 [여기를 클릭하세요](#customize-context-construction).

!!! info "Info"
    요약하면, 먼저 문서를 청크로 분할하고 임베딩해 노드 모음을 만듭니다. 그런 다음 무작위 노드를 선택하고, 선택한 노드마다 비슷한 노드를 검색해 함께 묶어 컨텍스트를 만듭니다. 이렇게 만든 컨텍스트는 이전 섹션에서 설명한 대로 합성 골든을 생성하는 데 사용됩니다.

### 문서 파싱

첫 번째 **문서 파싱** 단계에서는 제공된 각 문서를 **토큰 기반 텍스트 분할기**(`TokenTextSplitter`)로 파싱합니다. 즉, `chunk_size`와 `chunk_overlap` 매개변수는 정확한 문자 길이를 보장하지 않고 토큰 수준에서 작동합니다.

그런 다음 이 텍스트 청크를 `embedder`로 임베딩하고, 이후의 선택과 그룹화를 위해 벡터 데이터베이스에 저장합니다.

!!! caution "Caution"
    `chunk_size`가 너무 커서 n=`max_contexts_per_document`개의 고유한 컨텍스트를 생성할 수 없으면 합성기에서 오류가 발생합니다.

### 컨텍스트 선택

**컨텍스트 선택** 단계에서는 앞서 인덱싱한 노드가 들어 있는 벡터 데이터베이스에서 무작위 노드를 선택합니다. 노드를 선택할 때마다 필터링을 거칩니다. 청크로 나눈 컨텍스트에는 일련의 공백이나 문서 구조에서 온 불필요한 문자처럼 사소하거나 바람직하지 않은 내용이 들어 있을 수 있기 때문입니다. 따라서 이후 생성되는 골든이 의미 있고, 관련성 있고, 일관되도록 보장하려면 필터링이 중요합니다.

LLM(`critic_model`)이 다음 기준에 따라 각 청크의 품질 점수(0-1)를 매깁니다.

- **명확성**: 정보가 얼마나 명확하고 이해하기 쉬운지.
- **깊이**: 제공되는 세부 정보와 통찰의 수준.
- **구조**: 내용이 얼마나 잘 정리되고 논리적인지.
- **관련성**: 내용이 주요 주제와 얼마나 밀접하게 관련되는지.

`max_retries`만큼 재시도한 뒤에도 품질 점수가 `context_quality_threshold`보다 낮으면 품질 점수가 가장 높은 컨텍스트를 사용합니다. 따라서 필터링 과정을 통과하지 못한 컨텍스트가 사용되는 경우가 있을 수 있지만, 그룹화에 사용할 컨텍스트가 있다는 것은 보장됩니다.

!!! note "Note"
    컨텍스트 구성 파이프라인의 `critic_model`은 [생성 파이프라인의 `FiltrationConfig`](golden-synthesizer.md#filteration-quality)에 사용하는 것과 다를 수 있습니다.

### 컨텍스트 그룹화

마지막 **컨텍스트 그룹화** 단계에서는 앞서 선택한 각 노드를, 코사인 유사도 점수가 `context_similarity_threshold`보다 높은 다른 노드 `max_context_length`개와 묶습니다. 이렇게 하면 각 컨텍스트가 일관성을 갖추어 이후 생성이 원활하게 이루어집니다.

컨텍스트 선택 단계와 마찬가지로, `max_retries`만큼 재시도한 뒤에도 코사인 유사도가 `context_similarity_threshold`보다 낮으면 유사도 점수가 가장 높은 컨텍스트를 사용합니다. 따라서 필터링 과정을 통과하지 못한 컨텍스트가 사용되는 경우가 있을 수 있지만, 생성에 사용할 컨텍스트 그룹이 있다는 것은 보장됩니다.

  ![문서를 무작위 청크로 분할하고, 비평 모델로 점수를 매기고, 품질과 유사도 임곗값으로 거른 다음 컨텍스트로 그룹화함](../../../deepeval/media/diagrams/in-house/datasets/synthetic-context-filtering.svg)

## 자주 묻는 질문

??? question "`generate_goldens_from_docs`는 어떤 문서 유형을 지원하나요?"
    `document_paths` 매개변수에 리스트로 전달하는 `.txt`, `.docx`, `.pdf`, `.md`, `.markdown`, `.mdx` 파일을 지원합니다.

??? question "컨텍스트는 문서에서 어떻게 구성되나요?"
    `deepeval`은 문서를 토큰 기반 청크로 파싱하고(`chunk_size`와 `chunk_overlap` 사용), 청크를 선택해 품질로 거른 다음, 코사인 유사도로 의미가 비슷한 청크를 묶어 컨텍스트를 만듭니다. `ContextConstructionConfig`로 이를 조정하세요.

??? question "언제 `generate_goldens_from_contexts` 대신 이것을 사용해야 하나요?"
    원본 문서가 있고 `deepeval`이 컨텍스트를 추출하게 하려면 `generate_goldens_from_docs`를 사용하세요. 이미 청킹을 직접 제어하고 있다면 대신 [generate_goldens_from_contexts](synthesizer-generate-from-contexts.md)를 사용하세요.

??? question "문서에서 골든을 생성한 다음에는 무엇을 해야 하나요?"
    문서에서 만든 합성 골든은 사용자가 생기기 전의 출발점입니다. 앱을 출시한 뒤에는 실제로 고장 나는 부분에서 가장 유용한 골든이 나옵니다. [Confident AI](https://www.confident-ai.com/products/llm-observability)는 실패한 운영 추적을 잡아내고, 적절한 주석자에게 전달하고, 다음 평가에 쓸 골든으로 바꿉니다.
