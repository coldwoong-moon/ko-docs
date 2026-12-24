<!-- 원문: https://www.sbert.net/docs/package_reference/util/backend.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# backend

### `export_optimized_onnx_model` {#sentence_transformers.backend.export_optimized_onnx_model}

```python
export_optimized_onnx_model(
    model: SentenceTransformer | SparseEncoder | CrossEncoder | MultiVectorEncoder,
    optimization_config: OptimizationConfig | Literal['O1', 'O2', 'O3', 'O4'],
    model_name_or_path: str,
    push_to_hub: bool = False,
    create_pr: bool = False,
    file_suffix: str | None = None,
) -> None
```

SentenceTransformer, SparseEncoder, CrossEncoder, MultiVectorEncoder 모델에서 최적화된 ONNX 모델을 내보냅니다.

O1-O4 최적화 수준은 Optimum이 정의하며 다음 문서에 설명되어 있습니다. https://huggingface.co/docs/optimum-onnx/main/en/onnxruntime/usage_guides/optimization

최적화 수준은 다음과 같습니다.

- O1: 기본적인 일반 최적화입니다.
- O2: 기본 및 확장 일반 최적화와 transformers 전용 융합입니다.
- O3: O2와 같으며 GELU 근사를 추가합니다.
- O4: O3과 같으며 혼합 정밀도(fp16, GPU 전용)를 추가합니다.

자세한 정보와 벤치마크는 다음 페이지를 참고하세요.

- [Sentence Transformer > 추론 속도 높이기](../../sentence_transformer/usage/efficiency.md)
- [Cross Encoder > 추론 속도 높이기](../../cross_encoder/usage/efficiency.md)

**매개변수**

- **`model`** (`SentenceTransformer | SparseEncoder | CrossEncoder | MultiVectorEncoder`): 최적화할 SentenceTransformer, SparseEncoder, CrossEncoder, MultiVectorEncoder 모델입니다. `backend="onnx"`로 불러온 모델이어야 합니다.
- **`optimization_config`** (`OptimizationConfig | Literal["O1", "O2", "O3", "O4"]`): 최적화 설정 또는 수준입니다.
- **`model_name_or_path`** (`str`): 최적화된 모델을 저장할 경로 또는 Hugging Face Hub 리포지토리 이름입니다.
- **`push_to_hub`** (`bool, optional`): 최적화된 모델을 Hugging Face Hub에 푸시할지 여부입니다. 기본값은 False입니다.
- **`create_pr`** (`bool, optional`): Hugging Face Hub에 푸시할 때 풀 리퀘스트를 생성할지 여부입니다. 기본값은 False입니다.
- **`file_suffix`** (`str | None, optional`): 최적화된 모델의 파일 이름에 추가할 접미사입니다. 기본값은 None입니다.

**예외**

- **`ImportError`**: 필수 패키지 `optimum`과 `onnxruntime`이 설치되어 있지 않은 경우 발생합니다.
- **`ValueError`**: 제공한 모델이 `backend="onnx"`로 불러온 유효한 SentenceTransformer, SparseEncoder, CrossEncoder, MultiVectorEncoder 모델이 아닌 경우 발생합니다.
- **`ValueError`**: 제공한 optimization_config가 유효하지 않은 경우 발생합니다.

**반환값**

- None

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/backend/optimize.py#L19-L106)

### `export_dynamic_quantized_onnx_model` {#sentence_transformers.backend.export_dynamic_quantized_onnx_model}

```python
export_dynamic_quantized_onnx_model(
    model: SentenceTransformer | SparseEncoder | CrossEncoder | MultiVectorEncoder,
    quantization_config: QuantizationConfig | Literal['arm64', 'avx2', 'avx512', 'avx512_vnni'],
    model_name_or_path: str,
    push_to_hub: bool = False,
    create_pr: bool = False,
    file_suffix: str | None = None,
) -> None
```

SentenceTransformer, SparseEncoder, CrossEncoder, MultiVectorEncoder 모델에서 양자화된 ONNX 모델을 내보냅니다.

이 함수는 동적 양자화를 적용합니다. 즉, 보정 데이터세트를 사용하지 않습니다. 기본 양자화 설정은 모두 모델을 int8로 양자화합니다. CPU에서는 추론이 더 빨라지지만 GPU에서는 더 느릴 가능성이 높습니다.

자세한 정보와 벤치마크는 다음 페이지를 참고하세요.

- [Sentence Transformer > 추론 속도 높이기](../../sentence_transformer/usage/efficiency.md)
- [Cross Encoder > 추론 속도 높이기](../../cross_encoder/usage/efficiency.md)

**매개변수**

