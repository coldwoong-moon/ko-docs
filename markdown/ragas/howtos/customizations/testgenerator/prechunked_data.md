<!-- 원문: https://docs.ragas.io/en/stable/howtos/customizations/testgenerator/prechunked_data/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 미리 청크로 나눈 데이터로 테스트셋 생성하기

이미 잘 정의된 청킹 전략이 있다면, Ragas의 내부 문서 분할 메커니즘을 건너뛰고 자신의 청크를 직접 사용할 수 있습니다. 이는 다음과 같은 경우에 특히 유용합니다.

- 특정 도메인에 맞게 청킹 전략을 최적화한 경우
- RAG 파이프라인과 평가 사이의 일관성을 유지하려는 경우
- 사용자 지정 메타데이터가 있는 미리 처리된 문서가 있는 경우
- 청크가 특정 비즈니스 로직이나 문서 구조와 맞도록 해야 하는 경우

## 개요

`TestsetGenerator`의 `generate_with_chunks` 메서드는 미리 청크로 나눈 데이터를 받아, 내부 분할 변환을 건너뛰고 각 청크를 직접 `NodeType.CHUNK`로 다룹니다. 따라서 청크가 제공한 그대로 유지되며 내용과 메타데이터의 무결성이 모두 보존됩니다.

## 동작 방식

`generate_with_chunks`를 사용하면 Ragas는 다음을 수행합니다.

1. 청크를 (`Document` 객체 또는 문자열로) **있는 그대로 받습니다**
2. `SummaryExtractor`, `ThemesExtractor`, `NERExtractor`, `EmbeddingExtractor` 같은 **추출기를 적용해** 각 청크를 추가 프로퍼티로 보강합니다
3. `CosineSimilarityBuilder`와 `OverlapScoreBuilder`를 사용해 청크 사이의 **관계를 만듭니다**
4. 내용의 주제를 바탕으로 **페르소나를 생성합니다**
5. 여러 쿼리 유형(단일 홉, 다중 홉)에 대한 **시나리오를 만듭니다**
6. 질문, 컨텍스트, 참조 답변을 포함한 **테스트 샘플을 합성합니다**

## 예제: 미리 청크로 나눈 문서 사용하기

LangChain `Document` 객체의 리스트를 전달할 수 있습니다. 이 방식은 청크의 메타데이터를 보존하므로, 원본 문서나 다른 사용자 지정 정보를 추적하는 데 유용할 수 있습니다.

```python
import os
from langchain_core.documents import Document
from ragas.testset.synthesizers.generate import TestsetGenerator
from ragas.llms import llm_factory
from ragas.embeddings import OpenAIEmbeddings
from openai import OpenAI

# Initialize OpenAI client
client = OpenAI(api_key=os.environ.get("OPENAI_API_KEY"))

# Initialize generator with your preferred models
generator = TestsetGenerator(
    llm=llm_factory("gpt-4o-mini", client=client),
    embedding_model=OpenAIEmbeddings(client=client),
)

# Your pre-chunked documents
chunks = [
    Document(
        page_content="""The Eiffel Tower (Tour Eiffel) is a wrought-iron lattice tower on the Champ de Mars in Paris, France. It is named after the engineer Gustave Eiffel, whose company designed and built the tower. Locally nicknamed "La Dame de Fer" (French for "The Iron Lady"), it was constructed from 1887 to 1889 as the centerpiece of the 1889 World's Fair. Although initially criticized by some of France's leading artists and intellectuals for its design, it has since become a global cultural icon of France and one of the most recognizable structures in the world.""",
        metadata={"source": "doc1", "chunk_id": 1},
    ),
    Document(
        page_content="""The tower is 330 metres (1,083 ft) tall, about the same height as an 81-storey building, and the tallest structure in Paris. Its base is square, measuring 125 metres (410 ft) on each side. During its construction, the Eiffel Tower surpassed the Washington Monument to become the tallest man-made structure in the world, a title it held for 41 years until the Chrysler Building in New York City was finished in 1930. It was the first structure to reach a height of 300 metres. Due to the addition of a broadcasting aerial at the top of the tower in 1957, it is now taller than the Chrysler Building by 5.2 metres (17 ft).""",
        metadata={"source": "doc1", "chunk_id": 2},
    ),
]

# Generate testset
testset = generator.generate_with_chunks(chunks=chunks, testset_size=10)

# Save to CSV
output_file = "testset.csv"
testset.to_csv(output_file)
print(f"Testset saved to {output_file}")
print(testset.to_pandas().head())
```

### 생성 과정

생성하는 동안 여러 변환 및 합성 단계를 보여 주는 진행 로그를 볼 수 있습니다.

```
Applying SummaryExtractor: 100%|████████████████████████████████| 2/2 [00:07<00:00,  3.67s/it]
Applying CustomNodeFilter: 100%|█████████████████████████████| 2/2 [00:00<00:00, 2226.87it/s]
Applying EmbeddingExtractor: 100%|███████████████████████████| 2/2 [00:02<00:00,  1.19s/it]
Applying ThemesExtractor: 100%|██████████████████████████████| 2/2 [00:06<00:00,  3.07s/it]
Applying NERExtractor: 100%|█████████████████████████████████| 2/2 [00:06<00:00,  3.10s/it]
Applying CosineSimilarityBuilder: 100%|█████████████████████| 1/1 [00:00<00:00, 613.29it/s]
Applying OverlapScoreBuilder: 100%|████████████████████████| 1/1 [00:00<00:00, 1491.57it/s]
Generating personas: 100%|███████████████████████████████████| 2/2 [00:05<00:00,  2.77s/it]
Generating Scenarios: 100%|██████████████████████████████████| 2/2 [00:08<00:00,  4.19s/it]
Generating Samples: 100%|████████████████████████████████| 11/11 [00:45<00:00,  4.13s/it]
Testset saved to testset.csv
```


테스트셋에는 여러 유형의 쿼리가 포함됩니다.

- **단일 홉 쿼리**: 하나의 청크로 답할 수 있는 질문입니다
- **다중 홉 쿼리**: 여러 청크의 정보가 필요한 질문입니다(관계가 존재하는 경우)

## 예제: 일반 문자열 사용하기

메타데이터를 보존할 필요가 없다면 일반 문자열을 직접 전달할 수도 있습니다.

```python
from ragas.testset.synthesizers.generate import TestsetGenerator
from ragas.llms import llm_factory
from ragas.embeddings import OpenAIEmbeddings
from openai import OpenAI

# Initialize models
client = OpenAI()
generator = TestsetGenerator(
    llm=llm_factory("gpt-4o-mini", client=client),
    embedding_model=OpenAIEmbeddings(client=client),
)

# Simple text chunks
text_chunks = [
    "Artificial Intelligence (AI) is the simulation of human intelligence by machines. It involves machine learning, natural language processing, and computer vision.",
    "Machine Learning is a subset of AI that enables systems to learn from data without explicit programming. Popular algorithms include neural networks and decision trees.",
    "Deep Learning uses neural networks with multiple layers to process complex patterns in large datasets. It powers modern applications like image recognition and language translation.",
]

# Generate testset
testset = generator.generate_with_chunks(chunks=text_chunks, testset_size=5)

# Save to CSV
output_file = "testset.csv"
testset.to_csv(output_file)
print(f"Testset saved to {output_file}")
print(testset.to_pandas())
```

## 엣지 케이스 처리

- **빈 내용**: `page_content`가 비어 있거나 공백뿐인 청크는 자동으로 걸러집니다.
- **빈 시퀀스**: 빈 청크 시퀀스를 제공하면 빈 테스트셋이 생성됩니다.
