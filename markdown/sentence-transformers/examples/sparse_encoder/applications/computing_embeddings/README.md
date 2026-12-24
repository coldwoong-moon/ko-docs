<!-- 원문: https://www.sbert.net/examples/sparse_encoder/applications/computing_embeddings/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 희소 임베딩 계산하기

Sentence Transformers를 [설치](../../../../docs/installation.md)했다면 Sparse Encoder 모델을 쉽게 사용할 수 있습니다.

!!! info "문서"

    1. [`SparseEncoder`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder)
    2. [`SparseEncoder.encode`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder.encode)
    3. [`SparseEncoder.similarity`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder.similarity)

```python
from sentence_transformers import SparseEncoder

# 1. Load a pretrained SparseEncoder model
model = SparseEncoder("naver/splade-cocondenser-ensembledistil")

# The sentences to encode
sentences = [
    "The weather is lovely today.",
    "It's so sunny outside!",
    "He drove to the stadium.",
]

# 2. Calculate sparse embeddings by calling model.encode()
embeddings = model.encode(sentences)
print(embeddings.shape)
# [3, 30522] - sparse representation with vocabulary size dimensions

# 3. Calculate the embedding similarities (using dot product by default)
similarities = model.similarity(embeddings, embeddings)
print(similarities)
# tensor([[   35.629,     9.154,     0.098],
#         [    9.154,    27.478,     0.019],
#         [    0.098,     0.019,    29.553]])

# 4. Check sparsity statistics
stats = SparseEncoder.sparsity(embeddings)
print(f"Sparsity: {stats['sparsity_ratio']:.2%}")  # Typically >99% zeros
print(f"Avg non-zero dimensions per embedding: {stats['active_dims']:.2f}")
```

