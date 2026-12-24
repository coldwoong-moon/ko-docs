<!-- 원문: https://www.sbert.net/examples/sentence_transformer/applications/computing-embeddings/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 임베딩 계산하기

Sentence Transformers를 [설치](../../../../docs/installation.md)했다면 Sentence Transformer 모델을 쉽게 사용할 수 있습니다.

!!! info "문서"

    1. [`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer)
    2. [`SentenceTransformer.encode`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.encode)
    3. [`SentenceTransformer.similarity`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.similarity)

```python
from sentence_transformers import SentenceTransformer

# 1. Load a pretrained Sentence Transformer model
model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")

# The sentences to encode
sentences = [
    "The weather is lovely today.",
    "It's so sunny outside!",
    "He drove to the stadium.",
]

# 2. Calculate embeddings by calling model.encode()
embeddings = model.encode(sentences)
print(embeddings.shape)
# [3, 384]

# 3. Calculate the embedding similarities
similarities = model.similarity(embeddings, embeddings)
print(similarities)
# tensor([[1.0000, 0.6660, 0.1046],
#         [0.6660, 1.0000, 0.1411],
#         [0.1046, 0.1411, 1.0000]])
```

!!! note

    문장 임베딩이라고 부르지만, Sentence Transformers는 짧은 구문이나 여러 문장으로 된 긴 텍스트에도 사용할 수 있습니다. 긴 텍스트의 임베딩에 관한 참고 사항은 [입력 시퀀스 길이](#input-sequence-length)를 참고하세요.

## Sentence Transformer 모델 초기화하기

첫 단계는 사전 학습된 Sentence Transformer 모델을 불러오는 것입니다. [사전 학습 모델](../../../../docs/sentence_transformer/pretrained_models.md)의 모델이나 로컬 모델을 사용할 수 있습니다. 매개변수에 관한 정보는 [`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer)도 참고하세요.

```python
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("sentence-transformers/all-mpnet-base-v2")
# Alternatively, you can pass a path to a local model directory:
model = SentenceTransformer("output/models/mpnet-base-finetuned-all-nli")
```

모델은 사용할 수 있는 가장 성능이 좋은 디바이스(예: 사용할 수 있으면 `cuda` 또는 `mps`)에 자동으로 배치됩니다. 디바이스를 명시적으로 지정할 수도 있습니다.

```python
model = SentenceTransformer("sentence-transformers/all-mpnet-base-v2", device="cuda")
```

## 임베딩 계산

임베딩을 계산하는 메서드는 [`SentenceTransformer.encode`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.encode)입니다.

## 프롬프트 템플릿

일부 모델은 최적의 성능을 내려면 특정 텍스트 *프롬프트*를 사용해야 합니다. 예를 들어 [intfloat/multilingual-e5-large](https://huggingface.co/intfloat/multilingual-e5-large)에서는 모든 쿼리 앞에 `"query: "`를, 모든 구절 앞에 `"passage: "`를 붙여야 합니다. 또 다른 예로 [BAAI/bge-large-en-v1.5](https://huggingface.co/BAAI/bge-large-en-v1.5)는 입력 텍스트 앞에 `"Represent this sentence for searching relevant passages: "`를 붙일 때 검색 성능이 가장 좋습니다.

Sentence Transformer 모델은 `prompts`와 `default_prompt_name` 매개변수로 초기화할 수 있습니다.

- `prompts`는 프롬프트 이름을 프롬프트 텍스트에 대응시키는 프롬프트 딕셔너리를 받는 선택적 인수입니다. 프롬프트는 추론할 때 입력 텍스트 앞에 붙습니다. 예:

    ```python
    model = SentenceTransformer(
        "intfloat/multilingual-e5-large",
        prompts={
            "classification": "Classify the following text: ",
            "retrieval": "Retrieve semantically similar text: ",
            "clustering": "Identify the topic or theme based on the text: ",
        },
    )
    # or
    model.prompts = {
        "classification": "Classify the following text: ",
        "retrieval": "Retrieve semantically similar text: ",
        "clustering": "Identify the topic or theme based on the text: ",
    }
    ```

- `default_prompt_name`은 사용할 기본 프롬프트를 결정하는 선택적 인수입니다. `prompts`에 있는 프롬프트 이름이어야 합니다. `None`이면 기본적으로 프롬프트를 사용하지 않습니다. 예:

    ```python
    model = SentenceTransformer(
        "intfloat/multilingual-e5-large",
        prompts={
            "classification": "Classify the following text: ",
            "retrieval": "Retrieve semantically similar text: ",
            "clustering": "Identify the topic or theme based on the text: ",
        },
        default_prompt_name="retrieval",
    )
    # or
    model.default_prompt_name="retrieval"
    ```

두 매개변수 모두 저장된 모델의 `config_sentence_transformers.json` 파일에 지정할 수도 있습니다. 그러면 불러올 때 이 옵션들을 직접 지정하지 않아도 됩니다. Sentence Transformer 모델을 저장하면 이 옵션들도 자동으로 저장됩니다.

추론할 때 프롬프트는 몇 가지 방법으로 적용할 수 있습니다. 다음 모든 경우에 동일한 텍스트가 임베딩됩니다.

1. `SentenceTransformer.encode`에서 `prompt` 옵션을 명시적으로 사용합니다.

    ```python
    embeddings = model.encode("How to bake a strawberry cake", prompt="Retrieve semantically similar text: ")
    ```

2. a) 초기화 또는 b) 모델 설정에서 불러온 프롬프트를 이용해, `SentenceTransformer.encode`에서 `prompt_name` 옵션을 명시적으로 사용합니다.

    ```python
    embeddings = model.encode("How to bake a strawberry cake", prompt_name="retrieval")
    ```

