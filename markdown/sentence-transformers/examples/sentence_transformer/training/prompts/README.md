<!-- 원문: https://www.sbert.net/examples/sentence_transformer/training/prompts/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 프롬프트로 학습하기

## 프롬프트란?

많은 최신 임베딩 모델은 [INSTRUCTOR 논문](https://huggingface.co/papers/2212.09741)에 따라 "지시문(instruction)" 또는 "프롬프트"를 사용해 학습됩니다. 프롬프트는 임베딩할 각 텍스트 앞에 붙는 문자열로, 모델이 서로 다른 종류의 텍스트를 구별할 수 있게 해 줍니다.

예를 들어 [mixedbread-ai/mxbai-embed-large-v1](https://huggingface.co/mixedbread-ai/mxbai-embed-large-v1) 모델은 모든 쿼리의 프롬프트로 `Represent this sentence for searching relevant passages: `를 사용해 학습했습니다. 이 프롬프트는 [모델 설정](https://huggingface.co/mixedbread-ai/mxbai-embed-large-v1/blob/main/config_sentence_transformers.json)에 프롬프트 이름 `"query"`로 저장되어 있으므로, `model.encode`에서 해당 `prompt_name`을 지정할 수 있습니다.

```python
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("mixedbread-ai/mxbai-embed-large-v1")
query_embedding = model.encode("What are Pandas?", prompt_name="query")
# or
# query_embedding = model.encode("What are Pandas?", prompt="Represent this sentence for searching relevant passages: ")
document_embeddings = model.encode([
    "Pandas is a software library written for the Python programming language for data manipulation and analysis.",
    "Pandas are a species of bear native to South Central China. They are also known as the giant panda or simply panda.",
    "Koala bears are not actually bears, they are marsupials native to Australia.",
])
similarity = model.similarity(query_embedding, document_embeddings)
print(similarity)
# => tensor([[0.7594, 0.7560, 0.4674]])
```

프롬프트를 사용한 추론에 관한 자세한 내용은 [프롬프트 템플릿](../../applications/computing-embeddings/README.md#prompt-templates)을 참고하세요.

## 왜 프롬프트로 학습할까요?

[INSTRUCTOR 논문](https://huggingface.co/papers/2212.09741)은 각 텍스트 앞에 프롬프트나 지시문을 추가하면 모델 성능이 평균 약 6% 향상될 수 있으며, 특히 분류, 클러스터링, 의미적 텍스트 유사도에서 크게 향상됨을 보여 주었습니다. 검색의 성능 향상은 작은 모델과 큰 모델에서 각각 0.4%와 2.7%로 눈에 띄게 낮다는 점에 유의하세요.

<img src="https://huggingface.co/tomaarsen/mpnet-base-nq-prompts/resolve/main/instructor.png" alt="instructor results" width="720"/>

더 최근에는 [BGE 논문](https://huggingface.co/papers/2309.07597)도 비슷한 결과를 보여 주었습니다. 쿼리 앞에 `Represent this sentence for searching relevant passages: `를 붙이면 검색 성능이 약 1.4% 높아졌습니다. 저자들은 지시문을 사용하면 작업별 파인튜닝의 품질에 크게 기여할 수 있다고 결론지었습니다.

<img src="https://huggingface.co/tomaarsen/mpnet-base-nq-prompts/resolve/main/bge.png" alt="bge results" width="720"/>

본질적으로 지시문이나 프롬프트를 학습과 추론에 모두 사용하면 성능을 높일 수 있습니다.

## 프롬프트로 어떻게 학습할까요?

Sentence Transformers v3.3.0 릴리스부터 [`SentenceTransformerTrainingArguments`](https://www.sbert.net/docs/package_reference/sentence_transformer/training_args.html#sentence_transformers.sentence_transformer.training_args.SentenceTransformerTrainingArguments) 클래스의 `prompts` 인수를 사용해 프롬프트로 임베딩 모델을 파인튜닝할 수 있습니다. 이 인수는 네 가지 형식을 받습니다.

1. `str`: 모든 데이터세트의 모든 열에 사용할 단일 프롬프트입니다. 예를 들면 다음과 같습니다.

    ```python
    args = SentenceTransformerTrainingArguments(
        ...,
        prompts="text: ",
        ...,
    )
    ```

2. `Dict[str, str]`: 열 이름을 프롬프트에 매핑하는 딕셔너리로, 모든 데이터세트에 적용됩니다. 예를 들면 다음과 같습니다.

    ```python
    args = SentenceTransformerTrainingArguments(
        ...,
        prompts={
            "query": "query: ",
            "answer": "document: ",
        },
        ...,
    )
    ```

3. `Dict[str, str]`: 데이터세트 이름을 프롬프트에 매핑하는 딕셔너리입니다. 학습/평가/테스트 데이터세트가 [`DatasetDict`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.DatasetDict)이거나 [`Dataset`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.Dataset)의 딕셔너리일 때만 사용해야 합니다. 예를 들면 다음과 같습니다.

    ```python
    args = SentenceTransformerTrainingArguments(
        ...,
        prompts={
            "stsb": "Represent this text for semantic similarity search: ",
            "nq": "Represent this text for retrieval: ",
        },
        ...,
    )
    ```

4. `Dict[str, Dict[str, str]]`: 데이터세트 이름을, 열 이름을 프롬프트에 매핑하는 딕셔너리에 매핑하는 딕셔너리입니다. 학습/평가/테스트 데이터세트가 [`DatasetDict`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.DatasetDict)이거나 [`Dataset`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.Dataset)의 딕셔너리일 때만 사용해야 합니다. 예를 들면 다음과 같습니다.

    ```python
    args = SentenceTransformerTrainingArguments(
        ...,
        prompts={
            "stsb": {
                "sentence1": "sts: ",
                "sentence2": "sts: ",
            },
            "nq": {
                "query": "query: ",
                "document": "document: ",
            },
        },
        ...,
    )
    ```

또한 일부 연구 논문([INSTRUCTOR](https://huggingface.co/papers/2212.09741), [NV-Embed](https://huggingface.co/papers/2405.17428))은 평균 풀링 단계에서 프롬프트를 제외하여 프롬프트가 Transformer 블록에서만 사용되게 합니다. Sentence Transformers에서는 [`Pooling`](https://www.sbert.net/docs/package_reference/sentence_transformer/modules.html#sentence_transformers.sentence_transformer.modules.Pooling) 모듈의 `include_prompt` 인수/어트리뷰트나 [`SentenceTransformer.set_pooling_include_prompt()`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.set_pooling_include_prompt) 메서드로 이를 설정할 수 있습니다. 개인적인 경험으로는 풀링에 프롬프트를 포함하는 모델의 성능이 더 좋은 경향이 있습니다.


### 학습 스크립트

프롬프트로 실제로 학습하는 방법의 예로 다음 스크립트를 참고하세요.

- [training_nq_prompts.py](https://github.com/huggingface/sentence-transformers/blob/main/examples/sentence_transformer/training/prompts/training_nq_prompts.py): 이 스크립트는 [`CachedMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.CachedMultipleNegativesRankingLoss) 손실을 사용해 [natural-questions](https://huggingface.co/datasets/sentence-transformers/natural-questions) 데이터세트의 쿼리-답변 쌍 10만 개로 [microsoft/mpnet-base](https://huggingface.co/microsoft/mpnet-base)를 파인튜닝합니다. 학습 중에 [`NanoBEIREvaluator`](https://www.sbert.net/docs/package_reference/sentence_transformer/evaluation.html#sentence_transformers.sentence_transformer.evaluation.NanoBEIREvaluator)로 모델을 평가합니다.

이 스크립트에는 1) 프롬프트를 사용할지와 2) 풀링에 프롬프트를 포함할지에 영향을 주는 변수가 두 개 있습니다. 여러 설정으로 `microsoft/mpnet-base`와 `google-bert/bert-base-uncased`를 모두 파인튜닝한 결과, 추가 비용 없이 `NDCG@10`이 각각 0.66%와 0.90% 상대적으로 향상되었습니다.

=== "Experiments with microsoft/mpnet-base"

    여러 설정으로 스크립트를 실행한 결과 다음 체크포인트를 얻었습니다.

    - [tomaarsen/mpnet-base-nq](https://huggingface.co/tomaarsen/mpnet-base-nq)
    - [tomaarsen/mpnet-base-nq-prompts](https://huggingface.co/tomaarsen/mpnet-base-nq-prompts)

    !!! note

        `microsoft/mpnet-base`는 프롬프트로 학습하면서 풀링에서 그 프롬프트를 제외할 때 약간 불안정해 보입니다. 어느 시점에 손실이 급증하는데, 예를 들어 `google-bert/bert-base-uncased`에서는 이런 현상이 관찰되지 않았습니다.

    이 두 모델에서는 프롬프트로 학습한 모델이 학습 내내 기준 모델보다 일관되게 성능이 뛰어납니다.

    <img src="https://huggingface.co/tomaarsen/mpnet-base-nq-prompts/resolve/main/mpnet_base_nq_nanobeir.png" width="480" alt="NanoBEIR results of mpnet-base-nq vs mpnet-base-nq-prompts" />

    또한 프롬프트로 학습한 모델은 자동으로 생성되는 모델 카드의 학습 데이터세트 세부 정보에 이 프롬프트를 포함합니다. [tomaarsen/mpnet-base-nq-prompts#natural-questions](https://huggingface.co/tomaarsen/mpnet-base-nq-prompts#natural-questions).

    !!! important

        프롬프트로 학습했다면 프롬프트 이름을 프롬프트 문자열에 매핑한 형태로 프롬프트를 모델 설정에 저장하는 것을 강력히 권장합니다. 저장하기 전에 `prompts` 딕셔너리로 [`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer)를 초기화하거나, 불러온 모델의 `model.prompts`를 저장하기 전에 갱신하거나, 저장된 모델의 [config_sentence_transformers.json](https://huggingface.co/tomaarsen/mpnet-base-nq-prompts/blob/main/config_sentence_transformers.json) 파일을 갱신하면 됩니다.

    모델 설정에 프롬프트를 추가하면, 프롬프트로 학습한 모델의 최종 사용법은 다음과 같습니다.

    ```python
    from sentence_transformers import SentenceTransformer

    model = SentenceTransformer("tomaarsen/mpnet-base-nq-prompts")
    query_embedding = model.encode("What are Pandas?", prompt_name="query")
    document_embeddings = model.encode([
        "Pandas is a software library written for the Python programming language for data manipulation and analysis.",
        "Pandas are a species of bear native to South Central China. They are also known as the giant panda or simply panda.",
        "Koala bears are not actually bears, they are marsupials native to Australia.",
        ],
        prompt_name="document",
    )
    similarity = model.similarity(query_embedding, document_embeddings)
    print(similarity)
    # => tensor([[0.4725, 0.7339, 0.4369]])
    ```

=== "Experiments with google-bert/bert-base-uncased"

    여러 설정으로 스크립트를 실행한 결과 다음 체크포인트를 얻었습니다.

    - [tomaarsen/bert-base-nq](https://huggingface.co/tomaarsen/bert-base-nq)
    - [tomaarsen/bert-base-nq-prompts](https://huggingface.co/tomaarsen/bert-base-nq-prompts)
    - [tomaarsen/bert-base-nq-prompts-exclude-pooling-prompts](https://huggingface.co/tomaarsen/bert-base-nq-prompts-exclude-pooling-prompts)

    이 세 모델에서는 맨 처음 평가를 제외하면 프롬프트로 학습한 모델이 학습 내내 기준 모델보다 일관되게 성능이 뛰어납니다. 평균 풀링에서 프롬프트를 제외하는 모델은 다른 두 모델보다 일관되게 성능이 눈에 띄게 나쁩니다.

    <img src="https://huggingface.co/tomaarsen/mpnet-base-nq-prompts/resolve/main/bert_base_nq_nanobeir.png" width="480" alt="NanoBEIR results" />

    또한 프롬프트로 학습한 모델은 자동으로 생성되는 모델 카드의 학습 데이터세트 세부 정보에 이 프롬프트를 포함합니다. [tomaarsen/bert-base-nq-prompts#natural-questions](https://huggingface.co/tomaarsen/bert-base-nq-prompts#natural-questions).

    !!! important

        프롬프트로 학습했다면 프롬프트 이름을 프롬프트 문자열에 매핑한 형태로 프롬프트를 모델 설정에 저장하는 것을 강력히 권장합니다. 저장하기 전에 `prompts` 딕셔너리로 [`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer)를 초기화하거나, 불러온 모델의 `model.prompts`를 저장하기 전에 갱신하거나, 저장된 모델의 [config_sentence_transformers.json](https://huggingface.co/tomaarsen/mpnet-base-nq-prompts/blob/main/config_sentence_transformers.json) 파일을 갱신하면 됩니다.

    모델 설정에 프롬프트를 추가하면, 프롬프트로 학습한 모델의 최종 사용법은 다음과 같습니다.

    ```python
    from sentence_transformers import SentenceTransformer

    model = SentenceTransformer("tomaarsen/bert-base-nq-prompts")
    query_embedding = model.encode("What are Pandas?", prompt_name="query")
    document_embeddings = model.encode([
        "Pandas is a software library written for the Python programming language for data manipulation and analysis.",
        "Pandas are a species of bear native to South Central China. They are also known as the giant panda or simply panda.",
        "Koala bears are not actually bears, they are marsupials native to Australia.",
        ],
        prompt_name="document",
    )
    similarity = model.similarity(query_embedding, document_embeddings)
    print(similarity)
    # => tensor([[0.3955, 0.8226, 0.5706]])
    ```
