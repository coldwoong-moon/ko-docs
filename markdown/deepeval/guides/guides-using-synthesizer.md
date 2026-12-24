<!-- 원문: https://deepeval.com/guides/guides-using-synthesizer | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# LLM 애플리케이션용 합성 테스트 데이터 생성하기

테스트 데이터를 직접 선별하는 것은 시간이 많이 들고, 중요한 엣지 케이스를 간과하는 원인이 되는 경우가 많습니다. DeepEval의 Synthesizer를 사용하면 단 몇 분 만에 **고품질 합성 골든** 수천 개를 빠르게 생성할 수 있습니다.

!!! info "Info"
    DeepEval의 `Golden`은 `LLMTestCase`와 비슷하지만 초기화할 때 `actual_output`과 `retrieval_context`가 필요하지 않습니다. DeepEval의 골든에 대한 자세한 내용은 [여기](../docs/evaluation-datasets.md#create-an-evaluation-dataset)에서 알아보세요.

이 안내서는 `Synthesizer`를 가장 잘 활용해 사용 사례에 맞는 **합성 골든** 을 만드는 방법을 보여 줍니다. 다음 내용을 포함합니다.

- 문서 청킹 사용자 지정하기
- 진화(evolution)로 골든의 복잡도 관리하기
- 생성된 합성 골든의 품질 보증하기

### 합성 데이터 생성의 주요 단계

DeepEval은 지식 베이스를 활용해 컨텍스트를 만들고, 거기에서 관련성 있고 정확한 합성 골든을 생성합니다. 시작하려면 `Synthesizer`를 초기화하고 지식 베이스를 나타내는 문서 경로 리스트를 제공하기만 하면 됩니다.

```python
from deepeval.synthesizer import Synthesizer

synthesizer = Synthesizer()
synthesizer.generate_goldens_from_docs(
    document_paths=['example.txt', 'example.docx', 'example.pdf',  'example.md', 'example.markdown', 'example.mdx'],
)
```

`generate_goldens_from_docs` 함수는 몇 가지 주요 단계를 거쳐 문서를 고품질 골든으로 변환합니다.

1. **문서 불러오기**: 청킹을 위해 지식 베이스 문서를 불러와 처리합니다.
2. **문서 청킹**: 문서를 더 작고 관리하기 쉬운 청크로 나눕니다
3. **컨텍스트 생성**: (코사인 유사도를 사용해) 유사한 청크를 묶어 의미 있는 컨텍스트를 만듭니다
4. **골든 생성**: 만들어진 컨텍스트에서 합성 골든을 생성합니다.
5. **진화**: 복잡도를 높이고 엣지 케이스를 담도록 합성 골든을 진화시킵니다.

  ![업로드한 문서에서 청크, 컨텍스트, 골든으로 이어지며, 자격 미달을 걸러내고 쿼리를 진화시켜 합성 데이터셋을 만드는 흐름](../../../deepeval/media/diagrams/in-house/datasets/synthesizer-pipeline.webp)

또는 이미 준비된 컨텍스트가 있다면 처음 세 단계를 건너뛰고 골든을 직접 생성할 수 있습니다.

```python
from deepeval.synthesizer import Synthesizer

synthesizer = Synthesizer()
synthesizer.generate_goldens_from_contexts(
    contexts=[
        ["The Earth revolves around the Sun.", "Planets are celestial bodies."],
        ["Water freezes at 0 degrees Celsius.", "The chemical formula for water is H2O."],
    ]
)
```

## 문서 청킹

DeepEval에서는 문서를 **고정 크기 청크** 로 나눈 다음, 이를 사용해 골든의 컨텍스트를 생성합니다. 청킹 과정은 합성 골든을 생성하는 데 사용되는 컨텍스트의 품질에 직접 영향을 주므로 매우 중요합니다. 다음 매개변수를 사용해 이 과정을 제어할 수 있습니다.

- `chunk_size`: 각 청크의 크기를 토큰 단위로 정의합니다. 기본값은 1024입니다.
- `chunk_overlap`: 연속된 청크 사이에 겹치는 토큰 수를 지정합니다. 기본값은 0(겹침 없음)입니다.
- `max_contexts_per_document`: 문서당 생성되는 컨텍스트의 최대 개수입니다. 기본값은 3입니다.

!!! note "Note"
    DeepEval은 토큰 기반 분할기를 사용합니다. 즉, `chunk_size`와 `chunk_overlap`은 문자가 아니라 토큰 단위로 측정됩니다.

```python
from deepeval.synthesizer import Synthesizer

synthesizer = Synthesizer()
synthesizer.generate_goldens_from_docs(
    document_paths=['example.txt', 'example.docx', 'example.pdf',  'example.md', 'example.markdown', 'example.mdx'],
    chunk_size=1024,
    chunk_overlap=0
)
```

`chunk_size`와 `chunk_overlap` 설정을 지식 베이스와 사용 중인 검색기의 특성에 맞추는 것이 매우 중요합니다. 이 청크들이 합성 골든의 컨텍스트를 이루므로, 제대로 맞추어야 생성된 테스트 케이스가 실제 시나리오를 반영합니다.

### 청킹 모범 사례

1.  **검색에 미치는 영향:** 청크 크기와 겹침은 이상적으로 LLM 파이프라인의 검색기 설정과 맞아야 합니다. 검색기가 효율적인 검색을 위해 더 작거나 큰 청크를 기대한다면, 골든을 생성할 때 컨텍스트가 제시되는 방식이 어긋나지 않도록 청킹을 그에 맞게 조정하세요.
2.  **청크 크기와 겹침의 균형:** 내용이 서로 연결된 문서에서는 약간의 겹침(예: 토큰 50~100개)이 핵심 정보가 청크 사이에서 잘리지 않게 해 줍니다. 하지만 긴 문서나 섹션이 뚜렷이 구분되는 문서에는 겹침을 최소화한 더 큰 청크 크기가 더 효율적일 수 있습니다.
3.  **문서 구조 고려하기:** 문서에 자연스러운 구분(예: 장, 섹션, 제목)이 있다면 청크 크기가 이를 깨뜨리지 않도록 하세요. 구조화된 문서에 맞게 청킹을 사용자 지정하면 컨텍스트가 보존되어 합성 골든의 품질이 향상될 수 있습니다.

!!! caution "Caution"
    짧은 문서에 `chunk_size`를 너무 크게 설정하거나 `chunk_overlap`을 너무 작게 설정하면 synthesizer가 오류를 발생시킬 수 있습니다. 문서에서 `max_contexts_per_document` 요구 사항을 충족할 만큼 충분한 청크가 나와야 하기 때문입니다.

청킹 설정을 검증하려면 다음 공식을 사용해 문서당 청크 수를 계산하세요.

$$\text{Number of Chunks} = \left\lceil \frac{\text{Document Length} - \text{chunk\_overlap}}{\text{chunk\_size} - \text{chunk\_overlap}} \right\rceil$$

### 커버리지 최대화하기

생성되는 골든의 최대 개수는 `max_contexts_per_document`에 `max_goldens_per_context`를 곱해 결정됩니다.

!!! tip "Tip"
    특히 큰 데이터셋이나 다양한 지식 베이스를 다룰 때는 문서의 여러 섹션에 걸친 커버리지를 높이기 위해 `max_contexts_per_document`를 늘리는 것이 일반적으로 더 효율적입니다. 더 넓은 범위의 시나리오에 걸쳐 LLM의 성능에 대한 더 폭넓은 통찰을 제공하며, 이는 특히 계산 자원이 제한적일 때 철저한 테스트에 매우 중요합니다.

## 진화

synthesizer는 다양한 방법으로 입력을 진화시켜 합성 데이터의 복잡도를 높입니다. 각 입력은 무작위로 적용되는 여러 번의 진화를 거칠 수 있습니다. 하지만 다음 매개변수를 조정해 이러한 진화를 샘플링하는 방식을 제어할 수 있습니다.

- `evolutions`: 사용할 진화 방법의 분포를 지정하는 딕셔너리입니다.
- `num_evolutions`: 생성된 각 입력에 적용할 진화 단계의 수입니다.

!!! info "Info"
    **데이터 진화** 는 원래 [Evol-Instruct와 WizardML](https://arxiv.org/abs/2304.12244)의 개발자들이 도입했습니다.

```python
from deepeval.synthesizer import Synthesizer

synthesizer = Synthesizer()
synthesizer.generate_goldens_from_docs(
    document_paths=['example.txt', 'example.docx', 'example.pdf',  'example.md', 'example.markdown', 'example.mdx'],
    num_evolutions=3,
    evolutions={
        Evolution.REASONING: 0.1,
        Evolution.MULTICONTEXT: 0.1,
        Evolution.CONCRETIZING: 0.1,
        Evolution.CONSTRAINED: 0.1,
        Evolution.COMPARATIVE: 0.1,
        Evolution.HYPOTHETICAL: 0.1,
        Evolution.IN_BREADTH: 0.4,
    }
)
```

DeepEval은 추론, 다중 컨텍스트, 구체화, 제약, 비교, 가정, 폭 확장(in-breadth)의 7가지 진화 유형을 제공합니다.

- **추론(Reasoning):** 여러 단계의 논리적 사고가 필요하도록 입력을 진화시킵니다.
- **다중 컨텍스트(Multicontext):** 컨텍스트의 모든 관련 정보를 활용하게 합니다.
- **구체화(Concretizing):** 추상적인 아이디어를 더 구체적이고 상세하게 만듭니다.
- **제약(Constrained):** 조건이나 제한을 도입해, 모델이 특정 한계 안에서 동작하는 능력을 테스트합니다.
- **비교(Comparative):** 선택지나 컨텍스트 사이의 비교를 수반하는 응답을 요구합니다.
- **가정(Hypothetical):** 모델이 가상의 시나리오를 고려하고 응답하게 만듭니다.
- **폭 확장(In-breadth):** 관련되거나 인접한 주제를 다루도록 입력을 넓힙니다.

!!! tip "Tip"
    다른 진화들은 입력의 복잡도를 높여 LLM이 더 까다로운 쿼리를 추론하고 응답하는 능력을 테스트하지만, 폭 확장은 커버리지를 넓히는 데 초점을 맞춥니다. 폭 확장은 **수평적 확장** 으로, 다른 진화들은 **수직적 복잡도** 로 생각하세요.

### 진화 사용 모범 사례

테스트 과정에서 진화의 효과를 최대화하려면 다음 모범 사례를 고려하세요.

1. **진화를 테스트 목표에 맞추기**: 평가하려는 것을 바탕으로 진화를 선택하세요. 추론이나 논리 테스트에는 추론, 비교 같은 진화를 우선하세요. 더 넓은 도메인 테스트에는 폭 확장 진화의 사용을 늘리세요.

2. **복잡도와 커버리지의 균형 맞추기**: 수직적 복잡도(예: 추론, 제약)와 수평적 확장(예: 폭 확장)을 섞어 사용해, 깊은 추론과 폭넓은 주제를 모두 포괄적으로 평가하세요.

3. **작게 시작해서 확장하기**: 적은 수의 진화 단계(`num_evolutions`)로 시작해 점차 복잡도를 높이세요. 지나치게 복잡한 골든을 생성하지 않으면서 난이도를 제어하는 데 도움이 됩니다.

4. **스트레스 테스트를 위해 엣지 케이스 겨냥하기**: 엣지 케이스를 찾아내려면 제약 진화와 가정 진화의 사용을 늘리세요. 이 진화들은 제한적이거나 이례적인 조건에서 모델을 테스트하기에 이상적입니다.

5. **진화 분포 모니터링하기**: 테스트 데이터에 어느 한 유형이 지나치게 몰리지 않도록 진화의 분포를 정기적으로 확인하세요. 특정 평가 영역에 집중하는 경우가 아니라면 균형 잡힌 분포를 유지하세요.

### 진화에 접근하기

synthesizer가 생성한 DataFrame에서, 또는 각 골든의 메타데이터에서 직접 진화에 접근할 수 있습니다.

```python
from deepeval.synthesizer import Synthesizer

# Generate goldens from documents
goldens = synthesizer.generate_goldens_from_docs(
  document_paths=['example.txt', 'example.docx', 'example.pdf',  'example.md', 'example.markdown', 'example.mdx'],
)

# Access evolutions through the DataFrame
goldens_dataframe = synthesizer.to_pandas()
goldens_dataframe.head()

# Access evolutions directly from a specific golden
goldens[0].additional_metadata["evolutions"]
```

## 합성 골든의 자격 심사

합성 골든을 생성하면 노이즈가 생길 수 있으므로, 자격을 심사해 최종 데이터셋에서 품질이 낮은 골든을 걸러내는 것이 필수입니다. 자격 심사는 합성 과정의 세 가지 주요 단계에서 이루어집니다.

### 컨텍스트 필터링

처음 두 자격 심사 단계는 **컨텍스트 생성** 중에 일어납니다. 컨텍스트마다 청크를 무작위로 샘플링하고 다음 기준에 따라 점수를 매깁니다.

- **명확성:** 정보가 얼마나 명확하고 이해하기 쉬운지.
- **깊이:** 제공되는 세부 정보와 통찰의 수준.
- **구조:** 내용이 얼마나 잘 정리되어 있고 논리적인지.
- **관련성:** 내용이 주요 주제와 얼마나 밀접하게 관련되는지.

!!! note "Note"
    점수 범위는 0에서 1까지입니다. 통과하려면 청크의 평균 점수가 0.5 이상이어야 합니다. 처음에 실패하면 청크마다 최대 3번까지 재시도할 수 있습니다.

코사인 유사도 임곗값 0.5를 사용해 추가 청크를 샘플링하여 최종 컨텍스트를 구성하며, 컨텍스트에 고품질 청크만 포함되도록 합니다.

### 합성 입력 필터링

다음 단계에서는 골든에서 **합성 입력** 을 생성합니다. 이 입력은 다음을 바탕으로 평가되고 점수가 매겨집니다.

- **자기 완결성**: 추가적인 외부 컨텍스트나 참조 없이도 쿼리가 이해되고 완전한지.
- **명확성**: 쿼리가 모호함 없이 요청하는 정보나 행동을 명시하여 의도를 명확하게 전달하는지.

!!! info "Info"
    컨텍스트 필터링과 마찬가지로 이 입력에는 0에서 1까지의 점수를 매기며 최소 통과 임곗값이 있습니다. 품질 기준을 충족하지 못하면 입력마다 최대 3번까지 재시도할 수 있습니다.

### 품질 점수에 접근하기

합성된 골든의 품질 점수에는 DataFrame을 사용하거나 각 골든에서 직접 접근할 수 있습니다.

```python
from deepeval.synthesizer import Synthesizer

# Generate goldens from documents
goldens = synthesizer.generate_goldens_from_docs(
  document_paths=['example.txt', 'example.docx', 'example.pdf',  'example.md', 'example.markdown', 'example.mdx'],
)

# Access quality scores through the DataFrame
goldens_dataframe = synthesizer.to_pandas()
goldens_dataframe.head()

# Access quality scores directly from a specific golden
goldens[0].additional_metadata["synthetic_input_quality"]
goldens[0].additional_metadata["context_quality"]
```

## 자주 묻는 질문

??? question "DeepEval `Synthesizer`란 무엇인가요?"
    `Synthesizer`는 지식 베이스에서 고품질 합성 `Golden`을 생성하는 DeepEval의 도구입니다. 문서를 청크로 나누고, 컨텍스트를 만들고, 입력-출력 쌍을 생성하고, 이를 더 어려운 엣지 케이스로 진화시켜 몇 분 만에 테스트 케이스 수천 개를 만듭니다.

??? question "골든과 `LLMTestCase`의 차이는 무엇인가요?"
    `Golden`은 `LLMTestCase`와 비슷하지만 초기화할 때 `actual_output`이나 `retrieval_context`가 필요하지 않습니다. 골든을 미리 생성해 두고, 평가 시점에 골든에 대해 애플리케이션을 실행하여 실제 출력을 채웁니다.

??? question "`Synthesizer`는 문서에서 어떻게 골든을 생성하나요?"
    문서를 불러오고, 청크로 나누고, 코사인 유사도를 사용해 유사한 청크를 컨텍스트로 묶고, 각 컨텍스트에서 합성 골든을 생성하고, 마지막으로 복잡도와 엣지 케이스를 더하기 위해 진화시킵니다. 전체 파이프라인은 `generate_goldens_from_docs`를 한 번 호출하면 실행됩니다.

??? question "DeepEval의 진화란 무엇인가요?"
    진화는 합성 골든을 더 어렵게 만들기 위해 적용하는 변환입니다. 추론을 더 많이 요구하거나, 여러 단계이거나, 비교하거나, 가정하는 형태로 골든을 다시 작성합니다. 진화는 단순한 시드 프롬프트로는 일으킬 수 없는 엣지 케이스를 드러냅니다.

??? question "DeepEval은 합성 데이터의 품질을 어떻게 심사하나요?"
    Synthesizer는 생성 시점에 컨텍스트와 합성 입력 모두에 점수를 매깁니다. 컨텍스트는 명확성, 깊이, 구조, 관련성으로 심사합니다. 입력은 자기 완결성과 명확성으로 심사합니다. 각각 임곗값 0.5를 넘어야(최대 3번 재시도) 유지됩니다.

??? question "문서 없이 골든을 생성할 수 있나요?"
    네. 자체 컨텍스트를 `generate_goldens_from_contexts`에 직접 전달하면 문서 불러오기, 청킹, 컨텍스트 생성을 건너뜁니다. 테스트하려는 컨텍스트를 이미 선별해 두었을 때 유용합니다.

??? question "합성 골든의 품질 점수에 어떻게 접근하나요?"
    DataFrame으로 보려면 `synthesizer.to_pandas()`를 사용하거나, 각 골든에서 `golden.additional_metadata["context_quality"]`와 `["synthetic_input_quality"]`를 통해 직접 접근하세요. 이를 사용해 최종 데이터셋에서 품질이 낮은 골든을 걸러내세요.
