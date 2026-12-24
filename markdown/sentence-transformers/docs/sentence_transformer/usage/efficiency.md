<!-- 원문: https://www.sbert.net/docs/sentence_transformer/usage/efficiency.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 추론 속도 높이기

!!! note "참고"

    이 문서는 백엔드 수준의 최적화(ONNX, OpenVINO, 모델 양자화)를 중점적으로 다룹니다. 임베딩 수준에서 저장 비용과 검색 비용을 줄이는 보완 기법은 [훨씬 빠르고 저렴한 검색을 위한 이진 및 스칼라 임베딩 양자화](https://huggingface.co/blog/embedding-quantization) 블로그 글(출력 벡터의 학습 후 압축), [🪆 마트료시카 임베딩 모델 소개](https://huggingface.co/blog/matryoshka) 블로그 글(잘라 낼 수 있는 임베딩), [정적 임베딩 모델을 400배 빠르게 학습하기](https://huggingface.co/blog/static-embeddings) 블로그 글(어텐션이 없는, CPU에 적합한 모델)을 참고하세요.

Sentence Transformers는 임베딩을 계산하는 백엔드 3개를 지원하며, 각각 추론 속도를 높이는 자체 최적화 기능이 있습니다.

- [**PyTorch**](#pytorch): Sentence Transformers의 기본 백엔드.
- [**ONNX**](#onnx): 유연하고 효율적인 모델 가속기.
- [**OpenVINO**](#openvino): 주로 Intel 하드웨어를 위한 모델 최적화.
- [**벤치마크**](#benchmarks): 여러 백엔드의 벤치마크.
- [**사용자 인터페이스**](#user-interface): 모델을 내보내고 최적화하고 양자화하는 GUI.

## PyTorch

PyTorch 백엔드는 Sentence Transformers의 기본 백엔드입니다. 장치를 지정하지 않으면 "cuda", "mps", "npu", "xpu", "hpu", "neuron", "cpu" 중 사용 가능한 첫 번째 옵션을 사용합니다. 기본 사용법은 다음과 같습니다.

```python
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")

sentences = ["This is an example sentence", "Each sentence is converted"]
embeddings = model.encode(sentences)
```

GPU를 사용한다면 다음 옵션으로 추론 속도를 높일 수 있습니다.

=== "float16 (fp16)"

    Float32(fp32, 완전 정밀도)는 `torch`의 기본 부동소수점 형식이고, float16(fp16, 반정밀도)은 모델 정확도를 거의 잃지 않으면서 GPU 추론 속도를 높일 수 있는 축소 정밀도 부동소수점 형식입니다. 사용하려면 초기화할 때 `torch_dtype`을 지정하거나, 초기화한 모델에서 [`model.half()`](https://pytorch.org/docs/stable/generated/torch.Tensor.half.html)를 호출하세요.

    ```python
    from sentence_transformers import SentenceTransformer

    model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2", model_kwargs={"torch_dtype": "float16"})
    # or: model.half()

    sentences = ["This is an example sentence", "Each sentence is converted"]
    embeddings = model.encode(sentences)
    ```

=== "bfloat16 (bf16)"

    Bfloat16(bf16)은 fp16과 비슷하지만 fp32의 원래 정확도를 더 많이 보존합니다. 사용하려면 초기화할 때 `torch_dtype`을 지정하거나, 초기화한 모델에서 [`model.bfloat16()`](https://pytorch.org/docs/stable/generated/torch.Tensor.bfloat16.html)을 호출하세요.

    ```python
    from sentence_transformers import SentenceTransformer

    model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2", model_kwargs={"torch_dtype": "bfloat16"})
    # or: model.bfloat16()

    sentences = ["This is an example sentence", "Each sentence is converted"]
    embeddings = model.encode(sentences)
    ```

=== "Flash Attention"

    [Flash Attention](https://github.com/Dao-AILab/flash-attention)은 GPU 추론 속도를 크게 높일 수 있는 효율적인 어텐션 구현입니다. 가변 길이를 지원하는 flash attention을 사용할 수 있으면, Sentence Transformers는 텍스트 전용 입력을 하나의 시퀀스로 이어 붙여 패딩을 자동으로 건너뜁니다. 짧은 텍스트를 배치에서 가장 긴 텍스트에 맞춰 패딩하는 오버헤드가 사라지므로, 입력 길이가 크게 다를 때 특히 유리합니다.

    flash attention을 사용하려면 `model_kwargs`에 `attn_implementation="flash_attention_2"`를 지정합니다. flash attention은 `flash-attn` 패키지 없이도 지원을 제공하는 `pip install kernels`로 설치하거나, `pip install flash-attn`으로 설치할 수 있습니다.

    ```python
    from sentence_transformers import SentenceTransformer

    model = SentenceTransformer(
        "sentence-transformers/all-MiniLM-L6-v2",
        model_kwargs={"attn_implementation": "flash_attention_2", "torch_dtype": "bfloat16"},
    )

    sentences = ["This is an example sentence", "Each sentence is converted"]
    embeddings = model.encode(sentences)
    ```

    !!! note

        자동 입력 언패딩에는 `transformers >= 5.0.0`이 필요하며, 가변 길이를 지원하는 flash attention이 설치되어 있고 모델 아키텍처와 호환되면 기본적으로 활성화됩니다. 내부 `Transformer` 모듈의 `unpad_inputs`로 이를 제어할 수 있습니다.

        ```python
        model[0].unpad_inputs = False   # Force padding (e.g. for architectures that don't support unpadded inputs)
        model[0].unpad_inputs = True    # Explicitly request unpadding
        model[0].unpad_inputs = None    # Auto-detect (default)
        ```

    다음 벤치마크는 [BAAI/bge-base-en-v1.5](https://huggingface.co/BAAI/bge-base-en-v1.5)를 사용해 세 가지 어텐션 구성의 처리량과 VRAM 사용량을 비교하며, 배치 크기 전체에 걸쳐 평균을 냈습니다. 텍스트 길이가 서로 다른 데이터세트 4개를 테스트했습니다.

    ![Flash Attention 2 Input Flattening Benchmark](../../../../../sentence-transformers/docs/img/benchmark_fa2_unpadding.png.webp)

    이 벤치마크에서 입력 평탄화는 처리량을 높이고 VRAM 사용량을 줄이며, 입력 길이가 10~500 토큰인 혼합 데이터세트에서 효과가 가장 큽니다. 따라서 길이가 다양한 텍스트 배치에 특히 유용하지만, 이점은 모델과 배치 크기에 따라 다릅니다.

    아래의 [백엔드 벤치마크](#benchmarks)도 반정밀도를 Flash Attention 및 입력 언패딩과 결합할 때의 이점을 보여 줍니다. 이 구성을 쓴 FP16은 평균 작업 품질을 떨어뜨리지 않으면서 테스트한 모델 전체에서 가장 높은 중앙값 속도 향상(FP32 대비 3.87배)을 달성합니다.

    입력 평탄화는 학습 속도도 높입니다. [`CachedMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.CachedMultipleNegativesRankingLoss) 같은 그레이디언트 캐시 손실로 학습할 때는 `mini_batch_size` 대신 `mini_batch_num_tokens`를 추가로 설정할 수 있습니다. 그러면 미니배치를 시퀀스 수가 아니라 총 토큰 수로 채우므로, 배치 안에 시퀀스 길이가 어떻게 분포하든 모든 미니배치가 비슷한 양의 작업을 수행하고 비슷하고 예측 가능한 양의 메모리를 사용합니다. 텍스트 길이가 다양한 데이터세트에서 학습 처리량을 크게 높일 수 있습니다.

    ```python
    from sentence_transformers import SentenceTransformer, losses

    model = SentenceTransformer(
        "answerdotai/ModernBERT-base",
        model_kwargs={"attn_implementation": "flash_attention_2", "torch_dtype": "bfloat16"},
    )
    loss = losses.CachedMultipleNegativesRankingLoss(model, mini_batch_num_tokens=32768)
    ```

    GPU를 포화시키는 가장 작은 예산을 선택하세요. 그 지점을 넘으면 처리량이 정체됩니다. 최대 메모리가 카드의 한계에 가까워질 만큼 예산을 키우면 이득이 거의 없고, 드라이버가 오류를 내는 대신 시스템 RAM으로 넘쳐 쓰면서 학습이 조용히 느려질 수 있습니다.

    !!! note "참고"

        `"flash_attention_2"`, `"flash_attention_3"`, `"sdpa"` 등 사용 가능한 `attn_implementation` 옵션의 전체 개요는 [Transformers 어텐션 인터페이스](https://huggingface.co/docs/transformers/en/attention_interface) 문서에 있습니다.

=== "torch.compile"

    [`model.compile()`](https://www.sbert.net/docs/package_reference/base/model.html#sentence_transformers.base.model.BaseModel.compile)은 모델의 순전파를 [`torch.compile()`](https://pytorch.org/docs/stable/generated/torch.compile.html)로 감쌉니다. 도움이 되는지는 모델과 하드웨어에 크게 좌우됩니다. 이점은 모델 크기에 따라 커지며, 빠른 GPU에서 매우 작은 모델은 토큰화와 Python 오버헤드가 추론의 대부분을 차지하므로 이득이 거의 없거나 오히려 조금 느려질 수 있습니다. 반드시 자신의 모델, 하드웨어, 입력으로 측정하세요. 위의 fp16/bf16 옵션과 함께 사용할 수 있습니다.

    ```python
    from sentence_transformers import SentenceTransformer

    model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2", model_kwargs={"torch_dtype": "bfloat16"})
    model.compile(dynamic=True)

    sentences = ["This is an example sentence", "Each sentence is converted"]
    embeddings = model.encode(sentences)
    ```

    `dynamic=True`는 컴파일된 그래프가 가변 시퀀스 길이를 처리할 수 있도록 동적 형상을 활성화해, 입력 길이가 다양할 때 재컴파일을 줄입니다. 속도를 가장 크게 높이려면 대신 `mode="reduce-overhead"`를 사용하세요. CUDA 그래프를 적용해 배치 크기 1 추론에서 지배적인 커널별 실행 오버헤드를 제거합니다.

    ```python
    model.compile(mode="reduce-overhead")
    ```

    그러나 CUDA 그래프는 입력 형상마다 그래프를 하나씩 캡처하므로 형상이 안정적이어야 합니다. 인코딩할 때 `processing_kwargs`로 `padding="max_length"`를 전달해, 모든 입력을 일반적인 길이에 가까운 고정 길이로 패딩하세요.

    ```python
    embeddings = model.encode(sentences, processing_kwargs={"text": {"padding": "max_length", "max_length": 256}})
    ```

    `max_length`는 짧은 입력은 패딩으로 늘리고 긴 입력은 잘라 내어 맞출 고정 길이를 설정합니다. 선택 사항이며 기본값은 토크나이저의 `model_max_length`입니다.

    큰 `model_max_length`(예: 8192)까지 패딩하면 호출마다 전체 길이를 처리하므로 컴파일하지 않는 것보다 느립니다. CUDA 그래프는 출력 버퍼도 재사용하므로, 호출이 끝난 뒤에도 유지할 값은 복제하세요(기본값인 `convert_to_numpy=True`는 이미 GPU에서 복사해 내므로 안전합니다). 컴파일은 지연 방식으로 이루어지므로, 벤치마크나 서빙 전에 대표적인 입력으로 모델을 워밍업하세요.

!!! note

    같은 GPU에서 Sentence Transformers 모델을 생성형 LLM과 함께 실행할 때는 둘이 메모리와 연산을 두고 경쟁할 수 있으므로 VRAM 사용량과 생성 지연 시간을 주시하세요. 지연 시간에 민감한 로컬 환경에서는 작은 임베딩 모델을 CPU로 옮기는 것이 도움이 될 수 있습니다(예: `SentenceTransformer(..., device="cpu")` 또는 `model.encode(..., device="cpu")`).

### AWS Trainium

[AWS Trainium](https://aws.amazon.com/ai/machine-learning/trainium/)은 AWS가 설계한 머신러닝 가속기 제품군으로, Amazon EC2 Trn 인스턴스에서 사용할 수 있습니다. Sentence Transformers는 Neuron 장치용 네이티브 PyTorch 백엔드인 TorchNeuron을 통해 Trainium에서 실행됩니다. PyTorch에서 Trainium 장치의 이름은 `"neuron"`입니다.

시작하려면 [AWS Neuron 설정 가이드](https://awsdocs-neuron.readthedocs-hosted.com/en/latest/setup/pytorch/index.html)에 따라 TorchNeuron을 설치하세요. 설치하고 나면 PyTorch를 임포트할 때 `"neuron"` 장치가 자동으로 등록됩니다.

```python
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("Qwen/Qwen3-Embedding-0.6B", device="neuron")
embeddings = model.encode(["This is an example sentence", "Each sentence is converted"])
```

불러온 모델을 `model.to("neuron")`으로 옮기거나 `encode`에 `device="neuron"`을 전달할 수도 있습니다. 장치를 명시하지 않으면, Neuron을 사용할 수 있고 우선순위가 더 높은 가속기가 없을 때 Sentence Transformers가 Neuron을 선택합니다. 새로운 입력 형상을 처음 호출할 때는 Neuron이 연산을 컴파일하느라 시간이 더 걸릴 수 있습니다. 처리량을 측정하기 전에 반드시 대표적인 배치로 워밍업하세요.

다중 장치 추론을 하려면 다음 예제를 새 Python 프로세스에서 실행하세요. 워커 프로세스가 Neuron 코어를 확보할 수 있도록 모델을 CPU에 불러오고, 보이는 논리 장치 인덱스를 `encode`에 전달합니다.

```python
from sentence_transformers import SentenceTransformer

if __name__ == "__main__":
    model = SentenceTransformer("Qwen/Qwen3-Embedding-0.6B", device="cpu")
    sentences = ["This is an example sentence", "Each sentence is converted"]
    embeddings = model.encode(sentences, device=["neuron:0", "neuron:1"])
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
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2", backend="onnx")

sentences = ["This is an example sentence", "Each sentence is converted"]
embeddings = model.encode(sentences)
```

모델 경로나 저장소에 ONNX 형식의 모델이 이미 있으면 Sentence Transformers가 자동으로 그것을 사용합니다. 그렇지 않으면 모델을 ONNX 형식으로 변환합니다.

!!! note

    Sentence Transformers 밖에서 ONNX 모델을 사용하려면 풀링과 정규화를 직접 수행해야 합니다. ONNX 내보내기는 문장 임베딩이 아니라 토큰 임베딩을 출력하는 Transformer 구성 요소만 변환합니다. 문장 임베딩을 얻으려면 적절한 풀링 전략(예: 평균 풀링)과 원래 모델이 사용하는 정규화를 적용해야 합니다.

`model_kwargs`로 전달한 모든 키워드 인수는 `ORTModel.from_pretrained`에 전달됩니다. 주목할 만한 인수는 다음과 같습니다.

- `provider`: 모델을 불러오는 데 사용할 ONNX Runtime 프로바이더. 예: `"CPUExecutionProvider"`. 가능한 프로바이더는 <https://onnxruntime.ai/docs/execution-providers/>를 참고하세요. 지정하지 않으면 가장 강력한 프로바이더(예: `"CUDAExecutionProvider"`)를 사용합니다.
- `file_name`: 불러올 ONNX 파일의 이름. 지정하지 않으면 기본값은 `"model.onnx"`이고, 없으면 `"onnx/model.onnx"`입니다. 최적화하거나 양자화한 모델을 지정할 때 유용합니다.
- `export`: 모델을 내보낼지 지정하는 불리언 플래그. 제공하지 않으면, 모델 저장소나 디렉터리에 ONNX 모델이 아직 없을 때 `export`가 `True`로 설정됩니다.
- `session_options`: ONNX Runtime을 설정하는 `onnxruntime.SessionOptions` 인스턴스. 예를 들어 `intra_op_num_threads`를 조정해 하드웨어와 워크로드에 맞게 CPU 추론 성능을 튜닝합니다.

!!! tip

    코드를 실행할 때마다 다시 내보내지 않도록 내보낸 모델을 저장하기를 강력히 권장합니다. 로컬 모델이라면 [`model.save_pretrained()`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.save_pretrained)를 호출하면 됩니다.

    ```python
    model = SentenceTransformer("path/to/my/model", backend="onnx")
    model.save_pretrained("path/to/my/model")
    ```

    Hugging Face Hub의 모델이라면 [`model.push_to_hub()`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.push_to_hub)를 사용합니다.

    ```python
    model = SentenceTransformer("intfloat/multilingual-e5-small", backend="onnx")
    model.push_to_hub("intfloat/multilingual-e5-small", create_pr=True)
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
    from sentence_transformers import SentenceTransformer, export_optimized_onnx_model

    model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2", backend="onnx")
    export_optimized_onnx_model(
        model=model,
        optimization_config="O3",
        model_name_or_path="sentence-transformers/all-MiniLM-L6-v2",
        push_to_hub=True,
        create_pr=True,
    )
    ```

    풀 리퀘스트가 병합되기 전:

    ```python
    from sentence_transformers import SentenceTransformer

    pull_request_nr = 2 # NOTE: Update this to the number of your pull request
    model = SentenceTransformer(
        "sentence-transformers/all-MiniLM-L6-v2",
        backend="onnx",
        model_kwargs={"file_name": "onnx/model_O3.onnx"},
        revision=f"refs/pr/{pull_request_nr}"
    )
    ```

    풀 리퀘스트가 병합된 후:

    ```python
    from sentence_transformers import SentenceTransformer

    model = SentenceTransformer(
        "sentence-transformers/all-MiniLM-L6-v2",
        backend="onnx",
        model_kwargs={"file_name": "onnx/model_O3.onnx"},
    )
    ```

=== "Local Model"

    한 번만 최적화합니다.

    ```python
    from sentence_transformers import SentenceTransformer, export_optimized_onnx_model

    model = SentenceTransformer("path/to/my/mpnet-legal-finetuned", backend="onnx")
    export_optimized_onnx_model(
        model=model, optimization_config="O3", model_name_or_path="path/to/my/mpnet-legal-finetuned"
    )
    ```

    최적화한 후:

    ```python
    from sentence_transformers import SentenceTransformer

    model = SentenceTransformer(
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
    from sentence_transformers import SentenceTransformer, export_dynamic_quantized_onnx_model

    model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2", backend="onnx")
    export_dynamic_quantized_onnx_model(
        model=model,
        quantization_config="avx512_vnni",
        model_name_or_path="sentence-transformers/all-MiniLM-L6-v2",
        push_to_hub=True,
        create_pr=True,
    )
    ```

    풀 리퀘스트가 병합되기 전:

    ```python
    from sentence_transformers import SentenceTransformer

    pull_request_nr = 2 # NOTE: Update this to the number of your pull request
    model = SentenceTransformer(
        "sentence-transformers/all-MiniLM-L6-v2",
        backend="onnx",
        model_kwargs={"file_name": "onnx/model_qint8_avx512_vnni.onnx"},
        revision=f"refs/pr/{pull_request_nr}",
    )
    ```

    풀 리퀘스트가 병합된 후:

    ```python
    from sentence_transformers import SentenceTransformer

    model = SentenceTransformer(
        "sentence-transformers/all-MiniLM-L6-v2",
        backend="onnx",
        model_kwargs={"file_name": "onnx/model_qint8_avx512_vnni.onnx"},
    )
    ```

=== "Local Model"

    한 번만 양자화합니다.

    ```python
    from sentence_transformers import SentenceTransformer, export_dynamic_quantized_onnx_model

    model = SentenceTransformer("path/to/my/mpnet-legal-finetuned", backend="onnx")
    export_dynamic_quantized_onnx_model(
        model=model, quantization_config="avx512_vnni", model_name_or_path="path/to/my/mpnet-legal-finetuned"
    )
    ```

    양자화한 후:

    ```python
    from sentence_transformers import SentenceTransformer

    model = SentenceTransformer(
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
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2", backend="openvino")

sentences = ["This is an example sentence", "Each sentence is converted"]
embeddings = model.encode(sentences)
```

모델 경로나 저장소에 OpenVINO 형식의 모델이 이미 있으면 Sentence Transformers가 자동으로 그것을 사용합니다. 그렇지 않으면 모델을 OpenVINO 형식으로 변환합니다.

!!! note

    Sentence Transformers 밖에서 OpenVINO 모델을 사용하려면 풀링과 정규화를 직접 수행해야 합니다. OpenVINO 내보내기는 문장 임베딩이 아니라 토큰 임베딩을 출력하는 Transformer 구성 요소만 변환합니다. 문장 임베딩을 얻으려면 적절한 풀링 전략(예: 평균 풀링)과 원래 모델이 사용하는 정규화를 적용해야 합니다.

`model_kwargs`로 전달한 모든 키워드 인수는 [`OVBaseModel.from_pretrained()`](https://huggingface.co/docs/optimum/intel/openvino/reference#optimum.intel.openvino.modeling_base.OVBaseModel.from_pretrained)에 전달됩니다. 주목할 만한 인수는 다음과 같습니다.

- `file_name`: 불러올 ONNX 파일의 이름. 지정하지 않으면 기본값은 `"openvino_model.xml"`이고, 없으면 `"openvino/openvino_model.xml"`입니다. 최적화하거나 양자화한 모델을 지정할 때 유용합니다.
- `export`: 모델을 내보낼지 지정하는 불리언 플래그. 제공하지 않으면, 모델 저장소나 디렉터리에 OpenVINO 모델이 아직 없을 때 `export`가 `True`로 설정됩니다.

!!! tip

    코드를 실행할 때마다 다시 내보내지 않도록 내보낸 모델을 저장하기를 강력히 권장합니다. 로컬 모델이라면 [`model.save_pretrained()`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.save_pretrained)를 호출하면 됩니다.

    ```python
    model = SentenceTransformer("path/to/my/model", backend="openvino")
    model.save_pretrained("path/to/my/model")
    ```

    Hugging Face Hub의 모델이라면 [`model.push_to_hub()`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.push_to_hub)를 사용합니다.

    ```python
    model = SentenceTransformer("intfloat/multilingual-e5-small", backend="openvino")
    model.push_to_hub("intfloat/multilingual-e5-small", create_pr=True)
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
    from sentence_transformers import SentenceTransformer, export_static_quantized_openvino_model

    model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2", backend="openvino")
    export_static_quantized_openvino_model(
        model=model,
        quantization_config=None,
        model_name_or_path="sentence-transformers/all-MiniLM-L6-v2",
        push_to_hub=True,
        create_pr=True,
    )
    ```

    풀 리퀘스트가 병합되기 전:

    ```python
    from sentence_transformers import SentenceTransformer

    pull_request_nr = 2 # NOTE: Update this to the number of your pull request
    model = SentenceTransformer(
        "sentence-transformers/all-MiniLM-L6-v2",
        backend="openvino",
        model_kwargs={"file_name": "openvino/openvino_model_qint8_quantized.xml"},
        revision=f"refs/pr/{pull_request_nr}"
    )
    ```

    풀 리퀘스트가 병합된 후:

    ```python
    from sentence_transformers import SentenceTransformer

    model = SentenceTransformer(
        "sentence-transformers/all-MiniLM-L6-v2",
        backend="openvino",
        model_kwargs={"file_name": "openvino/openvino_model_qint8_quantized.xml"},
    )
    ```

=== "Local Model"

    한 번만 양자화합니다.

    ```python
    from sentence_transformers import SentenceTransformer, export_static_quantized_openvino_model
    from optimum.intel import OVQuantizationConfig

    model = SentenceTransformer("path/to/my/mpnet-legal-finetuned", backend="openvino")
    quantization_config = OVQuantizationConfig()
    export_static_quantized_openvino_model(
        model=model, quantization_config=quantization_config, model_name_or_path="path/to/my/mpnet-legal-finetuned"
    )
    ```

    양자화한 후:

    ```python
    from sentence_transformers import SentenceTransformer

    model = SentenceTransformer(
        "path/to/my/mpnet-legal-finetuned",
        backend="openvino",
        model_kwargs={"file_name": "openvino/openvino_model_qint8_quantized.xml"},
    )
    ```

## 벤치마크

가장 좋은 백엔드는 하드웨어, 모델, 입력 길이에 따라 다릅니다. 아래 그림은 PyTorch FP32를 기준으로 여러 모델과 데이터세트의 처리량을 비교합니다. 속도 향상의 중앙값과 함께 평균 작업 품질 비율을 보여 주므로, 더 빠른 구성이 임베딩 품질에 영향을 주는지 확인할 수 있습니다.

??? note "벤치마크 세부 정보 펼치기"

    GPU 처리량은 RTX 3090에서, CPU 처리량은 i7-13700K에서 측정했습니다. 각 속도 향상은 같은 모델과 워크로드의 PyTorch FP32와 백엔드를 비교한 값이며, 막대는 테스트한 조합 전체의 비율을 요약합니다. 수염은 신뢰 구간이 아니라 조합 간의 변동을 나타냅니다. GPU llama.cpp 측정값은 대응하는 자체 FP32 기준을 사용합니다.

    **데이터세트:** 워크로드는 짧은 문장부터 긴 리뷰까지 다양합니다.

    - [sentence-transformers/stsb](https://huggingface.co/datasets/sentence-transformers/stsb): 평균 38.9자(SD=13.9)
    - [sentence-transformers/natural-questions](https://huggingface.co/datasets/sentence-transformers/natural-questions): 답변만 사용, 평균 619.6자(SD=345.3)
    - [stanfordnlp/imdb](https://huggingface.co/datasets/stanfordnlp/imdb): 텍스트를 4번 반복, 평균 9589.3자(SD=633.4)

    **모델:**

    - [sentence-transformers/all-MiniLM-L6-v2](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2): 매개변수 22.7M개.
    - [BAAI/bge-base-en-v1.5](https://huggingface.co/BAAI/bge-base-en-v1.5): 매개변수 109M개.
    - [mixedbread-ai/mxbai-embed-large-v1](https://huggingface.co/mixedbread-ai/mxbai-embed-large-v1): 매개변수 335M개.
    - [BAAI/bge-m3](https://huggingface.co/BAAI/bge-m3): 매개변수 567M개(GPU 전용).

    GPU의 Sentence Transformers 및 ONNX 테스트는 데이터세트당 샘플 2,000개를 사용합니다. CPU 테스트는 MiniLM과 BGE-base에 샘플 1,000개, mxbai-large에 512개를 사용합니다. mxbai-large는 짧은 문장과 NQ 답변으로만 테스트했으므로, CPU의 모델과 워크로드 조합은 모두 8개입니다.

    처리량 비교에는 각 백엔드에서 테스트한 가장 좋은 배치 크기를 사용합니다. CPU에서는 각 모델과 백엔드가 8개 스레드와 20개 스레드 중 성능이 가장 좋은 설정을 사용했습니다. ONNX Runtime의 intra-op 스레드 수는 명시적으로 설정했고 inter-op는 1로 설정했습니다.

    워밍업 후 CPU 시간은 다섯 번 실행의 중앙값이나 두 번 실행의 평균을 사용합니다. CPU의 `torch-fp16`과 `torch-bf16` 결과는 샘플 128개를 사용한 더 작은 규모의 점검에서 나온 것으로, FP32에서 선택한 설정으로 두 번 측정해 대응하는 FP32 대조군과 비교했습니다.

    Hugging Face Jobs `cpu-upgrade` 인스턴스에서는 순위가 바뀌어 OpenVINO INT8 대신 llama.cpp가 앞섭니다. 클라우드 그림은 모델과 워크로드 조합 6개를 다루며, 속도 향상은 해당 CPU의 PyTorch FP32를 기준으로 합니다.

    ![Backend speedups on Hugging Face Jobs cpu-upgrade instances](../../../../../sentence-transformers/docs/img/backends_benchmark_cpu_cloud.png.webp)

    품질은 각 구성의 작업 점수를 PyTorch FP32와 비교하고 그 비율을 평균합니다. 평가는 임베딩의 여러 용도를 반영하도록 문장 유사도와 검색을 모두 다룹니다.

    - **의미적 텍스트 유사도:** [sentence-transformers/stsb](https://huggingface.co/datasets/sentence-transformers/stsb) 테스트 세트에서 코사인 유사도에 기반한 스피어만 순위 상관. EmbeddingSimilarityEvaluator로 계산.
    - **정보 검색:** 전체 [NanoBEIR](https://huggingface.co/collections/zeta-alpha-ai/nanobeir-66e1a0af21dfd93e620cd9f6) 데이터세트 모음에서 코사인 유사도에 기반한 NDCG@10. InformationRetrievalEvaluator로 계산.

    CPU 품질 막대는 MiniLM, BGE-base, mxbai-large에 대해 두 작업을 모두 다루므로 백엔드마다 비율이 6개입니다. 품질 평가는 CPU 또는 GPU에서 대응하는 모델 아티팩트를 사용하며, OpenVINO와 ONNX INT8은 CPU에서 평가했습니다. CPU의 `torch-fp16`과 `torch-bf16` 품질 막대는 대응하는 GPU FP32 점수에 대한 GPU 점수를 사용합니다.

    GPU 그림의 llama.cpp는 품질을 MiniLM과 BGE-base에서 평가하고, 처리량은 mxbai-large와 BGE-M3까지 다룹니다. BGE-M3 Q4는 임베딩이 FP32와의 일치도 검사를 통과하지 못해 제외했습니다.

    **백엔드:**

    - `torch-fp32`: float32 정밀도의 PyTorch(기본값).
    - `torch-fp16`: float16 정밀도의 PyTorch. `model_kwargs={"torch_dtype": "float16"}` 사용.
    - `torch-bf16`: bfloat16 정밀도의 PyTorch. `model_kwargs={"torch_dtype": "bfloat16"}` 사용.
    - `torch-fp16-fa2`: float16 정밀도와, 자동 입력 언패딩을 적용한 FlashAttention-2를 사용하는 PyTorch. `model_kwargs={"torch_dtype": "float16", "attn_implementation": "flash_attention_2"}` 사용.
    - `torch-bf16-fa2`: 위와 같으며 bfloat16 정밀도 사용.
    - `onnx`: float32 정밀도의 ONNX. `backend="onnx"` 사용.
    - `onnx-O1`: float32 정밀도와 O1 최적화를 적용한 ONNX. `export_optimized_onnx_model(..., optimization_config="O1", ...)`와 `backend="onnx"` 사용.
    - `onnx-O2`: float32 정밀도와 O2 최적화를 적용한 ONNX. `export_optimized_onnx_model(..., optimization_config="O2", ...)`와 `backend="onnx"` 사용.
    - `onnx-O3`: float32 정밀도와 O3 최적화를 적용한 ONNX. `export_optimized_onnx_model(..., optimization_config="O3", ...)`와 `backend="onnx"` 사용.
    - `onnx-O4`: float16 정밀도와 O4 최적화를 적용한 ONNX. `export_optimized_onnx_model(..., optimization_config="O4", ...)`와 `backend="onnx"` 사용.
    - `onnx-qint8`: "avx512_vnni"로 int8 양자화한 ONNX. `export_dynamic_quantized_onnx_model(..., quantization_config="avx512_vnni", ...)`와 `backend="onnx"` 사용. 여러 양자화 설정의 속도 향상은 대체로 비슷했습니다.
    - `openvino`: OpenVINO. `backend="openvino"` 사용.
    - `openvino-qint8`: int8로 양자화한 OpenVINO. `export_static_quantized_openvino_model(..., quantization_config=OVQuantizationConfig(), ...)`와 `backend="openvino"` 사용.
    - `llamacpp-*`: F16, BF16, Q8_0, Q4_K_M 형식의 GGUF 모델을 사용하는 네이티브 llama.cpp.

=== "GPU"

    반정밀도는 이 모델들의 속도를 크게 높입니다. FP16만 적용해도 처리량의 중앙값이 FP32의 2.92배에 이릅니다. Flash Attention 2와 입력 언패딩을 결합하면 3.87배로 올라가며, BF16도 3.84배로 비슷합니다. 따라서 모델이 지원한다면 Flash Attention을 쓰는 반정밀도가 좋은 출발점입니다.

    ![Benchmark for GPUs](../../../../../sentence-transformers/docs/img/backends_benchmark_gpu.png.webp)

=== "CPU"

    여기서 보인 로컬 i7-13700K에서는 OpenVINO INT8의 성능이 가장 좋지만, 테스트한 클라우드 인스턴스에서는 llama.cpp가 앞섭니다. 배포할 하드웨어에서 응용을 대표하는 입력으로 백엔드를 테스트해 볼 가치가 있습니다.

    ![Benchmark for CPUs](../../../../../sentence-transformers/docs/img/backends_benchmark_cpu.png.webp)

테스트한 작은 GPU 모델에서는 Sentence Transformers의 성능이 가장 좋았고, 8B 모델에서는 llama.cpp가 경쟁력을 갖추었습니다. CPU 순위는 로컬 컴퓨터와 클라우드 인스턴스에서 달랐으므로 배포할 하드웨어에서 벤치마크하세요.

??? note "llama.cpp와 비교하기"

    위의 종합 결과는 BGE-M3까지의 모델을 다룹니다. 더 큰 모델과 다양한 입력 길이에서 비교가 어떻게 달라지는지 알아보기 위해, Qwen3-Embedding-8B까지의 모델에서 Sentence Transformers를 네이티브 llama.cpp와도 비교했습니다. 이 측정에는 WSL2 환경의 24 GB VRAM RTX 3090을 사용했으며, 배치 크기는 백엔드마다 튜닝했습니다.

    차트는 처리량의 중앙값을 보여 주며, 수염은 반복 측정의 사분위 범위를 나타냅니다. Sentence Transformers에서는 언패딩을 적용한 기본 FA2 구성과 패딩을 활성화한 구성을 비교합니다. Flash Attention 구현과 모델 아키텍처가 지원하면 텍스트 전용 입력에는 언패딩이 자동으로 적용됩니다. llama.cpp에서 GPU 테이블 막대는 입력 임베딩 테이블을 기본 위치인 CPU 메모리에서 CUDA로 옮긴 경우입니다.

    === "Short sentences"

        ![Sentence Transformers and native llama.cpp throughput on short sentences](../../../../../sentence-transformers/docs/img/llamacpp_gpu_stsb.svg)

    === "NQ answers"

        ![Sentence Transformers and native llama.cpp throughput on nq answers](../../../../../sentence-transformers/docs/img/llamacpp_gpu_nq.svg)

    === "Long reviews"

        ![Sentence Transformers and native llama.cpp throughput on long reviews](../../../../../sentence-transformers/docs/img/llamacpp_gpu_imdb.svg)

    작은 모델에서는 BF16, Flash Attention 2, 언패딩을 사용하는 Sentence Transformers가 앞서며, 테스트한 가장 빠른 llama.cpp 구성보다 MiniLM에서 2.6~6.7배, BGE-base에서 2.4~3.0배 빠릅니다. Qwen3-Embedding-4B에서는 격차가 훨씬 작아져 같은 구성이 약 5~11% 앞섭니다.

    Qwen3-Embedding-8B에서는 비교 결과가 llama.cpp 쪽으로 기웁니다. 임베딩 테이블을 기본 위치에 둔 Q8_0은 BF16, FA2, 언패딩을 사용하는 Sentence Transformers보다 짧은 문장, NQ 답변, 긴 리뷰에서 각각 약 12%, 2%, 12% 빠릅니다. 세 워크로드 모두에서 Q4가 Q8보다 느리므로, 더 공격적인 양자화는 여기서 도움이 되지 않습니다. 8B보다 큰 모델은 테스트하지 않았지만, 이 결과로 볼 때 더 큰 모델, 특히 양자화로 메모리에 맞출 수 있는 경우에는 llama.cpp를 고려해 볼 만합니다.

    !!! note

        이 결과는 튜닝한 배치로 처리량을 측정한 것이므로, 단일 요청 지연 시간에 가장 좋은 구성은 다를 수 있습니다. 또한 이 비교는 검색 품질을 완전히 평가하지 않고 임베딩의 일치도를 확인합니다. 백엔드를 선택하기 전에 대표적인 입력으로 속도와 작업 품질을 모두 테스트하세요.

    Sentence Transformers와 네이티브 llama.cpp의 시간에는 토큰화, 모델 실행, 풀링, 정규화, CPU 메모리로의 임베딩 반환이 포함됩니다. 벤치마크는 llama.cpp를 직접 호출하므로 HTTP 전송 시간은 포함되지 않습니다.

    각 모델을 같은 워크로드로 비교하기 위해 두 백엔드는 동일한 입력과 같은 길이 제한을 사용합니다. MiniLM은 256 토큰, MPNet은 384, BGE-base와 mxbai-large는 512, BGE-M3는 8,192, Qwen 0.6B는 32,768, Qwen 4B와 8B는 40,960입니다. 워크로드는 짧은 문장 2,000개, NQ 답변 1,000개, 긴 리뷰(반복한 텍스트) 256개로 구성됩니다. Qwen 4B와 8B는 각각 앞의 텍스트 1,024개, 256개, 64개를 사용합니다.

    텍스트 552개로 FP32와의 임베딩 일치도를 확인했으며, 8B에는 BF16을 기준으로 사용했습니다. BGE-M3 Q4를 포함해 이 검사를 통과하지 못한 구성은 보류로 표시했습니다. 테스트한 버전에서 MPNet은 FA2나 llama.cpp 구현을 지원하지 않으므로 해당 구성은 미지원으로 표시했습니다.

    Sentence Transformers는 F16, BF16, Q8_0, Q4_K_M으로 테스트한 llama.cpp GGUF 변환본과 같은 체크포인트를 사용합니다. 디코더 모델은 임베딩 추론 중에 생성 캐시를 유지하지 않도록 `model[0].config.use_cache = False`를 사용합니다. llama.cpp의 GPU 테이블 변형은 기본 F16 토큰 예산을 재사용합니다.

    소프트웨어 버전은 Sentence Transformers 6.1.0.dev0(084d9f7183b7), PyTorch 2.11.0+cu128, Transformers 5.14.1, 그리고 kernels-community/flash-attn2를 사용하는 kernels 0.15.2입니다. llama.cpp는 CUDA로 빌드한 리비전 4d91760을 사용합니다.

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
A("What is your hardware?") -->|GPU| B("Does your model support<br>Flash Attention?")
A -->|CPU| C("Is a small accuracy loss<br>acceptable?")
B -->|yes| K["float16 + Flash Attention"]
B -->|no| F[float16]
C -->|yes| G[openvino-qint8]
C -->|no| H("Do you have an Intel CPU?")
H -->|yes| I[openvino]
H -->|no| J[onnx]
click K "#pytorch"
click F "#pytorch"
click G "#quantizing-openvino-models"
click I "#openvino"
click J "#onnx"
```

!!! note

    결과는 상황에 따라 다를 수 있으므로, 사용 사례에 가장 좋은 백엔드를 찾으려면 항상 자신의 모델과 데이터로 여러 백엔드를 테스트해야 합니다.

#### 사용자 인터페이스

이 Hugging Face Space는 모델을 ONNX나 OpenVINO용으로 내보내고 최적화하고 양자화하는 사용자 인터페이스를 제공합니다.

- [sentence-transformers/backend-export](https://huggingface.co/spaces/sentence-transformers/backend-export)