!!! note

    문장 임베딩이라고 부르지만, Sparse Encoder는 짧은 구문이나 여러 문장으로 된 긴 텍스트에도 사용할 수 있습니다. 긴 텍스트의 임베딩에 관한 참고 사항은 [희소 입력 시퀀스 길이](#sparse-input-sequence-length)를 참고하세요.

## Sparse Encoder 모델 초기화하기

첫 단계는 사전 학습된 Sparse Encoder 모델을 불러오는 것입니다. [사전 학습 모델](../../../../docs/sparse_encoder/pretrained_models.md)의 모델이나 로컬 모델을 사용할 수 있습니다. 매개변수에 관한 정보는 [`SparseEncoder`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder)도 참고하세요.

```python
from sentence_transformers import SparseEncoder

model = SparseEncoder("naver/splade-cocondenser-ensembledistil")
# Alternatively, you can pass a path to a local model directory:
model = SparseEncoder("output/models/sparse-distilbert-nq-finetuned")
```

모델은 사용할 수 있는 가장 성능이 좋은 디바이스(예: 사용할 수 있으면 `cuda` 또는 `mps`)에 자동으로 배치됩니다. 디바이스를 명시적으로 지정할 수도 있습니다.

```python
model = SparseEncoder("naver/splade-cocondenser-ensembledistil", device="cuda")
```

## 임베딩 계산

임베딩을 계산하는 메서드는 [`SparseEncoder.encode`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder.encode)입니다.

## 입력 시퀀스 길이

BERT, RoBERTa, DistilBERT 등의 트랜스포머 모델에서는 실행 시간과 필요한 메모리가 입력 길이의 제곱에 비례해 늘어납니다. 따라서 트랜스포머는 입력 길이가 제한됩니다. BERT 기반 모델의 일반적인 값은 512개 토큰이며, 이는 (영어의 경우) 약 300~400단어에 해당합니다.

각 모델에는 처리할 수 있는 최대 토큰 수인 최대 시퀀스 길이가 `model.max_seq_length`에 있습니다. 더 긴 텍스트는 처음 `model.max_seq_length`개 토큰까지 잘립니다.

```python
from sentence_transformers import SparseEncoder

model = SparseEncoder("naver/splade-cocondenser-ensembledistil")
print("Max Sequence Length:", model.max_seq_length)
# => Max Sequence Length: 256

# Change the length to 200
model.max_seq_length = 200

print("Max Sequence Length:", model.max_seq_length)
# => Max Sequence Length: 200
```

!!! note

    해당 트랜스포머 모델이 최대로 지원하는 것보다 길이를 늘릴 수는 없습니다. 또한 짧은 텍스트로 학습한 모델이라면 긴 텍스트의 표현이 그다지 좋지 않을 수 있습니다.

## 희소성 제어하기

희소 모델에서는 `max_active_dims` 매개변수로 출력 임베딩의 최대 활성 차원 수(0이 아닌 값의 수)를 제어할 수 있습니다. 메모리 사용량과 필요한 저장 공간을 줄이고 정확도와 검색 지연 시간의 절충을 제어하는 데 특히 유용합니다.

`max_active_dims`는 모델을 초기화할 때나 인코딩할 때 지정할 수 있습니다.

```python
from sentence_transformers import SparseEncoder

# Initialize the SPLADE model
model = SparseEncoder("naver/splade-cocondenser-ensembledistil")

# Embed a list of sentences
sentences = [
   "This framework generates embeddings for each input sentence",
   "Sentences are passed as a list of string.",
   "The quick brown fox jumps over the lazy dog.",
]

# Generate embeddings
embeddings = model.encode(sentences)

# Print embedding dimensionality and sparsity
print(f"Embedding dim: {model.get_embedding_dimension()}")

stats = model.sparsity(embeddings)
print(f"Embedding sparsity: {stats}")
print(f"Average non-zero dimensions: {stats['active_dims']:.2f}")
print(f"Sparsity percentage: {stats['sparsity_ratio']:.2%}")
"""
Embedding dim: 30522
Embedding sparsity: {'active_dims': 56.333335876464844, 'sparsity_ratio': 0.9981543366792325}
Average non-zero dimensions: 56.33
Sparsity percentage: 99.82%
"""

# Example of using max_active_dims during encoding to limit the active dimensions
embeddings_limited = model.encode(sentences, max_active_dims=32)
stats_limited = model.sparsity(embeddings_limited)
print(f"Limited embedding sparsity: {stats_limited}")
print(f"Average non-zero dimensions: {stats_limited['active_dims']:.2f}")
print(f"Sparsity percentage: {stats_limited['sparsity_ratio']:.2%}")
"""
Limited embedding sparsity: {'active_dims': 32.0, 'sparsity_ratio': 0.9989515759124565}
Average non-zero dimensions: 32.00
Sparsity percentage: 99.90%
"""
```

`max_active_dims`를 설정하면 모델은 값이 가장 큰 상위 K개 차원만 유지하고 나머지 값을 모두 0으로 설정합니다. 이렇게 하면 임베딩이 가장 중요한 의미 정보를 보존하면서 제어된 수준의 희소성을 유지합니다.

!!! note

    `max_active_dims` 값을 매우 낮게 설정하면 검색 결과의 품질이 떨어질 수 있습니다. 최적의 값은 구체적인 사용 사례와 데이터세트에 따라 다릅니다.

`max_active_dims`로 희소성을 제어할 때의 주요 이점 중 하나는 메모리 사용량 감소입니다. 메모리 절감을 보여 주는 예는 다음과 같습니다.

```python
def get_sparse_embedding_memory_size(tensor):
    # For sparse tensors, only count non-zero elements
    return (tensor._values().element_size() * tensor._values().nelement() + 
           tensor._indices().element_size() * tensor._indices().nelement())

print(f"Original embeddings memory: {get_sparse_embedding_memory_size(embeddings) / 1024:.2f} KB")
print(f"Embeddings with max_active_dims=32 memory: {get_sparse_embedding_memory_size(embeddings_limited) / 1024:.2f} KB")
"""
Original embeddings memory: 3.32 KB
Embeddings with max_active_dims=32 memory: 1.88 KB
"""
```

예제에서 보듯이 활성 차원을 32개로 제한하면 메모리 사용량이 약 43% 줄어듭니다. 이 효율성은 큰 문서 모음을 다룰 때 더욱 중요해지지만, 임베딩 표현의 품질이 떨어질 가능성과 균형을 맞춰야 합니다. 각 [평가기 클래스](https://www.sbert.net/docs/package_reference/sparse_encoder/evaluation.html)에는 평가 중에 활성 차원 수를 제어하도록 설정할 수 있는 `max_active_dims` 매개변수가 있으므로, 여러 설정의 성능을 쉽게 비교할 수 있습니다.

## SPLADE 모델의 해석 가능성

SPLADE 모델을 사용할 때의 주요 장점은 해석 가능성입니다. 임베딩에 가장 많이 기여하는 토큰을 쉽게 시각화해, 모델이 텍스트에서 무엇을 중요하게 여기는지 파악할 수 있습니다.

```python
from sentence_transformers import SparseEncoder

# Initialize the SPLADE model
model = SparseEncoder("naver/splade-cocondenser-ensembledistil")

# Embed a list of sentences
sentences = [
   "This framework generates embeddings for each input sentence",
   "Sentences are passed as a list of string.",
   "The quick brown fox jumps over the lazy dog.",
]

# Generate embeddings
embeddings = model.encode(sentences)

# Visualize top tokens for each text
top_k = 10

token_weights = model.decode(embeddings, top_k=top_k)

print(f"\nTop tokens {top_k} for each text:")
# The result is a list of sentence embeddings as numpy arrays
for i, sentence in enumerate(sentences):
   token_scores = ", ".join([f'("{token.strip()}", {value:.2f})' for token, value in token_weights[i]])
   print(f"{i}: {sentence} -> Top tokens:  {token_scores}")

"""
Top tokens 10 for each text:
   0: This framework generates embeddings for each input sentence -> Top tokens:  ("framework", 2.19), ("##bed", 2.12), ("input", 1.99), ("each", 1.60), ("em", 1.58), ("sentence", 1.49), ("generate", 1.42), ("##ding", 1.33), ("sentences", 1.10), ("create", 0.93)
   1: Sentences are passed as a list of string. -> Top tokens:  ("string", 2.72), ("pass", 2.24), ("sentences", 2.15), ("passed", 2.07), ("sentence", 1.90), ("strings", 1.86), ("list", 1.84), ("lists", 1.49), ("as", 1.18), ("passing", 0.73)
   2: The quick brown fox jumps over the lazy dog. -> Top tokens:  ("lazy", 2.18), ("fox", 1.67), ("brown", 1.56), ("over", 1.52), ("dog", 1.50), ("quick", 1.49), ("jump", 1.39), ("dogs", 1.25), ("foxes", 0.99), ("jumping", 0.84)
"""
```

이런 해석 가능성은 검색 응용에서 특정 문서가 일치하거나 일치하지 않는 이유를 이해하는 데 도움이 되며, 모델의 동작을 투명하게 보여 줍니다.

## 다중 프로세스 / 다중 GPU 인코딩

둘 이상의 GPU(또는 CPU 머신의 여러 프로세스)로 입력 텍스트를 인코딩할 수 있습니다. 큰 데이터세트에는 크게 도움이 되는 편이지만, 작은 데이터세트에서는 여러 프로세스를 시작하는 오버헤드가 클 수 있습니다.

[`SparseEncoder.encode()`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder.encode)(또는 [`SparseEncoder.encode_query()`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder.encode_query)나 [`SparseEncoder.encode_document()`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder.encode_document))를 다음 중 하나와 함께 사용할 수 있습니다.

- `device` 매개변수. 단일 프로세스 계산에는 `"cuda:0"`이나 `"cpu"` 등으로 설정하고, 다중 프로세스나 다중 GPU 계산에는 `["cuda:0", "cuda:1"]`이나 `["cpu", "cpu", "cpu", "cpu"]` 같은 디바이스 리스트로 설정할 수 있습니다.

    ```python
    from sentence_transformers import SparseEncoder

    def main():
        model = SparseEncoder("naver/splade-cocondenser-ensembledistil")
        # Encode with multiple GPUs
        embeddings = model.encode(
            inputs,
            device=["cuda:0", "cuda:1"]  # or ["cpu", "cpu", "cpu", "cpu"]
        )

    if __name__ == "__main__":
        main()
    ```

- `pool` 매개변수. `["cuda:0", "cuda:1"]`이나 `["cpu", "cpu", "cpu", "cpu"]` 같은 디바이스 리스트로 [`SparseEncoder.start_multi_process_pool()`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder.start_multi_process_pool)을 호출한 다음 제공할 수 있습니다. 이 방법의 장점은 여러 번의 [`SparseEncoder.encode()`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder.encode) 호출에 풀을 재사용할 수 있다는 것이며, 호출할 때마다 새 풀을 시작하는 것보다 훨씬 효율적입니다.

    ```python
    from sentence_transformers import SparseEncoder

    def main():
        model = SparseEncoder("naver/splade-cocondenser-ensembledistil")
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
