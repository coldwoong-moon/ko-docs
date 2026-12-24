<!-- 원문: https://www.sbert.net/docs/package_reference/multi_vector_encoder/interpretability.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 해석 가능성

`sentence_transformers.multi_vector_encoder.interpretability`는 ColPali 방식의 이미지 문서를 위한 쿼리 토큰별 MaxSim 히트맵 유틸리티를 제공합니다. 이미지의 어떤 패치 위치가 주어진 쿼리에 가장 크게 기여하는지 빠르게 점검하는 데 유용합니다.

## 히트맵

`maxsim_heatmap`은 한 번에 처리하는 진입점입니다. `get_n_patches`는 이 함수의 ``n_patches`` 인수를 제공하고, `real_query_token_slice`는 시각화할 가치가 있는 쿼리 토큰을 선택합니다.


### `maxsim_heatmap` {#sentence_transformers.multi_vector_encoder.interpretability.maxsim_heatmap}

```python
maxsim_heatmap(
    image: PILImage | str,
    query_embedding: Tensor,
    image_embedding: Tensor,
    n_patches: tuple[int, int],
    image_mask: Tensor | None = None,
    aggregate: Literal['sum', 'amax', 'none'] = 'sum',
    alpha: float = 0.5,
) -> PILImage | list[PILImage]
```

(쿼리, 이미지 문서) 쌍의 MaxSim 히트맵을 한 번에 만듭니다.

**매개변수**

- **`image`**: PIL 이미지, URL 또는 로컬 파일 경로입니다.
- **`query_embedding`**:

      `(Qt, D)` 형상의 토큰별 쿼리 임베딩입니다.

- **`image_embedding`**:

      `(Dt, D)` 형상의 토큰별 이미지 문서 임베딩입니다.

- **`n_patches`**:

      `get_n_patches()`가 반환하는 `(n_cols, n_rows)` 이미지 격자 형상입니다.

- **`image_mask`**: `image_embedding`에서 이미지 패치만 남기는 선택적 마스크입니다.
- **`aggregate`**:

      `"sum"`은 각 패치에서 모든 쿼리 토큰의 유사도를 더하므로, 쿼리 토큰마다 가장 잘 맞는 패치 하나만 세는 MaxSim 점수의 기여도가 아니라 집계된 유사도 히트맵을 제공합니다. `"amax"`는 패치마다 가장 강한 단일 토큰 일치를 보여 줍니다. `"none"`은 쿼리 토큰마다 히트맵 하나씩을 리스트로 반환합니다.

- **`alpha`**: `[0, 1]` 범위의 일정한 오버레이 불투명도입니다.

**반환값**

- `aggregate in {"sum", "amax"}`이면 단일 PIL 이미지이고, `"none"`이면 리스트입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/multi_vector_encoder/interpretability.py#L220-L272)


### `get_n_patches` {#sentence_transformers.multi_vector_encoder.interpretability.get_n_patches}

```python
get_n_patches(model: MultiVectorEncoder, image_size: tuple[int, int]) -> tuple[int, int]
```

`model`의 프로세서가 크기가 `image_size`인 이미지에 대해 만들어 내는 이미지 패치 격자 `(n_patches_x, n_patches_y)` = `(n_cols, n_rows)`를 추론합니다(크기는 `(width, height)`, 즉 PIL의 `image.size`입니다). `maxsim_similarity_map()`과 `maxsim_heatmap()`의 `n_patches` 매개변수에 바로 전달할 수 있습니다.

동적 격자(Qwen-VL 계열)는 해당 크기의 빈 이미지에 대한 이미지 프로세서 자체의 `image_grid_thw` 출력에서 읽고, 고정된 정사각 격자(PaliGemma / Gemma3)는 `processor.image_seq_length`에서 읽습니다. 이미지를 분할하는 Idefics3 / SmolVLM 프로세서에서는 `NotImplementedError`가 발생합니다. 이들의 하위 패치 토큰 순서는 단순한 행 우선 격자가 아니기 때문입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/multi_vector_encoder/interpretability.py#L91-L133)


### `real_query_token_slice` {#sentence_transformers.multi_vector_encoder.interpretability.real_query_token_slice}

