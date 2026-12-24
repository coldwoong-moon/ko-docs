<!-- 원문: https://www.sbert.net/docs/package_reference/sparse_encoder/modules.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 모듈

`sentence_transformers.sparse_encoder.modules`는 SparseEncoder 네트워크를 처음부터 만드는 데 사용할 수 있는 여러 구성 요소를 정의합니다. 자세한 내용은 [학습 개요](../../sparse_encoder/training_overview.md)를 참고하세요.

[Base > 모듈](../base/modules.md)에 있는 `sentence_transformers.base.modules`의 모듈도 참고하세요.

## SPLADE 풀링

### `SpladePooling` {#sentence_transformers.sparse_encoder.modules.SpladePooling}

```python
class sentence_transformers.sparse_encoder.modules.SpladePooling(
    pooling_strategy: Literal['max', 'sum'] = 'max',
    activation_function: Literal['relu', 'log1p_relu'] = 'relu',
    embedding_dimension: int | None = None,
    chunk_size: int | None = None,
)
```

기반 클래스: `Module`

희소 임베딩을 생성하는 SPLADE 풀링 모듈입니다.

이 모듈은 다음을 수행하는 SPLADE 풀링 메커니즘을 구현합니다.

1. 마스크 언어 모델(MLM)에서 토큰 로짓을 가져옵니다.
2. 활성화 함수 다음에 log1p를 적용하는 희소 변환(즉 log(1 + activation(MLM_logits)))을 적용합니다.
3. 풀링 전략 `max` 또는 `sum`을 적용해 희소 임베딩을 생성합니다.

생성된 임베딩은 매우 희소하고 어휘 정보를 담고 있어 효율적인 정보 검색에 적합합니다.

**매개변수**

- **`pooling_strategy`** (`str`): 토큰 차원에 걸친 풀링 방법입니다. 선택지는 다음과 같습니다. - `sum`: 합 풀링(원래 SPLADE에서 사용, https://huggingface.co/papers/2107.05720 참고). - `max`: 최댓값 풀링(SPLADEv2와 이후 모델에서 사용, https://huggingface.co/papers/2109.10086 또는 https://huggingface.co/papers/2205.04733 참고).
- **`activation_function`** (`str`): log1p 변환 전에 적용하는 활성화 함수입니다. 선택지는 다음과 같습니다. - `relu`: ReLU 활성화(모든 Splade 모델의 표준). - `log1p_relu`: Opensearch Splade 모델에서 사용하는 log(1 + ReLU(x)) 변형, https://huggingface.co/papers/2504.14839 참고.
- **`embedding_dimension`** (`int, optional`): 출력 임베딩의 차원 수입니다(필요한 경우).
- **`chunk_size`** (`int, optional`): 시퀀스 길이 차원의 청크 크기(즉 청크당 토큰 수)입니다. None이면 전체 시퀀스를 한 번에 처리합니다. 더 작은 청크를 사용하면 메모리 사용량이 줄지만 학습과 추론 속도가 느려질 수 있습니다. 패딩된 입력에만 적용됩니다. 패딩되지 않은(평탄화된) 입력은 이미 한 번에 시퀀스 하나씩 풀링합니다. 기본값은 None입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sparse_encoder/modules/splade_pooling.py#L14-L176)


## SparseAutoEncoder

### `SparseAutoEncoder` {#sentence_transformers.sparse_encoder.modules.SparseAutoEncoder}

```python
class sentence_transformers.sparse_encoder.modules.SparseAutoEncoder(
    input_dim: int,
    hidden_dim: int = 512,
    k: int = 8,
    k_aux: int = 512,
    normalize: bool = False,
    dead_threshold: int = 30,
)
```

기반 클래스: `Module`

이 모듈은 다음 논문에 기반한 희소 오토인코더(Sparse AutoEncoder) 아키텍처를 구현합니다. Beyond Matryoshka: Revisiting Sparse Coding for Adaptive Representation, https://huggingface.co/papers/2503.01776

이 모듈은 다음과 같이 밀집 임베딩을 희소 표현으로 변환합니다.

1. 다층 순방향 신경망을 적용합니다.
2. 상위 k 희소화를 적용해 가장 큰 값만 유지합니다.
3. 학습 안정성을 위한 보조 손실을 지원합니다(k_aux 매개변수 사용).

**매개변수**

- **`input_dim`**: 입력 임베딩의 차원입니다.
- **`hidden_dim`**: 은닉층의 차원입니다. 기본값은 512입니다.
- **`k`**: 최종 희소 표현에 유지할 상위 값의 수입니다. 기본값은 8입니다.
- **`k_aux`**: 보조 손실 계산을 위해 유지할 상위 값의 수입니다. 기본값은 512입니다.
- **`normalize`**: 입력 임베딩에 레이어 정규화를 적용할지 여부입니다. 기본값은 False입니다.
- **`dead_threshold`**: 죽은 뉴런의 임계값입니다. 0이 아닌 활성화가 이 임계값보다 적은 뉴런은 죽은 것으로 간주합니다. 기본값은 30입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sparse_encoder/modules/sparse_auto_encoder.py#L34-L259)


## SparseStaticEmbedding

### `SparseStaticEmbedding` {#sentence_transformers.sparse_encoder.modules.SparseStaticEmbedding}

```python
class sentence_transformers.sparse_encoder.modules.SparseStaticEmbedding(
    tokenizer: PreTrainedTokenizer,
    weight: torch.Tensor | None = None,
    frozen: bool = False,
)
```

기반 클래스: `InputModule`

효율적인 희소 표현을 위한 SparseStaticEmbedding 모듈입니다.

이 경량 모듈은 입력 토큰을 IDF(Inverse Document Frequency) 가중치 같은 정적 가중치에 매핑해 희소 표현을 계산합니다. 입력에 토큰이 있는지에 따라 쿼리나 문서를 고정 크기 임베딩으로 인코딩하도록 설계되었습니다.

흔한 시나리오는 쿼리 인코딩에는 이 모듈을 사용하고, 문서 인코딩에는 SPLADE("fill-mask"를 사용하는 Transformer + SpladePooling) 같은 더 무거운 모듈을 사용하는 것입니다.

**매개변수**

- **`tokenizer`** (`PreTrainedTokenizer`): 입력 텍스트를 입력 ID로 토큰화하는 PreTrainedTokenizer입니다.
- **`weight`** (`torch.Tensor | None`): 어휘 토큰의 정적 가중치(예: IDF 가중치)로, 형상은 (vocab_size,)여야 합니다. None이면 가중치를 1로 채운 벡터로 초기화합니다. 기본값은 None입니다.
- **`frozen`** (`bool`): 가중치를 고정할지(학습하지 않을지) 여부입니다. 기본값은 False입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sparse_encoder/modules/sparse_static_embedding.py#L25-L232)