3. `SentenceTransformer.encode`에 `prompt`와 `prompt_name`이 모두 지정되지 않으면 `default_prompt_name`으로 지정한 프롬프트가 적용됩니다. 이 값이 `None`이면 프롬프트가 적용되지 않습니다.

    ```python
    embeddings = model.encode("How to bake a strawberry cake")
    ```

## 입력 시퀀스 길이

BERT, RoBERTa, DistilBERT 등의 트랜스포머 모델에서는 실행 시간과 필요한 메모리가 입력 길이의 제곱에 비례해 늘어납니다. 따라서 트랜스포머는 입력 길이가 제한됩니다. BERT 기반 모델의 일반적인 값은 512개 토큰이며, 이는 (영어의 경우) 약 300~400단어에 해당합니다.

각 모델에는 처리할 수 있는 최대 토큰 수인 최대 시퀀스 길이가 `model.max_seq_length`에 있습니다. 더 긴 텍스트는 처음 `model.max_seq_length`개 토큰까지 잘립니다.

```python
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")
print("Max Sequence Length:", model.max_seq_length)
# => Max Sequence Length: 256

# Change the length to 200
model.max_seq_length = 200

print("Max Sequence Length:", model.max_seq_length)
# => Max Sequence Length: 200
```

!!! note

    해당 트랜스포머 모델이 최대로 지원하는 것보다 길이를 늘릴 수는 없습니다. 또한 짧은 텍스트로 학습한 모델이라면 긴 텍스트의 표현이 그다지 좋지 않을 수 있습니다.

## 다중 프로세스 / 다중 GPU 인코딩

둘 이상의 GPU(또는 CPU 머신의 여러 프로세스)로 입력 텍스트를 인코딩할 수 있습니다. 큰 데이터세트에는 크게 도움이 되는 편이지만, 작은 데이터세트에서는 여러 프로세스를 시작하는 오버헤드가 클 수 있습니다. 예제는 [computing_embeddings_multi_gpu.py](https://github.com/huggingface/sentence-transformers/blob/main/examples/sentence_transformer/applications/computing-embeddings/computing_embeddings_multi_gpu.py)를 참고하세요.

[`SentenceTransformer.encode()`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.encode)(또는 [`SentenceTransformer.encode_query()`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.encode_query)나 [`SentenceTransformer.encode_document()`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.encode_document))를 다음 중 하나와 함께 사용할 수 있습니다.

- `device` 매개변수. 단일 프로세스 계산에는 `"cuda:0"`이나 `"cpu"` 등으로 설정하고, 다중 프로세스나 다중 GPU 계산에는 `["cuda:0", "cuda:1"]`이나 `["cpu", "cpu", "cpu", "cpu"]` 같은 디바이스 리스트로 설정할 수 있습니다.

    ```python
    from sentence_transformers import SentenceTransformer

    def main():
        model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")
        # Encode with multiple GPUs
        embeddings = model.encode(
            inputs,
            device=["cuda:0", "cuda:1"]  # or ["cpu", "cpu", "cpu", "cpu"]
        )

    if __name__ == "__main__":
        main()
    ```

- `pool` 매개변수. `["cuda:0", "cuda:1"]`이나 `["cpu", "cpu", "cpu", "cpu"]` 같은 디바이스 리스트로 [`SentenceTransformer.start_multi_process_pool()`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.start_multi_process_pool)을 호출한 다음 제공할 수 있습니다. 이 방법의 장점은 여러 번의 [`SentenceTransformer.encode()`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.encode) 호출에 풀을 재사용할 수 있다는 것이며, 호출할 때마다 새 풀을 시작하는 것보다 훨씬 효율적입니다.

    ```python
    from sentence_transformers import SentenceTransformer

    def main():
        model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")
        # Start a multi-process pool with multiple GPUs
        pool = model.start_multi_process_pool(target_devices=["cuda:0", "cuda:1"])
        # Encode with multiple GPUs
        embeddings = model.encode(inputs, pool=pool)
        # Don't forget to stop the pool after usage
        model.stop_multi_process_pool(pool)

    if __name__ == "__main__":
        main()
    ```

또한 `chunk_size` 매개변수로 각 프로세스에 보내는 청크의 크기를 제어할 수 있습니다. 이는 `batch_size` 매개변수와 다릅니다. 예를 들어 `chunk_size=1000`이고 `batch_size=32`이면, 입력 텍스트를 1000개씩 청크로 나누어 각 청크를 프로세스에 보내고, 한 번에 32개씩 배치로 임베딩합니다. 특히 큰 데이터세트에서 메모리 관리와 성능에 도움이 될 수 있습니다.