```python
real_query_token_slice(model: MultiVectorEncoder, query: str) -> slice
```

`encode_query`의 출력에서 실제 내용 토큰을 선택하는 슬라이스를 반환합니다.

채팅 템플릿 접두사(예: `<bos>`), ColBERT 쿼리 마커(예: "[Q] "), 접미사(예: `<|im_end|>`), `MultiVectorEncoder`의 쿼리 확장 토큰(`<mask>` / `<pad>`)은 실제 쿼리를 감싸며, 히트맵 시각화를 왜곡하는 어텐션 싱크(attention-sink) 신호를 담고 있습니다. 이들을 잘라 내면 실제 토큰만 남습니다.

```python
s = real_query_token_slice(model, query)
query_embedding = model.encode_query([query])[0][s]
```

빈 쿼리와 실제 쿼리를 인코딩한 시퀀스를 비교하므로 오른쪽 패딩(PaliGemma) 백본과 왼쪽 패딩(ColQwen2 / ColModernVBert) 백본 모두에서 동작합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/multi_vector_encoder/interpretability.py#L48-L88)


## 구성 요소

`maxsim_heatmap`은 이 두 가지를 조합한 것입니다. 사용자 정의 컬러맵, matplotlib 그림, 내장된 것 이외의 집계 등을 위해 원시 유사도 텐서가 필요하면 이들을 직접 사용하세요.


### `maxsim_similarity_map` {#sentence_transformers.multi_vector_encoder.interpretability.maxsim_similarity_map}

```python
maxsim_similarity_map(
    query_embedding: Tensor,
    image_embedding: Tensor,
    n_patches: tuple[int, int],
    image_mask: Tensor | None = None,
    normalize: bool = False,
) -> Tensor
```

2차원 이미지 패치 격자에 대한 쿼리 토큰별 유사도입니다.

**매개변수**

- **`query_embedding`**:

      `(Qt, D)` 형상의 토큰별 쿼리 임베딩입니다.

- **`image_embedding`**:

      `(Dt, D)` 형상의 토큰별 이미지 문서 임베딩입니다. `Dt`에 이미지가 아닌 토큰이 포함되어 있으면 `image_mask`를 전달하세요. 그렇지 않으면 `Dt == n_patches[0] * n_patches[1]`이어야 합니다.

- **`n_patches`**:

      `(n_cols, n_rows)` = `(width, height)`로, `get_n_patches()`가 반환하는 값입니다. 패치는 행 우선 순서입니다.

- **`image_mask`**: `Dt` 축에 대한 불리언 마스크입니다(이미지 패치 토큰은 `True`).
- **`normalize`**: 쿼리 토큰별 맵을 각각 `[0, 1]` 범위로 다시 스케일링합니다.

**반환값**

- `(Qt, n_rows, n_cols)` 형상의 텐서이며, 입력 dtype과 관계없이 float32입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/multi_vector_encoder/interpretability.py#L136-L175)


### `render_similarity_map_on_image` {#sentence_transformers.multi_vector_encoder.interpretability.render_similarity_map_on_image}

```python
render_similarity_map_on_image(
    image: PILImage | str,
    similarity_map: Tensor,
    alpha: float = 0.5,
    normalization_range: tuple[float, float] | None = None,
) -> PILImage
```

mako 컬러맵을 사용해 2차원 유사도 맵을 이미지 위에 겹쳐 그립니다.

**매개변수**

- **`image`**: PIL 이미지, URL 또는 로컬 파일 경로입니다(`transformers.image_utils.load_image()`로 불러옵니다).
- **`similarity_map`**:

      `(n_rows, n_cols)` 유사도 텐서입니다.

- **`alpha`**: `[0, 1]` 범위의 일정한 오버레이 불투명도입니다.
- **`normalization_range`**:

      색상 스케일의 `(min, max)`입니다. 기본값은 맵 자체의 범위입니다. 토큰별 맵 여러 개가 비례에 맞게 렌더링되도록 하려면 공통 범위를 전달하세요.


**반환값**

- 새로운 RGBA PIL 이미지입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/multi_vector_encoder/interpretability.py#L178-L217)
