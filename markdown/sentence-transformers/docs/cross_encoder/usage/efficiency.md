<!-- 원문: https://www.sbert.net/docs/cross_encoder/usage/efficiency.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 추론 속도 높이기

Sentence Transformers는 Cross Encoder 모델로 추론하는 백엔드 3개를 지원하며, 각각 추론 속도를 높이는 자체 최적화 기능이 있습니다.

- [**PyTorch**](#pytorch): Cross Encoder의 기본 백엔드.
- [**ONNX**](#onnx): 유연하고 효율적인 모델 가속기.
- [**OpenVINO**](#openvino): 주로 Intel 하드웨어를 위한 모델 최적화.
- [**벤치마크**](#benchmarks): 여러 백엔드의 벤치마크.
- [**사용자 인터페이스**](#user-interface): 모델을 내보내고 최적화하고 양자화하는 GUI.

## PyTorch

PyTorch 백엔드는 Cross Encoder의 기본 백엔드입니다. 장치를 지정하지 않으면 "cuda", "mps", "npu", "xpu", "hpu", "neuron", "cpu" 중 사용 가능한 첫 번째 옵션을 사용합니다. 기본 사용법은 다음과 같습니다.

```python
from sentence_transformers import CrossEncoder

model = CrossEncoder("cross-encoder/ms-marco-MiniLM-L6-v2")

query = "Which planet is known as the Red Planet?"
passages = [
   "Venus is often called Earth's twin because of its similar size and proximity.",
   "Mars, known for its reddish appearance, is often referred to as the Red Planet.",
   "Jupiter, the largest planet in our solar system, has a prominent red spot.",
   "Saturn, famous for its rings, is sometimes mistaken for the Red Planet."
]

scores = model.predict([(query, passage) for passage in passages])
print(scores)
```

GPU를 사용한다면 다음 옵션으로 추론 속도를 높일 수 있습니다.

=== "float16 (fp16)"

    Float32(fp32, 완전 정밀도)는 `torch`의 기본 부동소수점 형식이고, float16(fp16, 반정밀도)은 모델 정확도를 거의 잃지 않으면서 GPU 추론 속도를 높일 수 있는 축소 정밀도 부동소수점 형식입니다. 사용하려면 초기화할 때 `torch_dtype`을 지정하거나, 초기화한 모델에서 [`model.half()`](https://pytorch.org/docs/stable/generated/torch.Tensor.half.html)를 호출하세요.

    ```python
    from sentence_transformers import CrossEncoder

    model = CrossEncoder("cross-encoder/ms-marco-MiniLM-L6-v2", model_kwargs={"torch_dtype": "float16"})
    # or: model.half()

    query = "Which planet is known as the Red Planet?"
    passages = [
       "Venus is often called Earth's twin because of its similar size and proximity.",
       "Mars, known for its reddish appearance, is often referred to as the Red Planet.",
       "Jupiter, the largest planet in our solar system, has a prominent red spot.",
       "Saturn, famous for its rings, is sometimes mistaken for the Red Planet."
    ]

    scores = model.predict([(query, passage) for passage in passages])
    print(scores)
    ```

=== "bfloat16 (bf16)"

    Bfloat16(bf16)은 fp16과 비슷하지만 fp32의 원래 정확도를 더 많이 보존합니다. 사용하려면 초기화할 때 `torch_dtype`을 지정하거나, 초기화한 모델에서 [`model.bfloat16()`](https://pytorch.org/docs/stable/generated/torch.Tensor.bfloat16.html)을 호출하세요.

    ```python
    from sentence_transformers import CrossEncoder

    model = CrossEncoder("cross-encoder/ms-marco-MiniLM-L6-v2", model_kwargs={"torch_dtype": "bfloat16"})
    # or: model.bfloat16()

    query = "Which planet is known as the Red Planet?"
    passages = [
       "Venus is often called Earth's twin because of its similar size and proximity.",
       "Mars, known for its reddish appearance, is often referred to as the Red Planet.",
       "Jupiter, the largest planet in our solar system, has a prominent red spot.",
       "Saturn, famous for its rings, is sometimes mistaken for the Red Planet."
    ]

    scores = model.predict([(query, passage) for passage in passages])
    print(scores)
    ```

=== "Flash Attention"

    [Flash Attention](https://github.com/Dao-AILab/flash-attention)은 `model_kwargs`에 `attn_implementation="flash_attention_2"`를 지정해 활성화할 수 있습니다(`pip install kernels` 또는 `pip install flash-attn`으로 설치 가능).

    ```python
    from sentence_transformers import CrossEncoder

    model = CrossEncoder(
        "cross-encoder/ms-marco-MiniLM-L6-v2",
        model_kwargs={"torch_dtype": "float16", "attn_implementation": "flash_attention_2"},
    )
    ```

    그러나 현재 Cross Encoder 모델에는 권장하지 않습니다. Sentence Transformer와 Multi-Vector Encoder 모델에서 Flash Attention이 빛을 발하게 하는 자동 입력 언패딩은 feature-extraction 작업에만 적용되며, 분류 헤드는 평탄화한 입력과 호환되지 않기 때문입니다. 벤치마크한 리랭커 4개 모두에서, 언패딩 없이 커널만 교체했을 때의 속도는 긴 텍스트에서는 fp16과 같았고 짧은 텍스트에서는 20~45% 느렸습니다. `attn_implementation`을 빼고 단순한 fp16을 사용하세요.

=== "torch.compile"

    [`model.compile()`](https://www.sbert.net/docs/package_reference/base/model.html#sentence_transformers.base.model.BaseModel.compile)은 모델의 순전파를 [`torch.compile()`](https://pytorch.org/docs/stable/generated/torch.compile.html)로 감쌉니다. 도움이 되는지는 모델과 하드웨어에 크게 좌우됩니다. 이점은 모델 크기에 따라 커지며, 빠른 GPU에서 매우 작은 모델은 토큰화와 Python 오버헤드가 추론의 대부분을 차지하므로 이득이 거의 없거나 오히려 조금 느려질 수 있습니다. 반드시 자신의 모델, 하드웨어, 입력으로 측정하세요. 위의 fp16/bf16 옵션과 함께 사용할 수 있습니다.

    ```python
    from sentence_transformers import CrossEncoder

    model = CrossEncoder("cross-encoder/ms-marco-MiniLM-L6-v2", model_kwargs={"torch_dtype": "bfloat16"})
    model.compile(dynamic=True)

    query = "Which planet is known as the Red Planet?"
    passages = [
       "Venus is often called Earth's twin because of its similar size and proximity.",
       "Mars, known for its reddish appearance, is often referred to as the Red Planet.",
    ]
    pairs = [(query, passage) for passage in passages]
    scores = model.predict(pairs)
    ```

    `dynamic=True`는 컴파일된 그래프가 가변 시퀀스 길이를 처리할 수 있도록 동적 형상을 활성화해, 입력 길이가 다양할 때 재컴파일을 줄입니다. 속도를 가장 크게 높이려면 대신 `mode="reduce-overhead"`를 사용하세요. CUDA 그래프를 적용해 배치 크기 1 추론에서 지배적인 커널별 실행 오버헤드를 제거합니다.

    ```python
    model.compile(mode="reduce-overhead")
    ```

    그러나 CUDA 그래프는 입력 형상마다 그래프를 하나씩 캡처하므로 형상이 안정적이어야 합니다. 예측할 때 `processing_kwargs`로 `padding="max_length"`를 전달해, 모든 입력을 일반적인 길이에 가까운 고정 길이로 패딩하세요.

    ```python
    scores = model.predict(pairs, processing_kwargs={"text": {"padding": "max_length", "max_length": 256}})
    ```

    `max_length`는 짧은 입력은 패딩으로 늘리고 긴 입력은 잘라 내어 맞출 고정 길이를 설정합니다. 선택 사항이며 기본값은 토크나이저의 `model_max_length`입니다.

    큰 `model_max_length`(예: 8192)까지 패딩하면 호출마다 전체 길이를 처리하므로 컴파일하지 않는 것보다 느립니다. CUDA 그래프는 출력 버퍼도 재사용하므로, 호출이 끝난 뒤에도 유지할 값은 복제하세요(기본값인 `convert_to_numpy=True`는 이미 GPU에서 복사해 내므로 안전합니다). 컴파일은 지연 방식으로 이루어지므로, 벤치마크나 서빙 전에 대표적인 입력으로 모델을 워밍업하세요.

### AWS Trainium

[AWS Trainium](https://aws.amazon.com/ai/machine-learning/trainium/)은 AWS가 설계한 머신러닝 가속기 제품군으로, Amazon EC2 Trn 인스턴스에서 사용할 수 있습니다. Sentence Transformers는 Neuron 장치용 네이티브 PyTorch 백엔드인 TorchNeuron을 통해 Trainium에서 실행됩니다. PyTorch에서 Trainium 장치의 이름은 `"neuron"`입니다.

시작하려면 [AWS Neuron 설정 가이드](https://awsdocs-neuron.readthedocs-hosted.com/en/latest/setup/pytorch/index.html)에 따라 TorchNeuron을 설치하세요. 설치하고 나면 PyTorch를 임포트할 때 `"neuron"` 장치가 자동으로 등록됩니다.

```python
from sentence_transformers import CrossEncoder

model = CrossEncoder("Qwen/Qwen3-Reranker-0.6B", device="neuron")
query = "Which planet is known as the Red Planet?"
documents = ["Mars is known as the Red Planet.", "Venus is often called Earth's twin."]
ranks = model.rank(query, documents)
```

불러온 모델을 `model.to("neuron")`으로 옮기거나 `predict`에 `device="neuron"`을 전달할 수도 있습니다. 장치를 명시하지 않으면, Neuron을 사용할 수 있고 우선순위가 더 높은 가속기가 없을 때 Sentence Transformers가 Neuron을 선택합니다. 새로운 입력 형상을 처음 호출할 때는 Neuron이 연산을 컴파일하느라 시간이 더 걸릴 수 있습니다. 처리량을 측정하기 전에 반드시 대표적인 배치로 워밍업하세요.

다중 장치 추론을 하려면 다음 예제를 새 Python 프로세스에서 실행하세요. 워커 프로세스가 Neuron 코어를 확보할 수 있도록 모델을 CPU에 불러오고, 보이는 논리 장치 인덱스를 `predict`에 전달합니다.

```python
from sentence_transformers import CrossEncoder

if __name__ == "__main__":
    model = CrossEncoder("Qwen/Qwen3-Reranker-0.6B", device="cpu")
    query = "Which planet is known as the Red Planet?"
    documents = ["Mars is known as the Red Planet.", "Venus is often called Earth's twin."]
    scores = model.predict([(query, document) for document in documents], device=["neuron:0", "neuron:1"])
```

`start_multi_process_pool()`도 Neuron 장치를 자동으로 감지해 논리 장치마다 워커를 하나씩 사용합니다(`NEURON_RT_VISIBLE_CORES`가 설정되어 있으면 이를 따름). 다중 장치 추론은 독립적인 모델 복제본을 사용합니다. Neuron 코어는 프로세스별로 예약되므로, 부모 프로세스가 Neuron을 사용하기 전에 풀을 시작하세요.

## ONNX

!!! info "Hugging Face 모델 내보내기, 최적화, 양자화"

    이 Hugging Face Space는 모델을 ONNX나 OpenVINO용으로 내보내고 최적화하고 양자화하는 사용자 인터페이스를 제공합니다.

    - [sentence-transformers/backend-export](https://huggingface.co/spaces/sentence-transformers/backend-export)

ONNX는 모델을 ONNX 형식으로 변환하고 ONNX Runtime으로 실행해 추론 속도를 높이는 데 사용할 수 있습니다. ONNX 백엔드를 사용하려면 CPU 가속에는 `onnx`, GPU 가속에는 `onnx-gpu` 추가 옵션으로 Sentence Transformers를 설치해야 합니다.

```bash
pip install sentence-transformers[onnx-gpu]
# or
pip install sentence-transformers[onnx]
```

모델을 ONNX 형식으로 변환하려면 다음 코드를 사용합니다.

```python
from sentence_transformers import CrossEncoder

model = CrossEncoder("cross-encoder/ms-marco-MiniLM-L6-v2", backend="onnx")

query = "Which planet is known as the Red Planet?"
passages = [
   "Venus is often called Earth's twin because of its similar size and proximity.",
   "Mars, known for its reddish appearance, is often referred to as the Red Planet.",
   "Jupiter, the largest planet in our solar system, has a prominent red spot.",
   "Saturn, famous for its rings, is sometimes mistaken for the Red Planet."
]

scores = model.predict([(query, passage) for passage in passages])
print(scores)
```

모델 경로나 저장소에 ONNX 형식의 모델이 이미 있으면 Sentence Transformers가 자동으로 그것을 사용합니다. 그렇지 않으면 모델을 ONNX 형식으로 변환합니다.

!!! note

    Sentence Transformers 밖에서 ONNX 모델을 사용하려면, Sentence Transformers의 Cross Encoder와 같은 결과를 얻기 위해 선택한 활성화 함수(예: Sigmoid)를 적용해야 할 수 있습니다.

`model_kwargs`로 전달한 모든 키워드 인수는 `ORTModelForSequenceClassification.from_pretrained`에 전달됩니다. 주목할 만한 인수는 다음과 같습니다.

- `provider`: 모델을 불러오는 데 사용할 ONNX Runtime 프로바이더. 예: `"CPUExecutionProvider"`. 가능한 프로바이더는 <https://onnxruntime.ai/docs/execution-providers/>를 참고하세요. 지정하지 않으면 가장 강력한 프로바이더(예: `"CUDAExecutionProvider"`)를 사용합니다.
- `file_name`: 불러올 ONNX 파일의 이름. 지정하지 않으면 기본값은 `"model.onnx"`이고, 없으면 `"onnx/model.onnx"`입니다. 최적화하거나 양자화한 모델을 지정할 때 유용합니다.
- `export`: 모델을 내보낼지 지정하는 불리언 플래그. 제공하지 않으면, 모델 저장소나 디렉터리에 ONNX 모델이 아직 없을 때 `export`가 `True`로 설정됩니다.

!!! tip

    코드를 실행할 때마다 다시 내보내지 않도록 내보낸 모델을 저장하기를 강력히 권장합니다. 로컬 모델이라면 [`model.save_pretrained()`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder.save_pretrained)를 호출하면 됩니다.

    ```python
    model = CrossEncoder("path/to/my/model", backend="onnx")
    model.save_pretrained("path/to/my/model")
    ```

    Hugging Face Hub의 모델이라면 [`model.push_to_hub()`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder.push_to_hub)를 사용합니다.

    ```python
    model = CrossEncoder("Alibaba-NLP/gte-reranker-modernbert-base", backend="onnx")
    model.push_to_hub("Alibaba-NLP/gte-reranker-modernbert-base", create_pr=True)
    ```

#### ONNX 모델 최적화

!!! info "Hugging Face 모델 내보내기, 최적화, 양자화"

    이 Hugging Face Space는 모델을 ONNX나 OpenVINO용으로 내보내고 최적화하고 양자화하는 사용자 인터페이스를 제공합니다.

    - [sentence-transformers/backend-export](https://huggingface.co/spaces/sentence-transformers/backend-export)

ONNX 모델은 [Optimum](https://huggingface.co/docs/optimum/index)으로 최적화해 CPU와 GPU 모두에서 속도를 높일 수 있습니다. 이를 위해 지정한 디렉터리나 모델 저장소에 최적화된 모델을 저장하는 [`export_optimized_onnx_model()`](https://www.sbert.net/docs/package_reference/util/backend.html#sentence_transformers.backend.export_optimized_onnx_model) 함수를 사용합니다. 이 함수에 필요한 인수는 다음과 같습니다.

- `model`: ONNX 백엔드로 불러온 Sentence Transformer, Sparse Encoder, Cross Encoder 모델.
- `optimization_config`: `AutoOptimizationConfig`의 최적화 수준을 나타내는 `"O1"`, `"O2"`, `"O3"`, `"O4"` 또는 `OptimizationConfig` 인스턴스.
- `model_name_or_path`: 최적화된 모델 파일을 저장할 경로. Hugging Face Hub에 푸시하려면 저장소 이름.
- `push_to_hub`: (선택 사항) 최적화된 모델을 Hugging Face Hub에 푸시할지 나타내는 불리언.
- `create_pr`: (선택 사항) Hugging Face Hub에 푸시할 때 풀 리퀘스트를 만들지 나타내는 불리언. 저장소에 대한 쓰기 권한이 없을 때 유용합니다.
- `file_suffix`: (선택 사항) 저장할 때 모델 이름에 덧붙일 문자열. 지정하지 않으면 최적화 수준 이름 문자열을 사용하고, 최적화 설정이 단순한 최적화 수준 문자열이 아니었다면 `"optimized"`를 사용합니다.

다음은 [최적화 수준 3](https://huggingface.co/docs/optimum-onnx/en/onnxruntime/usage_guides/optimization)(기본 및 확장 일반 최적화, 트랜스포머 전용 융합, 빠른 Gelu 근사)으로 모델을 내보내는 예제입니다.

=== "Hugging Face Hub Model"

    한 번만 최적화합니다.

    ```python
    from sentence_transformers import CrossEncoder, export_optimized_onnx_model

    model = CrossEncoder("cross-encoder/ms-marco-MiniLM-L6-v2", backend="onnx")
    export_optimized_onnx_model(
        model=model,
        optimization_config="O3",
        model_name_or_path="cross-encoder/ms-marco-MiniLM-L6-v2",
        push_to_hub=True,
        create_pr=True,
    )
    ```

    풀 리퀘스트가 병합되기 전:

    ```python
    from sentence_transformers import CrossEncoder

    pull_request_nr = 2 # NOTE: Update this to the number of your pull request
    model = CrossEncoder(
        "cross-encoder/ms-marco-MiniLM-L6-v2",
        backend="onnx",
        model_kwargs={"file_name": "onnx/model_O3.onnx"},
        revision=f"refs/pr/{pull_request_nr}"
    )
    ```

    풀 리퀘스트가 병합된 후:

    ```python
    from sentence_transformers import CrossEncoder

    model = CrossEncoder(
        "cross-encoder/ms-marco-MiniLM-L6-v2",
        backend="onnx",
        model_kwargs={"file_name": "onnx/model_O3.onnx"},
    )
    ```

=== "Local Model"

    한 번만 최적화합니다.

    ```python
    from sentence_transformers import CrossEncoder, export_optimized_onnx_model

    model = CrossEncoder("path/to/my/mpnet-legal-finetuned", backend="onnx")
    export_optimized_onnx_model(
        model=model, optimization_config="O3", model_name_or_path="path/to/my/mpnet-legal-finetuned"
    )
    ```

    최적화한 후:

    ```python
    from sentence_transformers import CrossEncoder

    model = CrossEncoder(
        "path/to/my/mpnet-legal-finetuned",
        backend="onnx",
        model_kwargs={"file_name": "onnx/model_O3.onnx"},
    )
    ```

#### ONNX 모델 양자화

!!! info "Hugging Face 모델 내보내기, 최적화, 양자화"

    이 Hugging Face Space는 모델을 ONNX나 OpenVINO용으로 내보내고 최적화하고 양자화하는 사용자 인터페이스를 제공합니다.

    - [sentence-transformers/backend-export](https://huggingface.co/spaces/sentence-transformers/backend-export)

ONNX 모델은 [Optimum](https://huggingface.co/docs/optimum/index)을 사용해 int8 정밀도로 양자화해 CPU에서 더 빠르게 추론할 수 있습니다. 이를 위해 지정한 디렉터리나 모델 저장소에 양자화된 모델을 저장하는 [`export_dynamic_quantized_onnx_model()`](https://www.sbert.net/docs/package_reference/util/backend.html#sentence_transformers.backend.export_dynamic_quantized_onnx_model) 함수를 사용합니다. 동적 양자화는 정적 양자화와 달리 보정 데이터세트가 필요하지 않습니다. 이 함수에 필요한 인수는 다음과 같습니다.

- `model`: ONNX 백엔드로 불러온 Sentence Transformer, Sparse Encoder, Cross Encoder 모델.
- `quantization_config`: `AutoQuantizationConfig`의 양자화 설정을 나타내는 `"arm64"`, `"avx2"`, `"avx512"`, `"avx512_vnni"` 또는 `QuantizationConfig` 인스턴스.
- `model_name_or_path`: 양자화된 모델 파일을 저장할 경로. Hugging Face Hub에 푸시하려면 저장소 이름.
- `push_to_hub`: (선택 사항) 양자화된 모델을 Hugging Face Hub에 푸시할지 나타내는 불리언.
- `create_pr`: (선택 사항) Hugging Face Hub에 푸시할 때 풀 리퀘스트를 만들지 나타내는 불리언. 저장소에 대한 쓰기 권한이 없을 때 유용합니다.
- `file_suffix`: (선택 사항) 저장할 때 모델 이름에 덧붙일 문자열. 지정하지 않으면 `"qint8_quantized"`를 사용합니다.

제 CPU에서는 기본 양자화 설정(`"arm64"`, `"avx2"`, `"avx512"`, `"avx512_vnni"`) 각각의 속도 향상이 대체로 비슷했습니다.

다음은 [avx512_vnni](https://huggingface.co/docs/optimum-onnx/en/onnxruntime/usage_guides/quantization)로 모델을 `int8`로 양자화하는 예제입니다.

=== "Hugging Face Hub Model"

    한 번만 양자화합니다.

    ```python
    from sentence_transformers import CrossEncoder, export_dynamic_quantized_onnx_model

    model = CrossEncoder("cross-encoder/ms-marco-MiniLM-L6-v2", backend="onnx")
    export_dynamic_quantized_onnx_model(
        model=model,
        quantization_config="avx512_vnni",
        model_name_or_path="sentence-transformers/cross-encoder/ms-marco-MiniLM-L6-v2",
        push_to_hub=True,
        create_pr=True,
    )
    ```

    풀 리퀘스트가 병합되기 전:

    ```python
    from sentence_transformers import CrossEncoder

    pull_request_nr = 2 # NOTE: Update this to the number of your pull request
    model = CrossEncoder(
        "cross-encoder/ms-marco-MiniLM-L6-v2",
        backend="onnx",
        model_kwargs={"file_name": "onnx/model_qint8_avx512_vnni.onnx"},
        revision=f"refs/pr/{pull_request_nr}",
    )
    ```

    풀 리퀘스트가 병합된 후:

    ```python
    from sentence_transformers import CrossEncoder

    model = CrossEncoder(
        "cross-encoder/ms-marco-MiniLM-L6-v2",
        backend="onnx",
        model_kwargs={"file_name": "onnx/model_qint8_avx512_vnni.onnx"},
    )
    ```

=== "Local Model"

    한 번만 양자화합니다.

    ```python
    from sentence_transformers import CrossEncoder, export_dynamic_quantized_onnx_model

    model = CrossEncoder("path/to/my/mpnet-legal-finetuned", backend="onnx")
    export_dynamic_quantized_onnx_model(
        model=model, quantization_config="avx512_vnni", model_name_or_path="path/to/my/mpnet-legal-finetuned"
    )
    ```

    양자화한 후:

    ```python
    from sentence_transformers import CrossEncoder

    model = CrossEncoder(
        "path/to/my/mpnet-legal-finetuned",
        backend="onnx",
        model_kwargs={"file_name": "onnx/model_qint8_avx512_vnni.onnx"},
    )
    ```

## OpenVINO

!!! info "Hugging Face 모델 내보내기, 최적화, 양자화"

    이 Hugging Face Space는 모델을 ONNX나 OpenVINO용으로 내보내고 최적화하고 양자화하는 사용자 인터페이스를 제공합니다.

    - [sentence-transformers/backend-export](https://huggingface.co/spaces/sentence-transformers/backend-export)

OpenVINO는 모델을 OpenVINO 형식으로 내보내 CPU 추론을 가속합니다. OpenVINO 백엔드를 사용하려면 `openvino` 추가 옵션으로 Sentence Transformers를 설치해야 합니다.

```bash
pip install sentence-transformers[openvino]
```

모델을 OpenVINO 형식으로 변환하려면 다음 코드를 사용합니다.

```python
from sentence_transformers import CrossEncoder

model = CrossEncoder("cross-encoder/ms-marco-MiniLM-L6-v2", backend="openvino")

query = "Which planet is known as the Red Planet?"
passages = [
   "Venus is often called Earth's twin because of its similar size and proximity.",
   "Mars, known for its reddish appearance, is often referred to as the Red Planet.",
   "Jupiter, the largest planet in our solar system, has a prominent red spot.",
   "Saturn, famous for its rings, is sometimes mistaken for the Red Planet."
]

scores = model.predict([(query, passage) for passage in passages])
print(scores)
```

모델 경로나 저장소에 OpenVINO 형식의 모델이 이미 있으면 Sentence Transformers가 자동으로 그것을 사용합니다. 그렇지 않으면 모델을 OpenVINO 형식으로 변환합니다.

!!! note

    Sentence Transformers 밖에서 OpenVINO 모델을 사용하려면, Sentence Transformers의 Cross Encoder와 같은 결과를 얻기 위해 선택한 활성화 함수(예: Sigmoid)를 적용해야 할 수 있습니다.

`model_kwargs`로 전달한 모든 키워드 인수는 [`OVBaseModel.from_pretrained()`](https://huggingface.co/docs/optimum/intel/openvino/reference#optimum.intel.openvino.modeling_base.OVBaseModel.from_pretrained)에 전달됩니다. 주목할 만한 인수는 다음과 같습니다.

- `file_name`: 불러올 ONNX 파일의 이름. 지정하지 않으면 기본값은 `"openvino_model.xml"`이고, 없으면 `"openvino/openvino_model.xml"`입니다. 최적화하거나 양자화한 모델을 지정할 때 유용합니다.
- `export`: 모델을 내보낼지 지정하는 불리언 플래그. 제공하지 않으면, 모델 저장소나 디렉터리에 OpenVINO 모델이 아직 없을 때 `export`가 `True`로 설정됩니다.

!!! tip

    코드를 실행할 때마다 다시 내보내지 않도록 내보낸 모델을 저장하기를 강력히 권장합니다. 로컬 모델이라면 [`model.save_pretrained()`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder.save_pretrained)를 호출하면 됩니다.

    ```python
    model = CrossEncoder("path/to/my/model", backend="openvino")
    model.save_pretrained("path/to/my/model")
    ```

    Hugging Face Hub의 모델이라면 [`model.push_to_hub()`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder.push_to_hub)를 사용합니다.

    ```python
    model = CrossEncoder("Alibaba-NLP/gte-reranker-modernbert-base", backend="openvino")
    model.push_to_hub("Alibaba-NLP/gte-reranker-modernbert-base", create_pr=True)
    ```

#### OpenVINO 모델 양자화

!!! info "Hugging Face 모델 내보내기, 최적화, 양자화"

    이 Hugging Face Space는 모델을 ONNX나 OpenVINO용으로 내보내고 최적화하고 양자화하는 사용자 인터페이스를 제공합니다.

    - [sentence-transformers/backend-export](https://huggingface.co/spaces/sentence-transformers/backend-export)

OpenVINO 모델은 [Optimum Intel](https://huggingface.co/docs/optimum/main/en/intel/index)로 int8 정밀도로 양자화해 추론 속도를 높일 수 있습니다. 이를 위해 지정한 디렉터리나 모델 저장소에 양자화된 모델을 저장하는 [`export_static_quantized_openvino_model()`](https://www.sbert.net/docs/package_reference/util/backend.html#sentence_transformers.backend.export_static_quantized_openvino_model) 함수를 사용합니다. 학습 후 정적 양자화에 필요한 인수는 다음과 같습니다.

- `model`: OpenVINO 백엔드로 불러온 Sentence Transformer, Sparse Encoder, Cross Encoder 모델.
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
    from sentence_transformers import CrossEncoder, export_static_quantized_openvino_model

    model = CrossEncoder("cross-encoder/ms-marco-MiniLM-L6-v2", backend="openvino")
    export_static_quantized_openvino_model(
        model=model,
        quantization_config=None,
        model_name_or_path="cross-encoder/ms-marco-MiniLM-L6-v2",
        push_to_hub=True,
        create_pr=True,
    )
    ```

    풀 리퀘스트가 병합되기 전:

    ```python
    from sentence_transformers import CrossEncoder

    pull_request_nr = 2 # NOTE: Update this to the number of your pull request
    model = CrossEncoder(
        "cross-encoder/ms-marco-MiniLM-L6-v2",
        backend="openvino",
        model_kwargs={"file_name": "openvino/openvino_model_qint8_quantized.xml"},
        revision=f"refs/pr/{pull_request_nr}"
    )
    ```

    풀 리퀘스트가 병합된 후:

    ```python
    from sentence_transformers import CrossEncoder

    model = CrossEncoder(
        "cross-encoder/ms-marco-MiniLM-L6-v2",
        backend="openvino",
        model_kwargs={"file_name": "openvino/openvino_model_qint8_quantized.xml"},
    )
    ```

=== "Local Model"

    한 번만 양자화합니다.

    ```python
    from sentence_transformers import CrossEncoder, export_static_quantized_openvino_model
    from optimum.intel import OVQuantizationConfig

    model = CrossEncoder("path/to/my/mpnet-legal-finetuned", backend="openvino")
    quantization_config = OVQuantizationConfig()
    export_static_quantized_openvino_model(
        model=model, quantization_config=quantization_config, model_name_or_path="path/to/my/mpnet-legal-finetuned"
    )
    ```

    양자화한 후:

    ```python
    from sentence_transformers import CrossEncoder

    model = CrossEncoder(
        "path/to/my/mpnet-legal-finetuned",
        backend="openvino",
        model_kwargs={"file_name": "openvino/openvino_model_qint8_quantized.xml"},
    )
    ```

## 벤치마크

다음 이미지는 GPU와 CPU에서 여러 백엔드의 벤치마크 결과를 보여 줍니다. 각 백엔드는 모델과 데이터세트마다 가장 좋은 배치 크기로 실행하며, 막대는 그 조합 전체에서 PyTorch fp32 대비 속도 향상의 중앙값을 나타냅니다.

??? note "벤치마크 세부 정보 펼치기"


    속도 향상 비율:

    - **배치 크기:** 각 백엔드는 처리량이 감소하거나 메모리를 초과할 때까지 배치 크기를 늘려 가며 측정하고, 비율은 최고점끼리 비교합니다. 측정한 가장 큰 배치 크기에서도 계속 상승하던 열(주로 Flash Attention)은 보수적으로 표시했습니다.
    - **하드웨어:** RTX 3090 GPU, i7-13700K CPU. GPU 결과는 Flash Attention 백엔드를 추가하기 위해 2026년 7월에 torch 2.12를 사용하는 WSL2(Linux)에서 다시 측정했습니다. CPU 결과는 원래 벤치마크의 결과입니다. 비율은 한 그림 안에서만 비교할 수 있습니다. Linux에서 다시 측정하면서 작은 모델의 fp32 기준 자체가 빨라져, 원래 그림보다 속도 향상 비율이 작아졌습니다.
    - **데이터세트:** GPU 테스트는 샘플 2000개, CPU 테스트는 샘플 1000개.
        - [sentence-transformers/stsb](https://huggingface.co/datasets/sentence-transformers/stsb): `sentence1`과 `sentence2` 열을 쌍으로 사용. 각각 평균 38.94 ± 13.97자와 38.96 ± 14.05자.
        - [sentence-transformers/natural-questions](https://huggingface.co/datasets/sentence-transformers/natural-questions): `query`와 `answer` 열을 쌍으로 사용. 각각 평균 46.99 ± 10.98자와 619.63 ± 345.30자.
        - [stanfordnlp/imdb](https://huggingface.co/datasets/stanfordnlp/imdb): `text` 열에서 두 가지 변형을 사용. 처음 100자(100.00 ± 0.00자)와 각 샘플을 4번 반복한 것(16804.25 ± 10178.26자).
    - **모델:**
        - [cross-encoder/ms-marco-MiniLM-L6-v2](https://huggingface.co/cross-encoder/ms-marco-MiniLM-L6-v2): 매개변수 22.7M개. 배치 크기 16, 32, 64, 128, 256.
        - [BAAI/bge-reranker-base](https://huggingface.co/BAAI/bge-reranker-base): 매개변수 278M개. 배치 크기 16, 32, 64, 128.
        - [mixedbread-ai/mxbai-rerank-large-v1](https://huggingface.co/mixedbread-ai/mxbai-rerank-large-v1): 매개변수 435M개. 배치 크기 8, 16, 32, 64. GPU 테스트는 128과 256도 사용.
        - [BAAI/bge-reranker-v2-m3](https://huggingface.co/BAAI/bge-reranker-v2-m3): 매개변수 568M개. 배치 크기 2, 4. GPU 테스트는 8, 16, 32도 사용.

    품질 비율: 같은 모델과 하드웨어를 사용했습니다. 검색 품질을 기본 백엔드와 정밀도인 fp32 PyTorch의 품질과 비교합니다.

    - **평가:**
        - **정보 검색:** [NanoBEIR](https://huggingface.co/collections/zeta-alpha-ai/nanobeir-66e1a0af21dfd93e620cd9f6) 데이터세트 모음의 MS MARCO와 NQ 하위 집합에서 코사인 유사도에 기반한 NDCG@10. CrossEncoderNanoBEIREvaluator로 계산.

    <!-- -->

    - **백엔드:**
        - `torch-fp32`: float32 정밀도의 PyTorch(기본값).
        - `torch-fp16`: float16 정밀도의 PyTorch. `model_kwargs={"torch_dtype": "float16"}` 사용.
        - `torch-bf16`: bfloat16 정밀도의 PyTorch. `model_kwargs={"torch_dtype": "bfloat16"}` 사용.
        - `torch-fp16-fa2`와 `torch-bf16-fa2`: FlashAttention-2를 사용하는 반정밀도. `model_kwargs={"torch_dtype": ..., "attn_implementation": "flash_attention_2"}` 사용. 입력 언패딩은 sequence-classification 작업에 적용되지 않으므로 어텐션 커널 교체만의 효과를 측정합니다.
        - `onnx`: float32 정밀도의 ONNX. `backend="onnx"` 사용.
        - `onnx-O1`: float32 정밀도와 O1 최적화를 적용한 ONNX. `export_optimized_onnx_model(..., optimization_config="O1", ...)`와 `backend="onnx"` 사용.
        - `onnx-O2`: float32 정밀도와 O2 최적화를 적용한 ONNX. `export_optimized_onnx_model(..., optimization_config="O2", ...)`와 `backend="onnx"` 사용.
        - `onnx-O3`: float32 정밀도와 O3 최적화를 적용한 ONNX. `export_optimized_onnx_model(..., optimization_config="O3", ...)`와 `backend="onnx"` 사용.
        - `onnx-O4`: float16 정밀도와 O4 최적화를 적용한 ONNX. `export_optimized_onnx_model(..., optimization_config="O4", ...)`와 `backend="onnx"` 사용.
        - `onnx-qint8`: "avx512_vnni"로 int8 양자화한 ONNX. `export_dynamic_quantized_onnx_model(..., quantization_config="avx512_vnni", ...)`와 `backend="onnx"` 사용. 여러 양자화 설정의 속도 향상은 대체로 비슷했습니다.
        - `openvino`: OpenVINO. `backend="openvino"` 사용.
        - `openvino-qint8`: int8로 양자화한 OpenVINO. `export_static_quantized_openvino_model(..., quantization_config=OVQuantizationConfig(), ...)`와 `backend="openvino"` 사용.

    모델, 데이터세트, 배치 크기에 걸쳐 강하게 평균을 냈으므로 더 복잡한 패턴은 드러나지 않습니다. 예를 들어 ONNX는 작은 배치 크기에서 더 강한 것으로 보입니다. 그러나 ONNX와 OpenVINO는 PyTorch보다 조금 느릴 수도 있으므로, 사용 사례에 가장 좋은 백엔드를 찾으려면 자신의 모델과 데이터로 여러 백엔드를 테스트하기를 권장합니다. Flash Attention 백엔드는 Cross Encoder에 권장하지 않습니다. 입력 언패딩(feature-extraction 전용)이 없으면 모든 곳에서 단순한 fp16과 같거나 그보다 느렸습니다. 원래 벤치마크와 비교하면 ONNX 비율은 거의 본전 수준(0.9~1.1배)으로 떨어졌습니다. 내보낸 그래프는 정적이어서 fp32 기준을 훨씬 빠르게 만든 torch 런타임 개선을 물려받지 못하므로, 이제 GPU의 기본 선택으로는 fp16 PyTorch가 더 낫습니다. 반정밀도는 큰 리랭커에서 여전히 2~3배의 이득을 줍니다. 반정밀도로 저장된 체크포인트(예: fp16으로 저장된 mxbai-rerank-large-v1)는 transformers v5부터 기본적으로 해당 dtype으로 불러오므로, 별도 설정 없이도 이미 fp16 속도로 실행됩니다. 벤치마크는 기준에 실제 fp32를 강제합니다. CPU에서는 반정밀도를 아예 피해야 합니다. torch-fp16과 torch-bf16은 약 0.17배로 실행됩니다.

![Benchmark for GPUs](../../../../../sentence-transformers/docs/img/ce_backends_benchmark_gpu.png.webp)

![Benchmark for CPUs](../../../../../sentence-transformers/docs/img/ce_backends_benchmark_cpu.png.webp)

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
A("What is your hardware?") -->|GPU| F[float16]
A -->|CPU| C("Are minor performance<br>degradations acceptable?")
C -->|yes| G[openvino-qint8]
C -->|no| H("Do you have an Intel CPU?")
H -->|yes| I[openvino]
H -->|no| J[onnx-O3]
click F "#pytorch"
click G "#quantizing-openvino-models"
click I "#openvino"
click J "#optimizing-onnx-models"
```

!!! note

    결과는 상황에 따라 다를 수 있으므로, 사용 사례에 가장 좋은 백엔드를 찾으려면 항상 자신의 모델과 데이터로 여러 백엔드를 테스트해야 합니다.

#### 사용자 인터페이스

이 Hugging Face Space는 모델을 ONNX나 OpenVINO용으로 내보내고 최적화하고 양자화하는 사용자 인터페이스를 제공합니다.

- [sentence-transformers/backend-export](https://huggingface.co/spaces/sentence-transformers/backend-export)
