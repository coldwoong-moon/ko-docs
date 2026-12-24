<!-- 원문: https://www.sbert.net/docs/multi_vector_encoder/usage/efficiency.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 추론 속도 높이기

Sentence Transformers는 Multi-Vector Encoder 모델로 다중 벡터 임베딩을 계산하는 백엔드 3가지를 지원하며, 각 백엔드에는 추론 속도를 높이는 자체 최적화가 있습니다.

- [**PyTorch**](#pytorch): Multi-Vector Encoder의 기본 백엔드입니다.
- [**ONNX**](#onnx): 유연하고 효율적인 모델 가속기.
- [**OpenVINO**](#openvino): 주로 Intel 하드웨어를 위한 모델 최적화.
- [**벤치마크**](#benchmarks): 여러 백엔드의 벤치마크.
- [**사용자 인터페이스**](#user-interface): 모델을 내보내고 최적화하고 양자화하는 GUI.

## PyTorch

PyTorch 백엔드는 Multi-Vector Encoder의 기본 백엔드입니다. 디바이스를 지정하지 않으면 "cuda", "mps", "npu", "xpu", "hpu", "neuron", "cpu" 중 사용할 수 있는 첫 번째 옵션을 사용합니다. 기본 사용법은 다음과 같습니다.

```python
from sentence_transformers import MultiVectorEncoder

model = MultiVectorEncoder("mixedbread-ai/mxbai-edge-colbert-v0-32m")

queries = ["What is the capital of France?"]
documents = [
    "Paris is the capital of France.",
    "Berlin is the capital of Germany.",
]

query_embeddings = model.encode_query(queries)
document_embeddings = model.encode_document(documents)

scores = model.similarity(query_embeddings, document_embeddings)
print(scores)
# tensor([[10.6578, 10.4499]])
```

GPU를 사용한다면 다음 옵션으로 추론 속도를 높일 수 있습니다.

=== "float16 (fp16)"

    Float32(fp32, 완전 정밀도)는 `torch`의 기본 부동소수점 형식이고, float16(fp16, 반정밀도)은 모델 정확도를 거의 잃지 않으면서 GPU 추론 속도를 높일 수 있는 축소 정밀도 부동소수점 형식입니다. 사용하려면 초기화할 때 `torch_dtype`을 지정하거나, 초기화한 모델에서 [`model.half()`](https://pytorch.org/docs/stable/generated/torch.Tensor.half.html)를 호출하세요.

    ```python
    from sentence_transformers import MultiVectorEncoder

    model = MultiVectorEncoder("mixedbread-ai/mxbai-edge-colbert-v0-32m", model_kwargs={"torch_dtype": "float16"})
    # or: model.half()

    documents = [
        "Paris is the capital of France.",
        "Berlin is the capital of Germany.",
    ]
    document_embeddings = model.encode_document(documents)
    ```

=== "bfloat16 (bf16)"

    Bfloat16(bf16)은 fp16과 비슷하지만 fp32의 원래 정확도를 더 많이 보존합니다. 사용하려면 초기화할 때 `torch_dtype`을 지정하거나, 초기화한 모델에서 [`model.bfloat16()`](https://pytorch.org/docs/stable/generated/torch.Tensor.bfloat16.html)을 호출하세요.

    ```python
    from sentence_transformers import MultiVectorEncoder

    model = MultiVectorEncoder("mixedbread-ai/mxbai-edge-colbert-v0-32m", model_kwargs={"torch_dtype": "bfloat16"})
    # or: model.bfloat16()

    documents = [
        "Paris is the capital of France.",
        "Berlin is the capital of Germany.",
    ]
    document_embeddings = model.encode_document(documents)
    ```

=== "Flash Attention"

    [Flash Attention](https://github.com/Dao-AILab/flash-attention)은 GPU에서 추론 속도를 크게 높일 수 있는 효율적인 어텐션 구현입니다. 가변 길이를 지원하는 Flash Attention을 사용할 수 있으면, Sentence Transformers는 텍스트 전용 입력을 하나의 시퀀스로 이어 붙여 패딩을 자동으로 생략합니다. Multi-Vector Encoder에서는 문서를 공통 길이로 자르기만 하고 패딩하지는 않아 배치 길이가 크게 달라지므로 특히 유리합니다.

    Flash Attention을 사용하려면 `model_kwargs`에 `attn_implementation="flash_attention_2"`를 지정하세요. Flash Attention은 `flash-attn` 패키지 없이 Flash Attention을 지원하는 `pip install kernels`로 설치하거나, `pip install flash-attn`으로 설치할 수 있습니다. 아래 벤치마크에서는 이를 fp16과 결합한 것이 측정한 설정 중 가장 빨랐으며(fp32 대비 2.44배), 검색 품질의 손실은 없었습니다.

    ```python
    from sentence_transformers import MultiVectorEncoder

    model = MultiVectorEncoder(
        "lightonai/GTE-ModernColBERT-v1",
        model_kwargs={"attn_implementation": "flash_attention_2", "torch_dtype": "float16"},
    )

    documents = [
        "Paris is the capital of France.",
        "Berlin is the capital of Germany.",
    ]
    document_embeddings = model.encode_document(documents)
    ```

    !!! warning

        비참여(non-attend) 쿼리 확장(`attend=False`, 예: `colbert-ir/colbertv2.0` 같은 Stanford-NLP 체크포인트와 `answerdotai/answerai-colbert-small-v1`)을 쓰는 모델은 불러올 때 Flash Attention을 거부합니다. Flash Attention은 `attention_mask=0`인 위치를 제거하므로, MaxSim이 사용하는 `[MASK]` 확장 토큰이 어텐션 업데이트를 전혀 받지 못하기 때문입니다. 이런 모델에는 `"sdpa"`를 사용하거나(의미가 유지됨), 모델을 `query_expansion={..., "attend": True}`로 전환하세요(의미가 바뀌므로 다시 평가해야 함). `attend=True` 확장을 쓰는 모델(예: `lightonai/GTE-ModernColBERT-v1`)은 별도 설정 없이 Flash Attention과 함께 동작합니다.

    입력 언패딩은 내부 `Transformer` 모듈의 `unpad_inputs`로 제어할 수 있습니다.

    ```python
    model[0].unpad_inputs = False   # Force padding
    model[0].unpad_inputs = True    # Explicitly request unpadding
    model[0].unpad_inputs = None    # Auto-detect (default)
    ```

    입력 평탄화는 학습 속도도 높입니다. [`CachedMultiVectorMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/losses.html#sentence_transformers.multi_vector_encoder.losses.CachedMultiVectorMultipleNegativesRankingLoss)로 학습할 때 `mini_batch_size` 대신 `mini_batch_num_tokens`를 설정할 수 있습니다. 그러면 미니배치를 시퀀스 수가 아니라 총 토큰 수를 기준으로 채우므로, 배치 안에서 시퀀스 길이가 어떻게 분포하든 모든 미니배치가 비슷한 양의 작업을 수행하고 비슷하고 예측 가능한 양의 메모리를 사용합니다.

=== "torch.compile"

    [`model.compile()`](https://www.sbert.net/docs/package_reference/base/model.html#sentence_transformers.base.model.BaseModel.compile)은 모델의 순전파를 [`torch.compile()`](https://pytorch.org/docs/stable/generated/torch.compile.html)로 감쌉니다. 도움이 되는지는 모델과 하드웨어에 크게 좌우됩니다. 이점은 모델 크기에 따라 커지며, 빠른 GPU에서 매우 작은 모델은 토큰화와 Python 오버헤드가 추론의 대부분을 차지하므로 이득이 거의 없거나 오히려 조금 느려질 수 있습니다. 반드시 자신의 모델, 하드웨어, 입력으로 측정하세요. 위의 fp16/bf16 옵션과 함께 사용할 수 있습니다.

    ```python
    from sentence_transformers import MultiVectorEncoder

    model = MultiVectorEncoder("mixedbread-ai/mxbai-edge-colbert-v0-32m", model_kwargs={"torch_dtype": "bfloat16"})
    model.compile(dynamic=True)

    documents = [
        "Paris is the capital of France.",
        "Berlin is the capital of Germany.",
    ]
    document_embeddings = model.encode_document(documents)
    ```

    `dynamic=True`는 동적 형상을 활성화해 컴파일된 그래프가 가변 시퀀스 길이를 처리할 수 있게 하며, 입력의 길이가 다양할 때 재컴파일을 줄입니다. Multi-Vector Encoder는 문서를 공통 길이로 자르기만 하고 패딩하지는 않으므로 단일 벡터 모델보다 이 점이 더 중요합니다. 컴파일은 지연 방식으로 이루어지므로, 벤치마크하거나 서빙하기 전에 대표적인 입력으로 모델을 워밍업하세요.

### AWS Trainium

[AWS Trainium](https://aws.amazon.com/ai/machine-learning/trainium/)은 AWS가 설계한 머신러닝 가속기 제품군으로, Amazon EC2 Trn 인스턴스에서 사용할 수 있습니다. Sentence Transformers는 Neuron 장치용 네이티브 PyTorch 백엔드인 TorchNeuron을 통해 Trainium에서 실행됩니다. PyTorch에서 Trainium 장치의 이름은 `"neuron"`입니다.

시작하려면 [AWS Neuron 설정 가이드](https://awsdocs-neuron.readthedocs-hosted.com/en/latest/setup/pytorch/index.html)에 따라 TorchNeuron을 설치하세요. 설치하고 나면 PyTorch를 임포트할 때 `"neuron"` 장치가 자동으로 등록됩니다.

```python
from sentence_transformers import MultiVectorEncoder

model = MultiVectorEncoder("answerdotai/answerai-colbert-small-v1", device="neuron")
query_embeddings = model.encode_query(["Which planet is known as the Red Planet?"])
document_embeddings = model.encode_document(
    ["Mars is known as the Red Planet.", "Venus is often called Earth's twin."]
)
scores = model.similarity(query_embeddings, document_embeddings)
```

`model.to("neuron")`으로 이미 불러온 모델을 옮기거나 `encode_query` 또는 `encode_document`에 `device="neuron"`을 전달할 수도 있습니다. 디바이스를 명시하지 않으면 Sentence Transformers는 Neuron을 사용할 수 있고 우선순위가 더 높은 가속기를 사용할 수 없을 때 Neuron을 선택합니다. 새로운 입력 형상의 첫 호출은 Neuron이 연산을 컴파일하는 동안 더 오래 걸릴 수 있습니다. 처리량을 측정하기 전에 반드시 대표적인 배치로 워밍업하세요.

여러 디바이스로 추론하려면 새 Python 프로세스에서 다음 예제를 실행하세요. 워커 프로세스가 Neuron 코어를 확보할 수 있도록 모델을 CPU에 불러오고, 보이는 논리 디바이스 인덱스를 `encode_document`에 전달합니다.

```python
from sentence_transformers import MultiVectorEncoder

if __name__ == "__main__":
    model = MultiVectorEncoder("answerdotai/answerai-colbert-small-v1", device="cpu")
    documents = ["Mars is known as the Red Planet.", "Venus is often called Earth's twin."]
    document_embeddings = model.encode_document(documents, device=["neuron:0", "neuron:1"])
```

`start_multi_process_pool()`도 Neuron 장치를 자동으로 감지해 논리 장치마다 워커를 하나씩 사용합니다(`NEURON_RT_VISIBLE_CORES`가 설정되어 있으면 이를 따름). 다중 장치 추론은 독립적인 모델 복제본을 사용합니다. Neuron 코어는 프로세스별로 예약되므로, 부모 프로세스가 Neuron을 사용하기 전에 풀을 시작하세요.

## ONNX

ONNX는 모델을 ONNX 형식으로 변환하고 ONNX Runtime으로 실행해 추론 속도를 높이는 데 사용할 수 있습니다. ONNX 백엔드를 사용하려면 CPU 가속에는 `onnx`, GPU 가속에는 `onnx-gpu` 추가 옵션으로 Sentence Transformers를 설치해야 합니다.

```bash
pip install sentence-transformers[onnx-gpu]
# or
pip install sentence-transformers[onnx]
```

모델을 ONNX 형식으로 변환하려면 다음 코드를 사용합니다.

```python
from sentence_transformers import MultiVectorEncoder

model = MultiVectorEncoder("mixedbread-ai/mxbai-edge-colbert-v0-32m", backend="onnx")

queries = ["What is the capital of France?"]
documents = [
    "Paris is the capital of France.",
    "Berlin is the capital of Germany.",
]

query_embeddings = model.encode_query(queries)
document_embeddings = model.encode_document(documents)

scores = model.similarity(query_embeddings, document_embeddings)
print(scores)
# tensor([[10.6578, 10.4499]])
```

모델 경로나 저장소에 ONNX 형식의 모델이 이미 있으면 Sentence Transformers가 자동으로 그것을 사용합니다. 그렇지 않으면 모델을 ONNX 형식으로 변환합니다.

!!! note

    ONNX 내보내기는 문맥화된 토큰 임베딩을 출력하는 Transformer 구성 요소만 변환합니다. 나머지 파이프라인 모듈(다중 벡터 차원으로의 투영, 점수 계산 마스크, 토큰 수준 정규화)은 그 위에서 PyTorch로 실행되며, 쿼리/문서 길이 상한과 쿼리 확장은 토큰화 중에 적용됩니다. 따라서 모든 백엔드가 동일한 임베딩을 생성하지만, ONNX 모델을 Sentence Transformers 밖에서 사용하려면 이 단계들을 직접 적용해야 합니다.

`model_kwargs`로 전달한 모든 키워드 인수는 `ORTModel.from_pretrained`에 전달됩니다. 주목할 만한 인수는 다음과 같습니다.

- `provider`: 모델을 불러오는 데 사용할 ONNX Runtime 프로바이더. 예: `"CPUExecutionProvider"`. 가능한 프로바이더는 <https://onnxruntime.ai/docs/execution-providers/>를 참고하세요. 지정하지 않으면 가장 강력한 프로바이더(예: `"CUDAExecutionProvider"`)를 사용합니다.
- `file_name`: 불러올 ONNX 파일의 이름. 지정하지 않으면 기본값은 `"model.onnx"`이고, 없으면 `"onnx/model.onnx"`입니다. 최적화하거나 양자화한 모델을 지정할 때 유용합니다.
- `export`: 모델을 내보낼지 지정하는 불리언 플래그. 제공하지 않으면, 모델 저장소나 디렉터리에 ONNX 모델이 아직 없을 때 `export`가 `True`로 설정됩니다.

!!! tip

    코드를 실행할 때마다 다시 내보내지 않도록 내보낸 모델을 저장할 것을 강력히 권장합니다. 로컬 모델이라면 [`model.save_pretrained()`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.save_pretrained)를 호출합니다.

    ```python
    model = MultiVectorEncoder("path/to/my/model", backend="onnx")
    model.save_pretrained("path/to/my/model")
    ```

    Hugging Face Hub의 모델이라면 [`model.push_to_hub()`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.push_to_hub)를 사용합니다.

    ```python
    model = MultiVectorEncoder("mixedbread-ai/mxbai-edge-colbert-v0-32m", backend="onnx")
    model.push_to_hub("mixedbread-ai/mxbai-edge-colbert-v0-32m", create_pr=True)
    ```

#### ONNX 모델 최적화

ONNX 모델은 [Optimum](https://huggingface.co/docs/optimum/index)으로 최적화해 CPU와 GPU 모두에서 속도를 높일 수 있습니다. 이를 위해 지정한 디렉터리나 모델 저장소에 최적화된 모델을 저장하는 [`export_optimized_onnx_model()`](https://www.sbert.net/docs/package_reference/util/backend.html#sentence_transformers.backend.export_optimized_onnx_model) 함수를 사용합니다. 이 함수에 필요한 인수는 다음과 같습니다.

- `model`: ONNX 백엔드로 불러온 Sentence Transformer, Sparse Encoder, Cross Encoder, Multi-Vector Encoder 모델입니다.
- `optimization_config`: `AutoOptimizationConfig`의 최적화 수준을 나타내는 `"O1"`, `"O2"`, `"O3"`, `"O4"` 또는 `OptimizationConfig` 인스턴스.
- `model_name_or_path`: 최적화된 모델 파일을 저장할 경로. Hugging Face Hub에 푸시하려면 저장소 이름.
- `push_to_hub`: (선택 사항) 최적화된 모델을 Hugging Face Hub에 푸시할지 나타내는 불리언.
- `create_pr`: (선택 사항) Hugging Face Hub에 푸시할 때 풀 리퀘스트를 만들지 나타내는 불리언. 저장소에 대한 쓰기 권한이 없을 때 유용합니다.
- `file_suffix`: (선택 사항) 저장할 때 모델 이름에 덧붙일 문자열. 지정하지 않으면 최적화 수준 이름 문자열을 사용하고, 최적화 설정이 단순한 최적화 수준 문자열이 아니었다면 `"optimized"`를 사용합니다.

다음은 [최적화 수준 3](https://huggingface.co/docs/optimum-onnx/en/onnxruntime/usage_guides/optimization)(기본 및 확장 일반 최적화, 트랜스포머 전용 융합, 빠른 Gelu 근사)으로 모델을 내보내는 예제입니다.

=== "Hugging Face Hub Model"

    한 번만 최적화합니다.

    ```python
    from sentence_transformers import MultiVectorEncoder, export_optimized_onnx_model

    model = MultiVectorEncoder("mixedbread-ai/mxbai-edge-colbert-v0-32m", backend="onnx")
    export_optimized_onnx_model(
        model=model,
        optimization_config="O3",
        model_name_or_path="mixedbread-ai/mxbai-edge-colbert-v0-32m",
        push_to_hub=True,
        create_pr=True,
    )
    ```

    풀 리퀘스트가 병합되기 전:

    ```python
    from sentence_transformers import MultiVectorEncoder

    pull_request_nr = 2 # NOTE: Update this to the number of your pull request
    model = MultiVectorEncoder(
        "mixedbread-ai/mxbai-edge-colbert-v0-32m",
        backend="onnx",
        model_kwargs={"file_name": "onnx/model_O3.onnx"},
        revision=f"refs/pr/{pull_request_nr}"
    )
    ```

    풀 리퀘스트가 병합된 후:

    ```python
    from sentence_transformers import MultiVectorEncoder

    model = MultiVectorEncoder(
        "mixedbread-ai/mxbai-edge-colbert-v0-32m",
        backend="onnx",
        model_kwargs={"file_name": "onnx/model_O3.onnx"},
    )
    ```

=== "Local Model"

    한 번만 최적화합니다.

    ```python
    from sentence_transformers import MultiVectorEncoder, export_optimized_onnx_model

    model = MultiVectorEncoder("path/to/my/colbert-legal-finetuned", backend="onnx")
    export_optimized_onnx_model(
        model=model, optimization_config="O3", model_name_or_path="path/to/my/colbert-legal-finetuned"
    )
    ```

    최적화한 후:

    ```python
    from sentence_transformers import MultiVectorEncoder

    model = MultiVectorEncoder(
        "path/to/my/colbert-legal-finetuned",
        backend="onnx",
        model_kwargs={"file_name": "onnx/model_O3.onnx"},
    )
    ```

#### ONNX 모델 양자화

ONNX 모델은 [Optimum](https://huggingface.co/docs/optimum/index)을 사용해 int8 정밀도로 양자화해 CPU에서 더 빠르게 추론할 수 있습니다. 이를 위해 지정한 디렉터리나 모델 저장소에 양자화된 모델을 저장하는 [`export_dynamic_quantized_onnx_model()`](https://www.sbert.net/docs/package_reference/util/backend.html#sentence_transformers.backend.export_dynamic_quantized_onnx_model) 함수를 사용합니다. 동적 양자화는 정적 양자화와 달리 보정 데이터세트가 필요하지 않습니다. 이 함수에 필요한 인수는 다음과 같습니다.

- `model`: ONNX 백엔드로 불러온 Sentence Transformer, Sparse Encoder, Cross Encoder, Multi-Vector Encoder 모델입니다.
- `quantization_config`: `AutoQuantizationConfig`의 양자화 설정을 나타내는 `"arm64"`, `"avx2"`, `"avx512"`, `"avx512_vnni"` 또는 `QuantizationConfig` 인스턴스.
- `model_name_or_path`: 양자화된 모델 파일을 저장할 경로. Hugging Face Hub에 푸시하려면 저장소 이름.
- `push_to_hub`: (선택 사항) 양자화된 모델을 Hugging Face Hub에 푸시할지 나타내는 불리언.
- `create_pr`: (선택 사항) Hugging Face Hub에 푸시할 때 풀 리퀘스트를 만들지 나타내는 불리언. 저장소에 대한 쓰기 권한이 없을 때 유용합니다.
- `file_suffix`: (선택 사항) 저장할 때 모델 이름에 덧붙일 문자열. 지정하지 않으면 `"qint8_quantized"`를 사용합니다.

다음은 [avx512_vnni](https://huggingface.co/docs/optimum-onnx/en/onnxruntime/usage_guides/quantization)로 모델을 `int8`로 양자화하는 예제입니다.

=== "Hugging Face Hub Model"

    한 번만 양자화합니다.

    ```python
    from sentence_transformers import MultiVectorEncoder, export_dynamic_quantized_onnx_model

    model = MultiVectorEncoder("mixedbread-ai/mxbai-edge-colbert-v0-32m", backend="onnx")
    export_dynamic_quantized_onnx_model(
        model=model,
        quantization_config="avx512_vnni",
        model_name_or_path="mixedbread-ai/mxbai-edge-colbert-v0-32m",
        push_to_hub=True,
        create_pr=True,
    )
    ```

    풀 리퀘스트가 병합되기 전:

    ```python
    from sentence_transformers import MultiVectorEncoder

    pull_request_nr = 2 # NOTE: Update this to the number of your pull request
    model = MultiVectorEncoder(
        "mixedbread-ai/mxbai-edge-colbert-v0-32m",
        backend="onnx",
        model_kwargs={"file_name": "onnx/model_qint8_avx512_vnni.onnx"},
        revision=f"refs/pr/{pull_request_nr}",
    )
    ```

    풀 리퀘스트가 병합된 후:

    ```python
    from sentence_transformers import MultiVectorEncoder

    model = MultiVectorEncoder(
        "mixedbread-ai/mxbai-edge-colbert-v0-32m",
        backend="onnx",
        model_kwargs={"file_name": "onnx/model_qint8_avx512_vnni.onnx"},
    )
    ```

=== "Local Model"

    한 번만 양자화합니다.

    ```python
    from sentence_transformers import MultiVectorEncoder, export_dynamic_quantized_onnx_model

    model = MultiVectorEncoder("path/to/my/colbert-legal-finetuned", backend="onnx")
    export_dynamic_quantized_onnx_model(
        model=model, quantization_config="avx512_vnni", model_name_or_path="path/to/my/colbert-legal-finetuned"
    )
    ```

    양자화한 후:

    ```python
    from sentence_transformers import MultiVectorEncoder

    model = MultiVectorEncoder(
        "path/to/my/colbert-legal-finetuned",
        backend="onnx",
        model_kwargs={"file_name": "onnx/model_qint8_avx512_vnni.onnx"},
    )
    ```

## OpenVINO

OpenVINO는 모델을 OpenVINO 형식으로 내보내 CPU 추론을 가속합니다. OpenVINO 백엔드를 사용하려면 `openvino` 추가 옵션으로 Sentence Transformers를 설치해야 합니다.

```bash
pip install sentence-transformers[openvino]
```

모델을 OpenVINO 형식으로 변환하려면 다음 코드를 사용합니다.

```python
from sentence_transformers import MultiVectorEncoder

model = MultiVectorEncoder("answerdotai/answerai-colbert-small-v1", backend="openvino")

queries = ["What is the capital of France?"]
documents = [
    "Paris is the capital of France.",
    "Berlin is the capital of Germany.",
]

query_embeddings = model.encode_query(queries)
document_embeddings = model.encode_document(documents)

scores = model.similarity(query_embeddings, document_embeddings)
print(scores)
# tensor([[31.4515, 30.8991]])
```

모델 경로나 저장소에 OpenVINO 형식의 모델이 이미 있으면 Sentence Transformers가 자동으로 그것을 사용합니다. 그렇지 않으면 모델을 OpenVINO 형식으로 변환합니다.

!!! note

    Optimum Intel의 OpenVINO 내보내기 도구는 아직 모든 아키텍처를 지원하지 않습니다. 특히 ModernBERT 기반 모델(예: `lightonai/GTE-ModernColBERT-v1`과 `mixedbread-ai/mxbai-edge-colbert-v0-32m`)은 현재 OpenVINO로 내보낼 수 없으므로, 이 절에서는 BERT 기반 체크포인트를 사용합니다. ONNX 백엔드는 이 아키텍처들을 지원합니다.

!!! note

    OpenVINO 내보내기는 문맥화된 토큰 임베딩을 출력하는 Transformer 구성 요소만 변환합니다. 나머지 파이프라인 모듈(다중 벡터 차원으로의 투영, 점수 계산 마스크, 토큰 수준 정규화)은 그 위에서 PyTorch로 실행되며, 쿼리/문서 길이 상한과 쿼리 확장은 토큰화 중에 적용됩니다. 따라서 모든 백엔드가 동일한 임베딩을 생성하지만, OpenVINO 모델을 Sentence Transformers 밖에서 사용하려면 이 단계들을 직접 적용해야 합니다.

`model_kwargs`로 전달한 모든 키워드 인수는 [`OVBaseModel.from_pretrained()`](https://huggingface.co/docs/optimum/intel/openvino/reference#optimum.intel.openvino.modeling_base.OVBaseModel.from_pretrained)에 전달됩니다. 주목할 만한 인수는 다음과 같습니다.

- `file_name`: 불러올 OpenVINO 파일의 이름입니다. 지정하지 않으면 기본값은 `"openvino_model.xml"`이며, 이 파일이 없으면 `"openvino/openvino_model.xml"`입니다. 최적화하거나 양자화한 모델을 지정할 때 유용합니다.
- `export`: 모델을 내보낼지 지정하는 불리언 플래그. 제공하지 않으면, 모델 저장소나 디렉터리에 OpenVINO 모델이 아직 없을 때 `export`가 `True`로 설정됩니다.

!!! tip

    코드를 실행할 때마다 다시 내보내지 않도록 내보낸 모델을 저장할 것을 강력히 권장합니다. 로컬 모델이라면 [`model.save_pretrained()`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.save_pretrained)를 호출합니다.

    ```python
    model = MultiVectorEncoder("path/to/my/model", backend="openvino")
    model.save_pretrained("path/to/my/model")
    ```

    Hugging Face Hub의 모델이라면 [`model.push_to_hub()`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.push_to_hub)를 사용합니다.

    ```python
    model = MultiVectorEncoder("answerdotai/answerai-colbert-small-v1", backend="openvino")
    model.push_to_hub("answerdotai/answerai-colbert-small-v1", create_pr=True)
    ```

#### OpenVINO 모델 양자화

OpenVINO 모델은 [Optimum Intel](https://huggingface.co/docs/optimum/main/en/intel/index)로 int8 정밀도로 양자화해 추론 속도를 높일 수 있습니다. 이를 위해 지정한 디렉터리나 모델 저장소에 양자화된 모델을 저장하는 [`export_static_quantized_openvino_model()`](https://www.sbert.net/docs/package_reference/util/backend.html#sentence_transformers.backend.export_static_quantized_openvino_model) 함수를 사용합니다. 학습 후 정적 양자화에 필요한 인수는 다음과 같습니다.

- `model`: OpenVINO 백엔드로 불러온 Sentence Transformer, Sparse Encoder, Cross Encoder, Multi-Vector Encoder 모델입니다.
- `quantization_config`: (선택 사항) 양자화 설정. 기본 8비트 양자화를 뜻하는 `None`, 양자화 설정을 나타내는 딕셔너리, `OVQuantizationConfig` 인스턴스 중 하나를 받습니다.
- `model_name_or_path`: 양자화된 모델 파일을 저장할 경로. Hugging Face Hub에 푸시하려면 저장소 이름.
- `dataset_name`: (선택 사항) 보정을 위해 불러올 데이터세트의 이름. 지정하지 않으면 기본값은 `glue` 데이터세트의 `sst2` 하위 집합입니다.
- `dataset_config_name`: (선택 사항) 불러올 데이터세트의 특정 설정.
- `dataset_split`: (선택 사항) 불러올 데이터세트의 분할(예: 'train', 'test').
- `column_name`: (선택 사항) 보정에 사용할 데이터세트의 열 이름.
- `push_to_hub`: (선택 사항) 양자화된 모델을 Hugging Face Hub에 푸시할지 나타내는 불리언.
- `create_pr`: (선택 사항) Hugging Face Hub에 푸시할 때 풀 리퀘스트를 만들지 나타내는 불리언. 저장소에 대한 쓰기 권한이 없을 때 유용합니다.
- `file_suffix`: (선택 사항) 저장할 때 모델 이름에 덧붙일 문자열. 지정하지 않으면 `"qint8_quantized"`를 사용합니다.

다음은 [정적 양자화](https://huggingface.co/docs/optimum/main/en/intel/openvino/optimization#static-quantization)로 모델을 `int8`로 양자화하는 예제입니다.

=== "Hugging Face Hub Model"

    한 번만 양자화합니다.

    ```python
    from sentence_transformers import MultiVectorEncoder, export_static_quantized_openvino_model

    model = MultiVectorEncoder("answerdotai/answerai-colbert-small-v1", backend="openvino")
    export_static_quantized_openvino_model(
        model=model,
        quantization_config=None,
        model_name_or_path="answerdotai/answerai-colbert-small-v1",
        push_to_hub=True,
        create_pr=True,
    )
    ```

    풀 리퀘스트가 병합되기 전:

    ```python
    from sentence_transformers import MultiVectorEncoder

    pull_request_nr = 2 # NOTE: Update this to the number of your pull request
    model = MultiVectorEncoder(
        "answerdotai/answerai-colbert-small-v1",
        backend="openvino",
        model_kwargs={"file_name": "openvino/openvino_model_qint8_quantized.xml"},
        revision=f"refs/pr/{pull_request_nr}"
    )
    ```

    풀 리퀘스트가 병합된 후:

    ```python
    from sentence_transformers import MultiVectorEncoder

    model = MultiVectorEncoder(
        "answerdotai/answerai-colbert-small-v1",
        backend="openvino",
        model_kwargs={"file_name": "openvino/openvino_model_qint8_quantized.xml"},
    )
    ```

=== "Local Model"

    한 번만 양자화합니다.

    ```python
    from sentence_transformers import MultiVectorEncoder, export_static_quantized_openvino_model
    from optimum.intel import OVQuantizationConfig

    model = MultiVectorEncoder("path/to/my/colbert-legal-finetuned", backend="openvino")
    quantization_config = OVQuantizationConfig()
    export_static_quantized_openvino_model(
        model=model, quantization_config=quantization_config, model_name_or_path="path/to/my/colbert-legal-finetuned"
    )
    ```

    양자화한 후:

    ```python
    from sentence_transformers import MultiVectorEncoder

    model = MultiVectorEncoder(
        "path/to/my/colbert-legal-finetuned",
        backend="openvino",
        model_kwargs={"file_name": "openvino/openvino_model_qint8_quantized.xml"},
    )
    ```

## 벤치마크

다음 이미지는 GPU와 CPU에서 여러 백엔드의 벤치마크 결과를 보여 줍니다. 각 백엔드는 모델과 데이터세트마다 가장 좋은 배치 크기로 실행하며, 막대는 그 조합 전체에서 PyTorch fp32 대비 속도 향상의 중앙값을 나타냅니다.

??? note "벤치마크 세부 정보 펼치기"


    속도 향상 비율:

    - **하드웨어:** RTX 3090 GPU, i7-13700K CPU. 운영 체제를 섞으면 비율이 왜곡되므로 모든 측정은 같은 Linux 환경(WSL2)에서 실행했습니다.
    - **데이터세트:** GPU 테스트에는 샘플 2000개, CPU 테스트에는 샘플 1000개를 문서로 인코딩했습니다.
        - [sentence-transformers/stsb](https://huggingface.co/datasets/sentence-transformers/stsb): 평균 38.9자(SD=13.9)
        - [sentence-transformers/natural-questions](https://huggingface.co/datasets/sentence-transformers/natural-questions): 답변만 사용, 평균 619.6자(SD=345.3)
        - [stanfordnlp/imdb](https://huggingface.co/datasets/stanfordnlp/imdb): 텍스트를 4번 반복, 평균 9589.3자(SD=633.4)
    - **모델:**
        - [answerdotai/answerai-colbert-small-v1](https://huggingface.co/answerdotai/answerai-colbert-small-v1): 매개변수 33M, BERT 기반.
        - [lightonai/GTE-ModernColBERT-v1](https://huggingface.co/lightonai/GTE-ModernColBERT-v1): 매개변수 150M, ModernBERT 기반.
    - **배치 크기:** 각 백엔드는 처리량이 떨어지거나 메모리를 초과할 때까지 배치 크기를 늘려 가며(GPU는 16부터, CPU는 4부터) 측정하고, 비율은 최고점끼리 비교합니다. 측정한 가장 큰 배치 크기에서도 여전히 상승 중인 열(주로 Flash Attention)은 보수적으로 표시했습니다. 설정별 처리량은 반복 시간의 중앙값으로 계산합니다.

    품질 비율: 같은 모델과 하드웨어를 사용했습니다. 검색 품질을 기본 백엔드와 정밀도인 fp32 PyTorch의 품질과 비교합니다.

    - **평가:** [NanoBEIR](https://huggingface.co/collections/zeta-alpha-ai/nanobeir-66e1a0af21dfd93e620cd9f6) 데이터세트 모음의 MSMARCO와 NQ 하위 집합에서 MaxSim을 기준으로 한 NDCG@10이며, MultiVectorNanoBEIREvaluator로 계산합니다.

    <!-- -->

    - **백엔드:**
        - `torch-fp32`: float32 정밀도의 PyTorch(기본값).
        - `torch-fp16`: float16 정밀도의 PyTorch. `model_kwargs={"torch_dtype": "float16"}` 사용.
        - `torch-bf16`: bfloat16 정밀도의 PyTorch. `model_kwargs={"torch_dtype": "bfloat16"}` 사용.
        - `torch-fp16-fa2`: float16 정밀도와 입력 언패딩을 적용한 FlashAttention-2를 사용하는 PyTorch. `model_kwargs={"torch_dtype": "float16", "attn_implementation": "flash_attention_2"}`로 사용합니다.
        - `torch-bf16-fa2`: 위와 같으며 bfloat16 정밀도 사용.
        - `onnx`: float32 정밀도의 ONNX. `backend="onnx"` 사용.
        - `onnx-O1`부터 `onnx-O4`: 최적화 수준 O1부터 O4까지의 ONNX. `export_optimized_onnx_model`과 `backend="onnx"`로 사용합니다. O4는 float16 정밀도를 사용하며 GPU 전용입니다.
        - `onnx-qint8`: "avx512_vnni"로 int8 양자화한 ONNX. `export_dynamic_quantized_onnx_model(..., quantization_config="avx512_vnni", ...)`과 `backend="onnx"`로 사용합니다.
        - `openvino`: OpenVINO. `backend="openvino"` 사용.
        - `openvino-qint8`: int8로 양자화한 OpenVINO. `export_static_quantized_openvino_model(..., quantization_config=OVQuantizationConfig(), ...)`와 `backend="openvino"` 사용.

    주목할 만한 관찰 결과는 다음과 같습니다.

    - 기본 SDPA 어텐션에서 bf16은 검색 품질이 약간 떨어지지만(평균 99.0%: 98.8%와 99.3%, 모델에 따라 다름), fp16은 fp32와 구별되지 않습니다. FlashAttention-2를 사용한 bf16도 fp32와 같은 수준(100.0%)이며, 이는 fp32 소프트맥스 누적 덕분일 가능성이 큽니다. 다중 벡터 점수 계산은 MaxSim 토큰 최댓값을 float32로 합산한다는 점에 유의하세요. 이전에 bf16으로 누적했을 때는 이 품질 저하가 다섯 배 더 컸습니다.
    - FlashAttention-2를 사용한 fp16은 두 장점을 모두 갖춥니다. 품질 손실 없이 측정된 최고 속도 향상(2.44배)을 보이므로, 모델이 FlashAttention-2를 지원할 때 권장하는 GPU 설정입니다.
    - FA2 품질 막대는 GTE-ModernColBERT만 다룹니다. 비참여 쿼리 확장(attend=False, 예: answerai-colbert, Stanford-NLP 체크포인트)을 쓰는 모델은 확장 토큰이 어텐션 업데이트를 전혀 받지 못하므로 FlashAttention-2로 쿼리를 아예 인코딩할 수 없습니다. 문서 측 인코딩 속도는 영향을 받지 않으며, 속도 향상 막대는 이것을 측정한 것입니다.
    - 긴 텍스트에서는 CPU에서 ONNX가 PyTorch에 뒤집니다. medium과 long 데이터세트에서는 배치 크기가 커질수록 ONNX 처리량이 떨어져 결국 PyTorch보다 낮아집니다(중앙값 0.80배). OpenVINO에는 이런 하락이 나타나지 않으며, 처리량이 모든 경우에 증가하거나 일정하게 유지됩니다. 여기서는 CPU의 반정밀도를 벤치마크하지 않았지만, 다른 모델 유형과 마찬가지로 fp32보다 몇 배나 느리므로 CPU에서는 torch-fp16과 torch-bf16을 피하세요.
    - OpenVINO 내보내기 도구가 ModernBERT 아키텍처를 지원하지 않으므로 OpenVINO 막대는 BERT 기반 모델만 다룹니다. 이는 보수적인 수치입니다. 같은 설정으로 한정하면 `onnx-qint8`은 1.35배에서 1.08배로 떨어지지만 OpenVINO의 두 중앙값은 변하지 않으므로, OpenVINO의 우위는 혼합된 막대가 보여 주는 것보다 큽니다.


![Benchmark for GPUs](../../../../../sentence-transformers/docs/img/mve_backends_benchmark_gpu.png.webp)

![Benchmark for CPUs](../../../../../sentence-transformers/docs/img/mve_backends_benchmark_cpu.png.webp)

#### 권장 사항

다음 순서도는 벤치마크를 바탕으로 모델에 어떤 백엔드를 사용할지 결정하는 데 도움이 됩니다.

```mermaid
%%{init: {
   "theme": "neutral",
   "flowchart": {
      "curve": "bumpY"
   }
}}%%
graph TD
A(What is your hardware?) -->|GPU| B("Does your model support<br>Flash Attention for queries?")
A -->|CPU| C("Is a 0.4% accuracy loss<br>acceptable?")
B -->|yes| D["float16 + Flash Attention"]
B -->|no| F[float16]
C -->|yes| G[openvino-qint8]
C -->|no| H("Do you have an Intel CPU?")
H -->|yes| I[openvino]
H -->|no| J[float32]
click D "#pytorch"
click F "#pytorch"
click G "#quantizing-openvino-models"
click I "#openvino"
click J "#pytorch"
```

!!! note

    결과는 상황에 따라 다를 수 있으므로, 사용 사례에 가장 적합한 백엔드를 찾으려면 항상 실제 모델과 데이터로 여러 백엔드를 테스트해야 합니다. 예를 들어 비참여 쿼리 확장을 쓰는 모델(Stanford-NLP ColBERT 체크포인트 등)은 FlashAttention-2를 거부하며, bf16의 품질 손실은 모델에 따라 다릅니다.

#### 사용자 인터페이스

이 Hugging Face Space는 모델을 ONNX나 OpenVINO용으로 내보내고 최적화하고 양자화하는 사용자 인터페이스를 제공합니다.

- [sentence-transformers/backend-export](https://huggingface.co/spaces/sentence-transformers/backend-export)

이 Space는 아직 Multi-Vector Encoder 모델을 지원하지 않습니다.