- **`model`** (`SentenceTransformer | SparseEncoder | CrossEncoder | MultiVectorEncoder`): 양자화할 SentenceTransformer, SparseEncoder, CrossEncoder, MultiVectorEncoder 모델입니다. `backend="onnx"`로 불러온 모델이어야 합니다.
- **`quantization_config`** (`QuantizationConfig`): 양자화 설정입니다.
- **`model_name_or_path`** (`str`): 양자화된 모델을 저장할 경로 또는 Hugging Face Hub 리포지토리 이름입니다.
- **`push_to_hub`** (`bool, optional`): 양자화된 모델을 Hugging Face Hub에 푸시할지 여부입니다. 기본값은 False입니다.
- **`create_pr`** (`bool, optional`): Hugging Face Hub에 푸시할 때 풀 리퀘스트를 생성할지 여부입니다. 기본값은 False입니다.
- **`file_suffix`** (`str | None, optional`): 양자화된 모델의 파일 이름에 추가할 접미사입니다. 기본값은 None입니다.

**예외**

- **`ImportError`**: 필수 패키지 `optimum`과 `onnxruntime`이 설치되어 있지 않은 경우 발생합니다.
- **`ValueError`**: 제공한 모델이 `backend="onnx"`로 불러온 유효한 SentenceTransformer, SparseEncoder, CrossEncoder, MultiVectorEncoder 모델이 아닌 경우 발생합니다.
- **`ValueError`**: 제공한 quantization_config가 유효하지 않은 경우 발생합니다.

**반환값**

- None

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/backend/quantize.py#L24-L106)

### `export_static_quantized_openvino_model` {#sentence_transformers.backend.export_static_quantized_openvino_model}

```python
export_static_quantized_openvino_model(
    model: SentenceTransformer | SparseEncoder | CrossEncoder | MultiVectorEncoder,
    quantization_config: OVQuantizationConfig | dict | None,
    model_name_or_path: str,
    dataset_name: str | None = None,
    dataset_config_name: str | None = None,
    dataset_split: str | None = None,
    column_name: str | None = None,
    push_to_hub: bool = False,
    create_pr: bool = False,
    file_suffix: str = 'qint8_quantized',
) -> None
```

SentenceTransformer, SparseEncoder, CrossEncoder, MultiVectorEncoder 모델에서 양자화된 OpenVINO 모델을 내보냅니다.

이 함수는 보정 데이터세트를 사용하는 학습 후 정적 양자화(Post-Training Static Quantization, PTQ)를 적용합니다. 이 방식은 모델을 다시 학습하지 않고 양자화 상수를 보정합니다. 기본 양자화 설정은 모두 모델을 int8 정밀도로 변환하여 정확도를 유지하면서 추론 속도를 높입니다.

자세한 정보와 벤치마크는 다음 페이지를 참고하세요.

- [Sentence Transformer > 추론 속도 높이기](../../sentence_transformer/usage/efficiency.md)
- [Cross Encoder > 추론 속도 높이기](../../cross_encoder/usage/efficiency.md)

**매개변수**

- **`model`** (`SentenceTransformer | SparseEncoder | CrossEncoder | MultiVectorEncoder`): 양자화할 SentenceTransformer, SparseEncoder, CrossEncoder, MultiVectorEncoder 모델입니다. `backend="openvino"`로 불러온 모델이어야 합니다.
- **`quantization_config`** (`OVQuantizationConfig | dict | None`): 양자화 설정입니다. None이면 기본값을 사용합니다.
- **`model_name_or_path`** (`str`): 양자화된 모델을 저장할 경로 또는 Hugging Face Hub 리포지토리 이름입니다.
- **`dataset_name`** (`str, optional`): 보정을 위해 불러올 데이터세트의 이름입니다. 지정하지 않으면 기본적으로 `glue` 데이터세트의 `sst2` 하위 집합을 사용합니다.
- **`dataset_config_name`** (`str, optional`): 불러올 데이터세트의 특정 구성입니다.
- **`dataset_split`** (`str, optional`): 불러올 데이터세트의 분할입니다(예: 'train', 'test'). 기본값은 None입니다.
- **`column_name`** (`str, optional`): 데이터세트에서 보정에 사용할 열 이름입니다. 기본값은 None입니다.
- **`push_to_hub`** (`bool, optional`): 양자화된 모델을 Hugging Face Hub에 푸시할지 여부입니다. 기본값은 False입니다.
- **`create_pr`** (`bool, optional`): Hugging Face Hub에 푸시할 때 풀 리퀘스트를 생성할지 여부입니다. 기본값은 False입니다.
- **`file_suffix`** (`str, optional`): 양자화된 모델의 파일 이름에 추가할 접미사입니다. 기본값은 `qint8_quantized`입니다.

**예외**

- **`ImportError`**: 필수 패키지 `optimum`과 `openvino`가 설치되어 있지 않은 경우 발생합니다.
- **`ValueError`**: 제공한 모델이 `backend="openvino"`로 불러온 유효한 SentenceTransformer, SparseEncoder, CrossEncoder, MultiVectorEncoder 모델이 아닌 경우 발생합니다.
- **`ValueError`**: 제공한 quantization_config가 유효하지 않은 경우 발생합니다.

**반환값**

- None

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/backend/quantize.py#L109-L223)
