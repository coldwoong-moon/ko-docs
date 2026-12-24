<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 양자화

양자화 기법은 가중치와 활성화를 8비트 정수(int8) 같은 더 낮은 정밀도의 데이터 타입으로 표현해 메모리와 계산 비용을 줄입니다. 이를 통해 보통은 메모리에 담을 수 없는 더 큰 모델을 불러오고 추론 속도를 높일 수 있습니다. Transformers는 AWQ와 GPTQ 양자화 알고리즘을 지원하며, bitsandbytes를 사용한 8비트 및 4비트 양자화도 지원합니다.

Transformers에서 지원하지 않는 양자화 기법은 [`HfQuantizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.quantizers.base.HfQuantizer) 클래스로 추가할 수 있습니다.

!!! tip

    모델을 양자화하는 방법은 [양자화](../quantization/overview.md) 가이드에서 알아보세요.


## QuantoConfig


### `transformers.QuantoConfig` {#transformers.QuantoConfig}

```python
class transformers.QuantoConfig(
    weights='int8',
    activations=None,
    modules_to_not_convert: list | None = None,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L1021)

`quanto`를 사용해 불러온 모델에서 활용할 수 있는 모든 어트리뷰트와 기능에 대한 래퍼 클래스입니다.

**매개변수:**

- **`weights`** (`str`, *선택*, 기본값 `"int8"`):

    양자화 후 가중치의 목표 dtype입니다. 지원되는 값은 ("float8","int8","int4","int2")입니다.

- **`activations`** (`str`, *선택*):

    양자화 후 활성화의 목표 dtype입니다. 지원되는 값은 (None,"int8","float8")입니다.

- **`modules_to_not_convert`** (`list`, *선택*, 기본값 `None`):

    양자화하지 않을 모듈의 리스트로, 일부 모듈을 명시적으로 원래 정밀도로 남겨 두어야 하는 모델을 양자화할 때 유용합니다(예: Whisper 인코더, Llava 인코더, Mixtral 게이트 레이어).

#### `post_init` {#transformers.QuantoConfig.post_init}

```python
post_init()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L1049)

인수가 올바른지 확인하는 안전 검사기입니다.


## AqlmConfig


### `transformers.AqlmConfig` {#transformers.AqlmConfig}

```python
class transformers.AqlmConfig(
    in_group_size: int = 8,
    out_group_size: int = 1,
    num_codebooks: int = 1,
    nbits_per_codebook: int = 16,
    linear_weights_not_to_quantize: list[str] | None = None,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L865)

`aqlm` 매개변수에 대한 래퍼 클래스입니다.

**매개변수:**

- **`in_group_size`** (`int`, *선택*, 기본값 8):

    입력 차원의 그룹 크기입니다.

- **`out_group_size`** (`int`, *선택*, 기본값 1):

    출력 차원의 그룹 크기입니다. 항상 1을 사용하는 것을 권장합니다.

- **`num_codebooks`** (`int`, *선택*, 기본값 1):

    가산 양자화(Additive Quantization) 절차의 코드북 수입니다.

- **`nbits_per_codebook`** (`int`, *선택*, 기본값 16):

    단일 코드북 벡터를 인코딩하는 비트 수입니다. 코드북 크기는 2**nbits_per_codebook입니다.

- **`linear_weights_not_to_quantize`** (`Optional[list[str]]`, *선택*):

    양자화하지 않을 `nn.Linear` 가중치 매개변수의 전체 경로 리스트입니다.

- **`kwargs`** (`dict[str, Any]`, *선택*):

    설정 객체를 초기화할 추가 매개변수입니다.

#### `post_init` {#transformers.AqlmConfig.post_init}

```python
post_init()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L902)

인수가 올바른지 확인하는 안전 검사기로, 일부 NoneType 인수를 기본값으로 바꾸기도 합니다.


## VptqConfig


### `transformers.VptqConfig` {#transformers.VptqConfig}

```python
class transformers.VptqConfig(
    enable_proxy_error: bool = False,
    config_for_layers: dict[str, Any] = {},
    shared_layer_config: dict[str, Any] = {},
    modules_to_not_convert: list | None = None,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L980)

`vptq` 매개변수에 대한 래퍼 클래스입니다.

**매개변수:**

- **`enable_proxy_error`** (`bool`, *선택*, 기본값 `False`):

    각 레이어의 프록시 오차를 계산합니다.

- **`config_for_layers`** (`Dict`, *선택*, 기본값 `{}`):

    각 레이어의 양자화 매개변수입니다.

- **`shared_layer_config`** (`Dict`, *선택*, 기본값 `{}`):

    레이어 간에 공유되는 양자화 매개변수입니다.

- **`modules_to_not_convert`** (`list`, *선택*, 기본값 `None`):

    양자화하지 않을 모듈의 리스트로, 일부 모듈을 명시적으로 원래 정밀도로 남겨 두어야 하는 모델을 양자화할 때 유용합니다(예: Whisper 인코더, Llava 인코더, Mixtral 게이트 레이어).

- **`kwargs`** (`dict[str, Any]`, *선택*):

    설정 객체를 초기화할 추가 매개변수입니다.

#### `post_init` {#transformers.VptqConfig.post_init}

```python
post_init()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L1010)

인수가 올바른지 확인하는 안전 검사기입니다.


## AwqConfig


### `transformers.AwqConfig` {#transformers.AwqConfig}

```python
class transformers.AwqConfig(
    bits: int = 4,
    group_size: int = 128,
    zero_point: bool = True,
    backend: AwqBackend = AwqBackend.AUTO,
    modules_to_not_convert: list | None = None,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L799)

auto_awq 백엔드에 의존하는 `auto-awq` 라이브러리의 awq 양자화를 사용해 불러온 모델에서 활용할 수 있는 모든 어트리뷰트와 기능에 대한 래퍼 클래스입니다.

**매개변수:**

- **`bits`** (`int`, *선택*, 기본값 4):

    양자화할 비트 수입니다.

- **`group_size`** (`int`, *선택*, 기본값 128):

    양자화에 사용할 그룹 크기입니다. 권장값은 128이며 -1은 열별 양자화를 사용합니다.

- **`zero_point`** (`bool`, *선택*, 기본값 `True`):

    영점 양자화를 사용할지 여부입니다.

- **`backend`** (`AwqBackend`, *선택*, 기본값 `AwqBackend.AUTO`):

    양자화 백엔드입니다.

- **`modules_to_not_convert`** (`list`, *선택*, 기본값 `None`):

    양자화하지 않을 모듈의 리스트로, 일부 모듈을 명시적으로 원래 정밀도로 남겨 두어야 하는 모델을 양자화할 때 유용합니다(예: Whisper 인코더, Llava 인코더, Mixtral 게이트 레이어). transformers로 직접 양자화할 수는 없으므로, HF 모델을 양자화하려면 `AutoAWQ` 문서를 참고하세요.


## EetqConfig


### `transformers.EetqConfig` {#transformers.EetqConfig}

```python
class transformers.EetqConfig(
    weights: str = 'int8',
    modules_to_not_convert: list | None = None,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L1062)

`eetq`를 사용해 불러온 모델에서 활용할 수 있는 모든 어트리뷰트와 기능에 대한 래퍼 클래스입니다.

**매개변수:**

- **`weights`** (`str`, *선택*, 기본값 `"int8"`):

    가중치의 목표 dtype입니다. 지원되는 값은 "int8"뿐입니다.

- **`modules_to_not_convert`** (`list`, *선택*, 기본값 `None`):

    양자화하지 않을 모듈의 리스트로, 일부 모듈을 명시적으로 원래 정밀도로 남겨 두어야 하는 모델을 양자화할 때 유용합니다.

#### `post_init` {#transformers.EetqConfig.post_init}

```python
post_init()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L1086)

인수가 올바른지 확인하는 안전 검사기입니다.


## GPTQConfig


### `transformers.GPTQConfig` {#transformers.GPTQConfig}

```python
class transformers.GPTQConfig(
    bits: int,
    tokenizer: Any = None,
    dataset: list[str] | str | None = None,
    group_size: int = 128,
    damp_percent: float = 0.1,
    desc_act: bool = False,
    act_group_aware: bool = True,
    sym: bool = True,
    true_sequential: bool = True,
    format: str = 'gptq',
    meta: dict[str, Any] | None = None,
    backend: str | None = None,
    model_seqlen: int | None = None,
    block_name_to_quantize: str | None = None,
    module_name_preceding_first_block: list[str] | None = None,
    batch_size: int = 1,
    pad_token_id: int | None = None,
    max_input_length: int | None = None,
    cache_block_outputs: bool = True,
    modules_in_block_to_quantize: list[list[str]] | None = None,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L617)

gptqmodel 백엔드에 의존하는 GPTQ 양자화용 `optimum` api를 사용해 불러온 모델에서 활용할 수 있는 모든 어트리뷰트와 기능에 대한 래퍼 클래스입니다.

**매개변수:**

- **`bits`** (`int`):

    양자화할 비트 수로, 지원되는 수는 (2, 3, 4, 8)입니다.

- **`tokenizer`** (`str` 또는 `PreTrainedTokenizerBase`, *선택*):

    데이터셋을 처리하는 데 사용하는 토크나이저입니다. 다음 중 하나를 전달할 수 있습니다.

    - 사용자 정의 토크나이저 객체.
    - 문자열: huggingface.co의 모델 저장소에 호스팅된 미리 정의된 토크나이저의 *모델 id*.
    - 토크나이저에 필요한 어휘 파일이 들어 있는 *디렉터리* 경로. 예를 들어 [`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer.save_pretrained) 메서드로 저장한 것,
          예: `./my_model_directory/`.

- **`dataset`** (`Union[list[str]]`, *선택*):

    양자화에 사용하는 데이터셋입니다. 자체 데이터셋을 문자열 리스트로 제공하거나, GPTQ 논문에서 사용한 원래 데이터셋 ['wikitext2','c4','c4-new']를 사용할 수 있습니다.

- **`group_size`** (`int`, *선택*, 기본값 128):

    양자화에 사용할 그룹 크기입니다. 권장값은 128이며 -1은 열별 양자화를 사용합니다.

- **`damp_percent`** (`float`, *선택*, 기본값 0.1):

    댐핑에 사용할 평균 헤시안 대각 성분의 비율입니다. 권장값은 0.1입니다.

- **`desc_act`** (`bool`, *선택*, 기본값 `False`):

    활성화 크기가 작아지는 순서로 열을 양자화할지 여부입니다. False로 설정하면 추론 속도가 크게 빨라질 수 있지만 perplexity가 약간 나빠질 수 있습니다. act-order라고도 합니다.

- **`act_group_aware`** (`bool`, *선택*, 기본값 `True`):

    양자화할 때 GAR(그룹 인식 활성화 순서)을 사용합니다. 양자화 품질에 측정 가능한 긍정적 영향을 줍니다. `desc_act = False`일 때만 적용됩니다. `desc_act = True`이면 강제로 `False`가 됩니다.

- **`sym`** (`bool`, *선택*, 기본값 `True`):

    대칭 양자화를 사용할지 여부입니다.

- **`true_sequential`** (`bool`, *선택*, 기본값 `True`):

    단일 Transformer 블록 안에서도 순차 양자화를 수행할지 여부입니다. 블록 전체를 한 번에 양자화하는 대신 레이어별로 양자화합니다. 그 결과 각 레이어는 이전에 양자화된 레이어를 통과한 입력을 사용해 양자화됩니다.

- **`format`** (`str`, *선택*, 기본값 `"gptq"`):

    GPTQ 가중치 형식입니다. `gptq`(v1)는 gptqmodel에서 지원합니다. `gptq_v2`는 gptqmodel 전용입니다.

- **`meta`** (`dict[str, any]`, *선택*):

    tooling:version처럼 양자화나 양자화 추론에 직접 기여하지 않는 프로퍼티는 meta에 저장됩니다. 예: `meta.quantizer`: ["optimum:_version_", "gptqmodel:_version_"]

- **`backend`** (`str`, *선택*):

    사용할 커널을 제어합니다. gptqmodel에 유효한 값은 `auto`, `auto_trainable` 등입니다. gptqmodel 백엔드 참고: https://github.com/ModelCloud/GPTQModel/blob/main/gptqmodel/utils/backend.py

- **`model_seqlen`** (`int`, *선택*):

    모델이 받을 수 있는 최대 시퀀스 길이입니다.

- **`block_name_to_quantize`** (`str`, *선택*):

    양자화할 transformers 블록 이름입니다. None이면 일반적인 패턴(예: model.layers)을 사용해 블록 이름을 추론합니다.

- **`module_name_preceding_first_block`** (`list[str]`, *선택*):

    첫 번째 Transformer 블록보다 앞에 있는 레이어입니다.

- **`batch_size`** (`int`, *선택*, 기본값 1):

    데이터셋을 처리할 때 사용하는 배치 크기입니다.

- **`pad_token_id`** (`int`, *선택*):

    패딩 토큰 id입니다. `batch_size` > 1일 때 데이터셋을 준비하는 데 필요합니다.

- **`max_input_length`** (`int`, *선택*):

    최대 입력 길이입니다. 예상되는 최대 입력 길이에 따라 달라지는 버퍼를 초기화하는 데 필요합니다. act-order를 사용하는 exllama 백엔드에만 해당합니다.

- **`cache_block_outputs`** (`bool`, *선택*, 기본값 `True`):

    블록 출력을 캐시해 다음 블록의 입력으로 재사용할지 여부입니다.

- **`modules_in_block_to_quantize`** (`list[list[str]]`, *선택*):

    지정한 블록에서 양자화할 모듈 이름 리스트의 리스트입니다. 이 인수는 특정 선형 모듈을 양자화에서 제외하는 데 유용합니다. 양자화할 블록은 `block_name_to_quantize`를 설정해 지정할 수 있습니다. 각 리스트를 순차적으로 양자화합니다. 설정하지 않으면 모든 선형 레이어를 양자화합니다. 예: `modules_in_block_to_quantize =[["self_attn.k_proj", "self_attn.v_proj", "self_attn.q_proj"], ["self_attn.o_proj"]]`. 이 예에서는 q,k,v 레이어가 서로 독립적이므로 먼저 이들을 동시에 양자화합니다. 그런 다음 q,k,v 레이어가 양자화된 상태에서 `self_attn.o_proj` 레이어를 양자화합니다. 이렇게 하면 모델이 양자화되었을 때 `self_attn.o_proj`가 실제로 받을 입력을 반영하므로 더 나은 결과를 얻습니다.

#### `post_init` {#transformers.GPTQConfig.post_init}

```python
post_init()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L738)

인수가 올바른지 확인하는 안전 검사기입니다.

#### `to_dict_optimum` {#transformers.GPTQConfig.to_dict_optimum}

```python
to_dict_optimum()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L782)

optimum gptq 설정과 호환되는 딕셔너리를 가져옵니다.

#### `from_dict_optimum` {#transformers.GPTQConfig.from_dict_optimum}

```python
from_dict_optimum(config_dict)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L789)

optimum gptq 설정 딕셔너리와 호환되는 클래스를 가져옵니다.


## BitsAndBytesConfig


### `transformers.BitsAndBytesConfig` {#transformers.BitsAndBytesConfig}

```python
class transformers.BitsAndBytesConfig(
    load_in_8bit=False,
    load_in_4bit=False,
    llm_int8_threshold=6.0,
    llm_int8_skip_modules=None,
    llm_int8_enable_fp32_cpu_offload=False,
    llm_int8_has_fp16_weight=False,
    bnb_4bit_compute_dtype=None,
    bnb_4bit_quant_type='fp4',
    bnb_4bit_use_double_quant=False,
    bnb_4bit_quant_storage=None,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L390)

`bitsandbytes`를 사용해 불러온 모델에서 활용할 수 있는 모든 어트리뷰트와 기능에 대한 래퍼 클래스입니다.

현재 `LLM.int8()`, `FP4`, `NF4` 양자화만 지원합니다. `bitsandbytes`에 더 많은 방법이 추가되면 이 클래스에도 더 많은 인수가 추가됩니다.

**매개변수:**

- **`load_in_8bit`** (`bool`, *선택*, 기본값 `False`):

    이 플래그는 LLM.int8()을 사용한 8비트 양자화를 활성화하는 데 사용합니다.

- **`load_in_4bit`** (`bool`, *선택*, 기본값 `False`):

    이 플래그는 선형 레이어를 `bitsandbytes`의 FP4/NF4 레이어로 교체해 4비트 양자화를 활성화하는 데 사용합니다.

- **`llm_int8_threshold`** (`float`, *선택*, 기본값 6.0):

    `LLM.int8() : 8-bit Matrix Multiplication for Transformers at Scale` 논문 https://huggingface.co/papers/2208.07339 에서 설명한 이상치 탐지의 이상치 임곗값에 해당합니다. 이 임곗값을 초과하는 모든 은닉 상태 값은 이상치로 간주되며 해당 값에 대한 연산은 fp16으로 수행됩니다. 값은 보통 정규 분포를 따릅니다. 즉 대부분의 값이 [-3.5, 3.5] 범위에 있지만, 대규모 모델에서는 매우 다르게 분포하는 예외적인 체계적 이상치가 있습니다. 이러한 이상치는 [-60, -6] 또는 [6, 60] 구간에 있는 경우가 많습니다. Int8 양자화는 크기가 ~5인 값까지는 잘 작동하지만, 그 이상에서는 성능이 크게 저하됩니다. 적절한 기본 임곗값은 6이지만, 더 불안정한 모델(소형 모델, 파인튜닝)에는 더 낮은 임곗값이 필요할 수 있습니다.

- **`llm_int8_skip_modules`** (`list[str]`, *선택*):

    8비트로 변환하지 않을 모듈의 명시적 리스트입니다. 이는 Jukebox처럼 여러 헤드가 서로 다른 위치에 있고 반드시 마지막 위치에 있지는 않은 모델에 유용합니다. 예를 들어 `CausalLM` 모델의 경우 마지막 `lm_head`는 원래 `dtype`으로 유지됩니다.

- **`llm_int8_enable_fp32_cpu_offload`** (`bool`, *선택*, 기본값 `False`):

    이 플래그는 고급 사용 사례와 이 기능을 잘 아는 사용자를 위한 것입니다. 모델을 여러 부분으로 나누어 일부는 GPU에서 int8로, 일부는 CPU에서 fp32로 실행하려면 이 플래그를 사용할 수 있습니다. `google/flan-t5-xxl` 같은 대규모 모델을 오프로드할 때 유용합니다. int8 연산은 CPU에서 실행되지 않습니다.

- **`llm_int8_has_fp16_weight`** (`bool`, *선택*, 기본값 `False`):

    이 플래그는 16비트 주 가중치로 LLM.int8()을 실행합니다. 역전파를 위해 가중치를 앞뒤로 변환할 필요가 없으므로 파인튜닝에 유용합니다.

- **`bnb_4bit_compute_dtype`** (`torch.dtype` 또는 str, *선택*, 기본값 `torch.float32`):

    입력 타입과 다를 수 있는 계산 타입을 설정합니다. 예를 들어 입력이 fp32이더라도 속도를 높이기 위해 계산을 bf16으로 설정할 수 있습니다.

- **`bnb_4bit_quant_type`** (`str`,  *선택*, 기본값 `"fp4"`):

    bnb.nn.Linear4Bit 레이어의 양자화 데이터 타입을 설정합니다. 옵션은 FP4와 NF4 데이터 타입이며 `fp4` 또는 `nf4`로 지정합니다.

- **`bnb_4bit_use_double_quant`** (`bool`, *선택*, 기본값 `False`):

    이 플래그는 첫 번째 양자화에서 나온 양자화 상수를 다시 양자화하는 중첩 양자화에 사용합니다.

- **`bnb_4bit_quant_storage`** (`torch.dtype` 또는 str, *선택*, 기본값 `torch.uint8`):

    양자화된 4비트 매개변수를 묶어 담을 저장 타입을 설정합니다.

- **`kwargs`** (`dict[str, Any]`, *선택*):

    설정 객체를 초기화할 추가 매개변수입니다.

#### `post_init` {#transformers.BitsAndBytesConfig.post_init}

```python
post_init()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L521)

인수가 올바른지 확인하는 안전 검사기로, 일부 NoneType 인수를 기본값으로 바꾸기도 합니다.

#### `is_quantizable` {#transformers.BitsAndBytesConfig.is_quantizable}

```python
is_quantizable()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L551)

모델을 양자화할 수 있으면 `True`, 그렇지 않으면 `False`를 반환합니다.

#### `quantization_method` {#transformers.BitsAndBytesConfig.quantization_method}

```python
quantization_method()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L557)

이 메서드는 모델에 사용한 양자화 방법을 반환합니다. 모델을 양자화할 수 없으면 `None`을 반환합니다.

#### `to_dict` {#transformers.BitsAndBytesConfig.to_dict}

```python
to_dict() -> dict[str, Any]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L571)

이 인스턴스를 파이썬 딕셔너리로 직렬화합니다. 반환값: `dict[str, Any]`: 이 설정 인스턴스를 구성하는 모든 어트리뷰트의 딕셔너리.

#### `to_diff_dict` {#transformers.BitsAndBytesConfig.to_diff_dict}

```python
to_diff_dict() -> dict[str, Any]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L588)

가독성을 높이기 위해 기본 설정 어트리뷰트에 해당하는 모든 어트리뷰트를 설정에서 제거하고 파이썬 딕셔너리로 직렬화합니다.

**반환값:** `dict[str, Any]`

이 설정 인스턴스를 구성하는 모든 어트리뷰트의 딕셔너리.


## HfQuantizer


### `transformers.quantizers.base.HfQuantizer` {#transformers.quantizers.base.HfQuantizer}

```python
class transformers.quantizers.base.HfQuantizer(
    quantization_config: QuantizationConfigMixin,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/quantizers/base.py#L74)

HuggingFace 양자화기의 추상 클래스입니다. 현재 추론 및/또는 양자화를 위한 HF transformers 모델 양자화를 지원합니다. 이 클래스는 transformers.PreTrainedModel.from_pretrained에서만 사용되며 아직 해당 메서드의 범위 밖에서는 쉽게 사용할 수 없습니다.

어트리뷰트 quantization_config (`transformers.utils.quantization_config.QuantizationConfigMixin`): 양자화하려는 모델의 양자화 매개변수를 정의하는 양자화 설정입니다. requires_calibration (`bool`): 모델을 사용하기 전에 양자화 방법에 모델 보정이 필요한지 여부입니다.

#### `update_dtype` {#transformers.quantizers.base.HfQuantizer.update_dtype}

```python
update_dtype(dtype: 'torch.dtype') -> 'torch.dtype'
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/quantizers/base.py#L100)

일부 양자화 방법에서는 모델의 dtype을 목표 dtype으로 명시적으로 설정해야 합니다. 이 동작을 확실히 유지하려면 이 메서드를 재정의해야 합니다.

**매개변수:**

- **`dtype`** (`torch.dtype`):

    `from_pretrained`에 전달된 입력 dtype입니다.

#### `update_device_map` {#transformers.quantizers.base.HfQuantizer.update_device_map}

```python
update_device_map(device_map: dict[str, Any] | None) -> dict[str, Any] | None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/quantizers/base.py#L112)

기존 장치 맵을 새 장치 맵으로 재정의하려면 이 메서드를 재정의하세요. 예를 들어 bitsandbytes의 경우 `accelerate`가 필수 요구 사항이므로, device_map을 전달하지 않으면 device_map이 `"auto"``로 설정됩니다.

**매개변수:**

- **`device_map`** (`Union[dict, str]`, *선택*):

    `from_pretrained` 메서드를 통해 전달된 device_map입니다.

#### `get_new_dtype` {#transformers.quantizers.base.HfQuantizer.get_new_dtype}

```python
get_new_dtype(converter, param, dtype: 'torch.dtype | None') -> 'torch.dtype | None'
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/quantizers/base.py#L134)

텐서를 디스크에서 장치로 보내는 구체화 시점에 일어납니다. 미리 양자화된 체크포인트 텐서 `param`을 형 변환할 `dtype`입니다. 해당 매개변수가 양자화되지 않았으면(부동소수점 타입) 초기화된 `nn.Module`에서 온 입력 `dtype`을 사용합니다.

양자화 방법에 `Deserializer` 또는 `Dequantizer`(불러오기 함수)가 있으면 이들이 처리하도록 None을 반환합니다.

#### `adjust_max_memory` {#transformers.quantizers.base.HfQuantizer.adjust_max_memory}

```python
adjust_max_memory(max_memory: dict[str, int | str]) -> dict[str, int | str]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/quantizers/base.py#L148)

양자화에 추가 메모리가 필요한 경우 infer_auto_device_map()의 max_memory 인수를 조정합니다.

#### `param_needs_quantization` {#transformers.quantizers.base.HfQuantizer.param_needs_quantization}

```python
param_needs_quantization(model: 'PreTrainedModel', param_name: str, **kwargs) -> bool
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/quantizers/base.py#L152)

지정한 매개변수를 양자화해야 하는지 확인합니다.

#### `validate_environment` {#transformers.quantizers.base.HfQuantizer.validate_environment}

```python
validate_environment(*args, **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/quantizers/base.py#L158)

이 메서드는 `from_pretrained`에 전달된 인수와의 잠재적 충돌을 확인하는 데 사용합니다. transformers와 통합되는 앞으로의 모든 양자화기에 대해 정의해야 합니다. 명시적인 확인이 필요하지 않으면 아무것도 반환하지 마세요.

#### `update_parallel_plan` {#transformers.quantizers.base.HfQuantizer.update_parallel_plan}

```python
update_parallel_plan(model, plan: dict[str, str])
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/quantizers/base.py#L166)

'inv_scale' 같은 양자화기의 사용자 정의 키를 고려하도록 `model.tp_plan` 또는 `model.ep_plan`(설정과 모든 하위 설정에서 병합된 전체 계획)을 제자리에서 업데이트합니다.

#### `update_attn_implementation` {#transformers.quantizers.base.HfQuantizer.update_attn_implementation}

```python
update_attn_implementation(config)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/quantizers/base.py#L177)

양자화기가 기본값을 정할 수 있도록, 모델을 구성하기 전에 요청된 `attn_implementation`을 확인합니다.

#### `preprocess_model` {#transformers.quantizers.base.HfQuantizer.preprocess_model}

```python
preprocess_model(model: 'PreTrainedModel', dtype=None, **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/quantizers/base.py#L184)

가중치를 불러오기 전에 모델 어트리뷰트를 설정하거나 모델을 변환합니다. 이 시점에 모델은 메타 장치에서 초기화되어 있어야 하므로, 모듈을 제자리에서 교체하기 위해 모델의 골격을 자유롭게 조작할 수 있습니다. 추상 메서드 `_process_model_before_weight_loading`을 반드시 재정의하세요.

**매개변수:**

- **`model`** (`~transformers.PreTrainedModel`):

    양자화할 모델입니다.

- **`kwargs`** (`dict`, *선택*):

    `_process_model_before_weight_loading`에 전달되는 키워드 인수입니다.

#### `postprocess_model` {#transformers.quantizers.base.HfQuantizer.postprocess_model}

```python
postprocess_model(model: 'PreTrainedModel', **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/quantizers/base.py#L207)

가중치를 불러온 뒤 모델을 후처리합니다. 추상 메서드 `_process_model_after_weight_loading`을 반드시 재정의하세요.

**매개변수:**

- **`model`** (`~transformers.PreTrainedModel`):

    양자화할 모델입니다.

- **`kwargs`** (`dict`, *선택*):

    `_process_model_after_weight_loading`에 전달되는 키워드 인수입니다.

#### `remove_quantization_config` {#transformers.quantizers.base.HfQuantizer.remove_quantization_config}

```python
remove_quantization_config(model)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/quantizers/base.py#L227)

모델에서 양자화 설정을 제거합니다.

#### `dequantize` {#transformers.quantizers.base.HfQuantizer.dequantize}

```python
dequantize(model, dtype=None)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/quantizers/base.py#L241)

원래 모델을 가져오기 위해 모델을 역양자화할 수 있으며, 정확도/성능이 일부 손실됩니다. 모든 양자화 방식이 이를 지원하는 것은 아닙니다.

#### `get_state_dict_and_metadata` {#transformers.quantizers.base.HfQuantizer.get_state_dict_and_metadata}

```python
get_state_dict_and_metadata(model)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/quantizers/base.py#L292)

상태 딕셔너리와 메타데이터를 가져옵니다. 양자화 때문에 상태 딕셔너리를 약간 수정해야 할 때 유용합니다.

#### `get_load_operations` {#transformers.quantizers.base.HfQuantizer.get_load_operations}

```python
get_load_operations() -> dict
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/quantizers/base.py#L325)

직렬화된 텐서를 불러오는 연산 클래스입니다. 예: `{"deserialize": Mxfp4Deserialize, "dequantize": Mxfp4Dequantize}`. 역직렬화는 한 모듈의 매개변수를 구성하므로 일반 변환기에서만 실행됩니다. 역양자화는 모델 변환기의 연산 전에도 실행됩니다. 예를 들어 전문가별 병합 전에 실행됩니다.

#### `get_weight_conversions` {#transformers.quantizers.base.HfQuantizer.get_weight_conversions}

```python
get_weight_conversions()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/quantizers/base.py#L333)

모델의 변환기와 일치하지 않는 모든 매개변수에 수행할 불러오기를 반환합니다.

#### `update_weight_conversions` {#transformers.quantizers.base.HfQuantizer.update_weight_conversions}

```python
update_weight_conversions(weight_conversions, model)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/quantizers/base.py#L343)

모델의 변환기(변환 매핑에서 가져옴)가 직렬화된 이름을 불러오게 합니다. 모델의 매개변수가 결정합니다. 예를 들어 `experts.*.gate_proj.weight`를 `experts.gate_up_proj`로 병합하는 경우 다음과 같습니다.

- `experts.gate_up_proj_scale_inv`가 매개변수이면: 사본이 `experts.*.gate_proj.weight_scale_inv`를 여기에 병합합니다
- 그렇지 않으면 변환기가 `experts.*.gate_proj.weight_scale_inv`도 수집하고, 역양자화 연산을 먼저 실행합니다


## HiggsConfig


### `transformers.HiggsConfig` {#transformers.HiggsConfig}

```python
class transformers.HiggsConfig(
    bits: int = 4,
    p: int = 2,
    modules_to_not_convert: list[str] | None = None,
    hadamard_size: int = 512,
    group_size: int = 256,
    tune_metadata: dict[str, Any] | None = None,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L1315)

HiggsConfig는 HIGGS 방법을 사용한 양자화의 설정 클래스입니다.

**매개변수:**

- **`bits`** (int, *선택*, 기본값 4):

    양자화에 사용할 비트 수입니다. 2, 3 또는 4일 수 있습니다. 기본값은 4입니다.

- **`p`** (int, *선택*, 기본값 2):

    양자화 그리드 차원입니다. 1과 2를 지원합니다. 실제로는 항상 2가 더 낫습니다. 기본값은 2입니다.

- **`modules_to_not_convert`** (`list`, *선택*, 기본값 ["lm_head"]):

    양자화하지 않을 선형 레이어의 리스트입니다.

- **`hadamard_size`** (int, *선택*, 기본값 512):

    HIGGS 방법의 아다마르 크기입니다. 기본값은 512입니다. 행렬의 입력 차원은 이 값으로 패딩됩니다. 512보다 낮추면 양자화 품질이 떨어집니다.

- **`group_size`** (int, *선택*, 기본값 256):

    HIGGS 방법의 그룹 크기입니다. 64, 128 또는 256일 수 있습니다. 낮춰도 성능에는 거의 영향이 없습니다. 기본값은 256입니다. hadamard_size의 약수여야 합니다.

- **`tune_metadata`** ('dict', *선택*, 기본값 {}):

    커널 튜닝 결과를 저장하기 위한 모듈별 메타데이터(gemm 블록 형상, GPU 메타데이터 등)입니다. 기본값은 빈 딕셔너리입니다. 튜닝 중에 자동으로 설정됩니다.

#### `post_init` {#transformers.HiggsConfig.post_init}

```python
post_init()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L1356)

인수가 올바른지 확인하는 안전 검사기로, 일부 NoneType 인수를 기본값으로 바꾸기도 합니다.


## HqqConfig


### `transformers.HqqConfig` {#transformers.HqqConfig}

```python
class transformers.HqqConfig(
    nbits: int = 4,
    group_size: int = 64,
    view_as_float: bool = False,
    axis: int | None = None,
    dynamic_config: dict | None = None,
    skip_modules: list[str] = ['lm_head'],
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L277)

hqq의 BaseQuantizeConfig를 감싸는 래퍼입니다.

**매개변수:**

- **`nbits`** (`int`, *선택*, 기본값 4):

    비트 수입니다. 지원되는 값은 (8, 4, 3, 2, 1)입니다.

- **`group_size`** (`int`, *선택*, 기본값 64):

    그룹 크기 값입니다. 지원되는 값은 weight.shape[axis]로 나누어떨어지는 모든 값입니다).

- **`view_as_float`** (`bool`, *선택*, 기본값 `False`):

    `True`로 설정하면 양자화된 가중치를 float으로 봅니다(분산 학습에서 사용).

- **`axis`** (`Optional[int]`, *선택*):

    그룹화를 수행하는 축입니다. 지원되는 값은 0 또는 1입니다.

- **`dynamic_config`** (dict, *선택*):

    동적 설정의 매개변수입니다. 키는 레이어의 이름 태그이고 값은 양자화 설정입니다. 설정하면 id로 지정한 각 레이어가 전용 양자화 설정을 사용합니다.

- **`skip_modules`** (`list[str]`, *선택*, 기본값 `['lm_head']`):

    건너뛸 `nn.Linear` 레이어의 리스트입니다.

- **`kwargs`** (`dict[str, Any]`, *선택*):

    설정 객체를 초기화할 추가 매개변수입니다.

#### `post_init` {#transformers.HqqConfig.post_init}

```python
post_init()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L337)

인수가 올바른지 확인하는 안전 검사기로, 일부 NoneType 인수를 기본값으로 바꾸기도 합니다.

#### `from_dict` {#transformers.HqqConfig.from_dict}

```python
from_dict(config: dict[str, Any])
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L343)

from_dict를 재정의하며, quantizers/auto.py의 AutoQuantizationConfig.from_dict에서 사용합니다.

#### `to_dict` {#transformers.HqqConfig.to_dict}

```python
to_dict() -> dict[str, Any]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L352)

이 인스턴스를 파이썬 딕셔너리로 직렬화합니다. 반환값: `dict[str, Any]`: 이 설정 인스턴스를 구성하는 모든 어트리뷰트의 딕셔너리.

#### `to_diff_dict` {#transformers.HqqConfig.to_diff_dict}

```python
to_diff_dict() -> dict[str, Any]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L367)

가독성을 높이기 위해 기본 설정 어트리뷰트에 해당하는 모든 어트리뷰트를 설정에서 제거하고 파이썬 딕셔너리로 직렬화합니다.

**반환값:** `dict[str, Any]`

이 설정 인스턴스를 구성하는 모든 어트리뷰트의 딕셔너리.


## MetalConfig


### `transformers.MetalConfig` {#transformers.MetalConfig}

```python
class transformers.MetalConfig(
    bits: int = 4,
    group_size: int = 64,
    modules_to_not_convert: list | None = None,
    dequantize: bool = False,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L1825)

Apple Silicon(MPS) 장치를 대상으로 하는 Metal 아핀 양자화의 설정 클래스입니다.

이 양자화 방법은 Hugging Face 허브의 ``mlx-quantization-metal-kernels`` Metal 커널을 사용해 비트 너비와 그룹 크기를 설정할 수 있는 아핀 양자화(scales + qbiases)를 수행합니다. 양자화된 가중치는 ``uint32`` 텐서로 묶이며 순전파는 융합된 역양자화 + matmul Metal 커널을 사용합니다.


## Mxfp4Config


### `transformers.Mxfp4Config` {#transformers.Mxfp4Config}

```python
class transformers.Mxfp4Config(
    modules_to_not_convert: list | None = None,
    dequantize: bool = False,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L1791)

mxfp4 양자화를 사용해 불러온 모델에서 활용할 수 있는 모든 어트리뷰트와 기능에 대한 래퍼 클래스입니다.

**매개변수:**

- **`modules_to_not_convert`** (`list`, *선택*, 기본값 `None`):

    양자화하지 않을 모듈의 리스트로, 일부 모듈을 명시적으로 원래 정밀도로 남겨 두어야 하는 모델을 양자화할 때 유용합니다.

- **`dequantize`** (`bool`, *선택*, 기본값 `False`):

    모델을 bf16 정밀도로 역양자화할지 여부입니다.

#### `to_dict` {#transformers.Mxfp4Config.to_dict}

```python
to_dict() -> dict[str, Any]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L1817)

이 인스턴스를 파이썬 딕셔너리로 직렬화합니다. 반환값: `dict[str, Any]`: 이 설정 인스턴스를 구성하는 모든 어트리뷰트의 딕셔너리.


## NVFP4Config


### `transformers.NVFP4Config` {#transformers.NVFP4Config}

```python
class transformers.NVFP4Config(
    modules_to_not_convert: list[str] | None = None,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L2067)

즉석 NVFP4 가중치 양자화를 위한 설정입니다.

**매개변수:**

- **`modules_to_not_convert`** (`list[str]`, *선택*):

    원래 정밀도를 유지해야 하는 모듈 이름 패턴입니다.

- **`kwargs`** (`dict[str, Any]`, *선택*):

    추가 값은 무시되며 Transformers 로거를 통해 보고됩니다.


## FbgemmFp8Config


### `transformers.FbgemmFp8Config` {#transformers.FbgemmFp8Config}

```python
class transformers.FbgemmFp8Config(
    activation_scale_ub: float = 1200.0,
    modules_to_not_convert: list | None = None,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L1284)

fbgemm fp8 양자화를 사용해 불러온 모델에서 활용할 수 있는 모든 어트리뷰트와 기능에 대한 래퍼 클래스입니다.

**매개변수:**

- **`activation_scale_ub`** (`float`, *선택*, 기본값 1200.0):

    활성화 스케일의 상한입니다. 입력 활성화를 양자화할 때 사용합니다.

- **`modules_to_not_convert`** (`list`, *선택*, 기본값 `None`):

    양자화하지 않을 모듈의 리스트로, 일부 모듈을 명시적으로 원래 정밀도로 남겨 두어야 하는 모델을 양자화할 때 유용합니다.


## CompressedTensorsConfig


### `transformers.CompressedTensorsConfig` {#transformers.CompressedTensorsConfig}

```python
class transformers.CompressedTensorsConfig(
    config_groups: dict[str, Union['QuantizationScheme', list[str]]] | None = None,
    format: str = 'dense',
    quantization_status: 'QuantizationStatus' = 'initialized',
    kv_cache_scheme: Optional['QuantizationArgs'] = None,
    global_compression_ratio: float | None = None,
    ignore: list[str] | None = None,
    quant_method: str = 'compressed-tensors',
    run_compressed: bool | None = None,
    dequantize: bool = False,
    use_optimized_inference: bool = False,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L1095)

compressed-tensors 양자화 설정 옵션을 처리하는 래퍼 클래스입니다. `compressed_tensors.QuantizationConfig`를 감싸는 래퍼입니다.

**매개변수:**

- **`config_groups`** (`typing.dict[str, typing.Union[ForwardRef('QuantizationScheme'), typing.list[str]]]`, *선택*):

    그룹 이름을 양자화 방식 정의에 매핑하는 딕셔너리입니다.

- **`format`** (`str`, *선택*, 기본값 `"dense"`):

    가중치가 저장된 형식입니다. 예: `dense`, `float-quantized`, `pack-quantized`

- **`quantization_status`** (`QuantizationStatus`, *선택*, 기본값 `"initialized"`):

    양자화 수명 주기에서 모델의 상태입니다. 즉 'initialized', 'calibration', 'frozen'

- **`kv_cache_scheme`** (`typing.Union[QuantizationArgs, NoneType]`, *선택*):

    kv 캐시의 양자화를 지정합니다. None이면 kv 캐시를 양자화하지 않습니다.

- **`global_compression_ratio`** (`typing.Union[float, NoneType]`, *선택*):

    0-1 사이의 부동소수점으로 나타낸 모델 압축 비율입니다.

- **`ignore`** (`typing.Union[typing.list[str], NoneType]`, *선택*):

    양자화하지 않을 레이어 이름 또는 유형으로, 're:' 접두사를 붙인 정규식을 지원합니다.

- **`quant_method`** (`str`, *선택*, 기본값 `"compressed-tensors"`):

    재정의하지 마세요. compressed-tensors여야 합니다.

- **`run_compressed`** (`bool`, *선택*):

    사용 중단되었습니다. 대신 `dequantize`를 사용하세요. 유일한 효과는 `dequantize`를 반대 값으로 설정하는 것으로, `run_compressed=False`는 `dequantize=True`를 뜻합니다.

- **`dequantize`** (`bool`, *선택*, 기본값 `False`):

    `True`이면 불러올 때 양자화된 가중치를 모델 dtype(예: BF16)으로 역양자화하며, 이는 파인튜닝하거나 모델을 원래 dtype으로 저장할 때 필요합니다. `False`이면 가중치를 압축된 형태로 두고 compressed-tensors가 첫 번째 순전파에서 압축을 풉니다.

- **`use_optimized_inference`** (`bool`, *선택*, 기본값 `False`):

    `True`이면 커널이 있는 방식의 레이어가 양자화된 가중치를 유지하고 해당 커널을 통해 실행됩니다(현재 CUDA SM89+, XPU 또는 torch >= 2.15인 MPS에서 W8A8 FP8). 추론 전용이며 명시적으로 선택해야 합니다. 이를 사용하지 않으면 모델은 일반적인 compressed-tensors 경로를 거칩니다. `dequantize=True`이면 무시됩니다.

#### `from_dict` {#transformers.CompressedTensorsConfig.from_dict}

```python
from_dict(config_dict, return_unused_kwargs=False, **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L1193)

파이썬 매개변수 딕셔너리에서 [`CompressedTensorsConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.CompressedTensorsConfig)를 인스턴스화합니다. 선택적으로 중첩된 quantization_config에서 인수를 풀어냅니다.

**매개변수:**

- **`config_dict`** (`dict[str, Any]`):

    설정 객체를 인스턴스화하는 데 사용할 딕셔너리입니다.

- **`return_unused_kwargs`** (`bool`,*선택*, 기본값 `False`):

    사용되지 않은 키워드 인수의 리스트를 반환할지 여부입니다. `PreTrainedModel`의 `from_pretrained` 메서드에서 사용합니다.

- **`kwargs`** (`dict[str, Any]`):

    설정 객체를 초기화할 추가 매개변수입니다.

**반환값:** `QuantizationConfigMixin`

해당 매개변수로 인스턴스화한 설정 객체.

#### `to_dict` {#transformers.CompressedTensorsConfig.to_dict}

```python
to_dict() -> dict[str, Any]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L1217)

config.json에 추가할 양자화 설정

이 인스턴스를 파이썬 딕셔너리로 직렬화합니다. 반환값: `dict[str, Any]`: 이 설정 인스턴스를 구성하는 모든 어트리뷰트의 딕셔너리.

#### `to_diff_dict` {#transformers.CompressedTensorsConfig.to_diff_dict}

```python
to_diff_dict() -> dict[str, Any]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L1232)

가독성을 높이기 위해 기본 설정 어트리뷰트에 해당하는 모든 어트리뷰트를 설정에서 제거하고 파이썬 딕셔너리로 직렬화합니다.

**반환값:** `dict[str, Any]`

이 설정 인스턴스를 구성하는 모든 어트리뷰트의 딕셔너리.


## TorchAoConfig


### `transformers.TorchAoConfig` {#transformers.TorchAoConfig}

```python
class transformers.TorchAoConfig(
    quant_type: 'AOBaseConfig',
    modules_to_not_convert: list | None = None,
    include_input_output_embeddings: bool = False,
    untie_embedding_weights: bool = False,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L1460)

torchao 양자화/희소성 기법의 설정 클래스입니다.

**매개변수:**

- **`quant_type`** (`AOBaseConfig`):

    양자화 유형을 지정하는 torchao `AOBaseConfig` 인스턴스입니다. 예: `Int4WeightOnlyConfig(group_size=32)`, `Int8WeightOnlyConfig()`, `Int8DynamicActivationInt8WeightConfig()`, `Float8WeightOnlyConfig()` 등.

- **`modules_to_not_convert`** (`list`, *선택*, 기본값 `None`):

    양자화하지 않을 모듈의 리스트로, 일부 모듈을 명시적으로 원래 정밀도로 남겨 두어야 하는 모델을 양자화할 때 유용합니다.

- **`include_input_output_embeddings`** (`bool`, *선택*, 기본값 `False`):

    양자화에 임베딩을 포함할지 여부입니다. 이 플래그를 설정하면 입력 임베딩도 module_not_to_convert 리스트에서 제거됩니다.

- **`untie_embedding_weights`** (`bool`, *선택*, 기본값 `False`):

    다른 가중치와 묶인 입력 임베딩 가중치를 양자화할 때 가중치 묶음을 해제할지 여부입니다.

**예제:**

```python
from torchao.quantization import Int4WeightOnlyConfig

quantization_config = TorchAoConfig(Int4WeightOnlyConfig(group_size=32))
model = AutoModelForCausalLM.from_pretrained(
    model_id, device_map="cuda", torch_dtype=torch.bfloat16, quantization_config=quantization_config
)
```

#### `post_init` {#transformers.TorchAoConfig.post_init}

```python
post_init()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L1511)

설정을 검증하고 기본값을 설정합니다.

#### `get_apply_tensor_subclass` {#transformers.TorchAoConfig.get_apply_tensor_subclass}

```python
get_apply_tensor_subclass()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L1529)

적용할 양자화 설정을 반환합니다.

#### `to_dict` {#transformers.TorchAoConfig.to_dict}

```python
to_dict()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L1533)

설정을 딕셔너리로 변환합니다.

#### `from_dict` {#transformers.TorchAoConfig.from_dict}

```python
from_dict(config_dict, return_unused_kwargs=False, **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L1544)

딕셔너리에서 설정을 생성합니다.


## BitNetQuantConfig


### `transformers.BitNetQuantConfig` {#transformers.BitNetQuantConfig}

```python
class transformers.BitNetQuantConfig(
    modules_to_not_convert: list | None = None,
    linear_class: str = 'bitlinear',
    quantization_mode: str = 'offline',
    use_rms_norm: bool = False,
    rms_norm_eps: float | None = 1e-06,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L1563)

BitNet 양자화를 적용하기 위한 설정 클래스입니다.

**매개변수:**

- **`modules_to_not_convert`** (`Optional[List]`, *선택*):

    선택적으로 양자화하지 않을 `nn.Linear` 가중치 매개변수의 전체 경로 리스트를 제공합니다. 기본값은 None입니다.

- **`linear_class`** (`str`, *선택*, 기본값 `"bitlinear"`):

    사용할 선형 클래스의 유형입니다. `bitlinear` 또는 `autobitlinear`일 수 있습니다.

- **`quantization_mode`** (`str`, *선택*, 기본값 `"offline"`):

    사용할 양자화 모드입니다. `online` 또는 `offline`일 수 있습니다. `online` 모드에서는 각 순전파 중에 (예: 현재 가중치 값을 바탕으로) 가중치 양자화 매개변수를 동적으로 계산합니다. 이는 학습 중 가중치 변화에 적응할 수 있습니다(양자화 인식 학습 - QAT). `offline` 모드에서는 추론 *전에* 양자화 매개변수를 미리 계산합니다. 그런 다음 이 매개변수를 고정해 양자화된 모델에 불러옵니다. 이는 일반적으로 online 양자화에 비해 런타임 오버헤드가 낮습니다.

- **`use_rms_norm`** (`bool`, *선택*, 기본값 `False`):

    양자화 전에 활성화에 RMSNorm을 적용할지 여부입니다. 이는 양자화/패킹 전에 활성화를 정규화하는 원래 BitNet 논문의 접근 방식과 일치합니다.

- **`rms_norm_eps`** (`float`, *선택*, 기본값 1e-06):

    수치 안정성을 위해 RMSNorm 레이어에서 사용하는 엡실론 값입니다.

- **`kwargs`** (`dict[str, Any]`, *선택*):

    특정 양자화 백엔드나 향후 버전에서 사용할 수 있는 추가 키워드 인수입니다.

#### `post_init` {#transformers.BitNetQuantConfig.post_init}

```python
post_init()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L1612)

인수가 올바른지 확인하는 안전 검사기입니다.


## SpQRConfig


### `transformers.SpQRConfig` {#transformers.SpQRConfig}

```python
class transformers.SpQRConfig(
    bits: int = 3,
    beta1: int = 16,
    beta2: int = 16,
    shapes: dict[str, int] | None = None,
    modules_to_not_convert: list[str] | None = None,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L1619)

`spqr` 매개변수에 대한 래퍼 클래스입니다. 자세한 내용은 원 논문을 참고하세요.

**매개변수:**

- **`bits`** (`int`, *선택*, 기본값 3):

    가중치와 1차 영점 및 스케일의 비트 수를 지정합니다. 현재는 bits = 3만 지원합니다.

- **`beta1`** (`int`, *선택*, 기본값 16):

    SpQR 타일 너비입니다. 현재는 beta1 = 16만 지원합니다.

- **`beta2`** (`int`, *선택*, 기본값 16):

    SpQR 타일 높이입니다. 현재는 beta2 = 16만 지원합니다.

- **`shapes`** (`Optional`, *선택*):

    각 객체의 형상을 담은 딕셔너리입니다. bits, beta1, beta2만으로는 매개변수의 정확한 크기를 추론할 수 없으므로 필요합니다.

- **`modules_to_not_convert`** (`Optional[list[str]]`, *선택*):

    선택적으로 양자화하지 않을 `nn.Linear` 가중치 매개변수의 전체 경로 리스트를 제공합니다. 기본값은 None입니다.

- **`kwargs`** (`dict[str, Any]`, *선택*):

    설정 객체를 초기화할 추가 매개변수입니다.

#### `post_init` {#transformers.SpQRConfig.post_init}

```python
post_init()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L1660)

인수가 올바른지 확인하는 안전 검사기로, 일부 NoneType 인수를 기본값으로 바꾸기도 합니다.


## FineGrainedFP8Config


### `transformers.FineGrainedFP8Config` {#transformers.FineGrainedFP8Config}

```python
class transformers.FineGrainedFP8Config(
    activation_scheme: str = 'dynamic',
    weight_block_size: tuple[int, int] = (128, 128),
    dequantize: bool = False,
    modules_to_not_convert: list | None = None,
    modules_to_convert: list | None = None,
    scale_fmt: str = 'float',
    expert_dtype: str = 'fp8',
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L1682)

FineGrainedFP8Config는 주로 deepseek 모델에 사용하는 세분화된 FP8 양자화의 설정 클래스입니다.

**매개변수:**

- **`activation_scheme`** (`str`, *선택*, 기본값 `"dynamic"`):

    활성화에 사용하는 방식으로, 현재 기본값이자 유일하게 지원되는 방식은 "dynamic"입니다.

- **`weight_block_size`** (`typing.tuple[int, int]`, *선택*, 기본값 `(128, 128)`):

    양자화할 가중치 블록의 크기로, 기본값은 (128, 128)입니다.

- **`dequantize`** (`bool`, *선택*, 기본값 `False`):

    불러오는 동안 모델을 역양자화할지 여부입니다.

- **`modules_to_not_convert`** (`list`, *선택*):

    양자화 중에 변환하지 않을 모듈 이름의 리스트입니다.

- **`modules_to_convert`** (`list`, *선택*):

    양자화 중에 변환할 임베딩 테이블 같은 추가 모듈 이름의 리스트입니다.

- **`scale_fmt`** (`str`, *선택*, 기본값 `"float"`):

    블록별 가중치 스케일의 저장 dtype입니다. `"float"`(fp32, V3 방식) 또는 `"ue8m0"`(1바이트 `torch.float8_e8m0fnu`, V4 방식)입니다.

- **`expert_dtype`** (`str`, *선택*, 기본값 `"fp8"`):

    MoE 전문가 가중치의 형식입니다. `"fp8"`, 또는 DeepSeek-V4의 FP4로 묶인 전문가의 경우 `"fp4"`입니다.

#### `post_init` {#transformers.FineGrainedFP8Config.post_init}

```python
post_init()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L1729)

인수가 올바른지 확인하는 안전 검사기입니다.


## QuarkConfig


### `transformers.QuarkConfig` {#transformers.QuarkConfig}

```python
class transformers.QuarkConfig(**kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L1749)


## FourOverSixConfig


### `transformers.FourOverSixConfig` {#transformers.FourOverSixConfig}

```python
class transformers.FourOverSixConfig(
    activation_dtype: str | None = None,
    activation_scale_rule: str | None = None,
    dtype: str = 'nvfp4',
    gradient_dtype: str | None = None,
    gradient_scale_rule: str | None = None,
    keep_master_weights: bool = False,
    matmul_backend: str | None = None,
    output_dtype: str | None = 'bfloat16',
    quantize_backend: str | None = None,
    scale_rule: str = 'mse',
    weight_dtype: str | None = None,
    weight_scale_2d: bool = False,
    weight_scale_rule: str | None = None,
    module_config_overrides: dict[str, dict[str, Any]] | None = None,
    modules_to_not_convert: list[str] | None = ['lm_head'],
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L1869)

`fouroversix`를 사용한 양자화의 모든 옵션을 담은 래퍼 클래스입니다. 간단히 말해 Four Over Six는 16개의 FP4 값으로 이루어진 각 블록에서 가장 큰 값을 4 또는 6으로 적응적으로 스케일링하는 NVFP4 양자화의 변형입니다. 스케일 6을 선택하면 FP4 값의 전체 범위를 사용하지만, 스케일 4를 선택하면 양자화 오차가 더 균일하게 분포합니다. 자세한 내용은 원 논문을 참고하세요: https://arxiv.org/abs/2512.02010.

**매개변수:**

- **`activation_dtype`** (`str`, *선택*):

    활성화 텐서를 양자화할 때 사용할 데이터 타입입니다. 제공하지 않으면 `dtype`을 사용합니다.

- **`activation_scale_rule`** (`str`, *선택*):

    활성화 텐서의 블록에 대한 스케일을 선택할 때 사용할 스케일링 규칙입니다. 제공하지 않으면 `scale_rule`을 사용합니다.

- **`dtype`** (`str`, 기본값 "nvfp4", *선택*, 기본값 `"nvfp4"`):

    레이어의 가중치, 활성화, 텐서에 사용할 데이터 타입입니다. `"nvfp4"` 또는 `"mxfp4"`일 수 있습니다.

- **`gradient_dtype`** (`str`, *선택*):

    그래디언트 텐서를 양자화할 때 사용할 데이터 타입입니다. 제공하지 않으면 `dtype`을 사용합니다.

- **`gradient_scale_rule`** (`str`, *선택*):

    그래디언트 텐서의 블록에 대한 스케일을 선택할 때 사용할 스케일링 규칙입니다. 제공하지 않으면 `scale_rule`을 사용합니다.

- **`keep_master_weights`** (`bool`, 기본값 False, *선택*, 기본값 `False`):

    마스터 가중치를 유지할지 여부입니다. `True`이면 고정밀도 가중치를 항상 유지하고 순전파마다 가중치를 온라인으로 양자화합니다. 양자화된 학습에 유용합니다.

- **`matmul_backend`** (`str`, *선택*):

    행렬 곱셈에 사용할 백엔드입니다. `"cutlass"` 또는 `"pytorch"`일 수 있습니다. 제공하지 않으면 사용할 수 있는 경우 CUTLASS를, 그렇지 않으면 PyTorch를 사용합니다.

- **`output_dtype`** (`str`, *선택*, 기본값 `"bfloat16"`):

    레이어 출력에 사용할 데이터 타입입니다. `"bfloat16"` 또는 `"float16"`일 수 있습니다.

- **`quantize_backend`** (`str`, *선택*):

    양자화에 사용할 백엔드입니다. `"cuda"`, `"triton"` 또는 `"pytorch"`일 수 있습니다. 제공하지 않으면 사용자 환경과 각 백엔드가 지원하는 옵션을 바탕으로 가장 빠른 백엔드를 선택합니다. 일반적으로 추론에는 `"cuda"`, 학습에는 `"triton"`, CUDA가 아닌 장치에는 `"pytorch"`를 사용합니다.

- **`scale_rule`** (`str`, 기본값 "mse", *선택*, 기본값 `"mse"`):

    블록 스케일을 선택할 때 사용할 규칙입니다. Four Over Six에는 `"mse"`, `"mae"` 또는 `"abs_max"`, 기본 NVFP4 양자화에는 `"static_6"`, 모든 블록을 최댓값 4로 스케일링하려면 `"static_4"`를 사용할 수 있습니다.

- **`weight_dtype`** (`str`, *선택*):

    가중치 텐서를 양자화할 때 사용할 데이터 타입입니다. 제공하지 않으면 `dtype`을 사용합니다.

- **`weight_scale_2d`** (`bool`, 기본값 False, *선택*, 기본값 `False`):

    가중치 텐서에 대한 스케일 계수를 2D 블록 단위로 계산할지 여부입니다. 학습 중에 수행해야 합니다.

- **`weight_scale_rule`** (`str`, *선택*):

    가중치 텐서의 블록에 대한 스케일을 선택할 때 사용할 스케일링 규칙입니다. 제공하지 않으면 `scale_rule`을 사용합니다.

- **`module_config_overrides`** (`dict[str, dict[str, Any]]`, *선택*):

    모듈별 설정 재정의의 딕셔너리입니다. 키는 모듈 이름이어야 하고, 값은 해당 모듈의 양자화 설정을 담은 딕셔너리여야 합니다. 특정 모듈의 기본 설정을 재정의하는 데 사용할 수 있습니다.

- **`modules_to_not_convert`** (`list[str]`, *선택*, 기본값 `['lm_head']`):

    양자화에서 제외할 모듈의 리스트입니다. 기본적으로 `lm_head`가 제외됩니다.


## FPQuantConfig


### `transformers.FPQuantConfig` {#transformers.FPQuantConfig}

```python
class transformers.FPQuantConfig(
    forward_dtype: str = 'nvfp4',
    forward_method: str = 'abs_max',
    backward_dtype: str = 'bf16',
    store_master_weights: bool = False,
    hadamard_group_size: int | None = None,
    pseudoquantization: bool = False,
    transform_init: str = 'hadamard',
    modules_to_not_convert: list[str] | None = None,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L1371)

FPQuantConfig는 FPQuant 방법을 사용한 양자화의 설정 클래스입니다.

**매개변수:**

- **`forward_dtype`** (`str`, *선택*, 기본값 `"nvfp4"`):

    순전파에 사용할 dtype입니다.

- **`forward_method`** (`str`, *선택*, 기본값 `"abs_max"`):

    순전파에 사용할 스케일링입니다. `"abs_max"` 또는 `"quest"`일 수 있습니다. PTQ에는 `"abs_max"`가, QAT에는 `"quest"`가 더 좋습니다.

- **`backward_dtype`** (`str`, *선택*, 기본값 `"bf16"`):

    역전파에 사용할 dtype입니다.

- **`store_master_weights`** (`bool`, *선택*, 기본값 `False`):

    마스터 가중치를 저장할지 여부입니다. 레이어 가중치에 대한 QAT에 필요합니다.

- **`hadamard_group_size`** (`int`, *선택*):

    양자화 전 아다마르 변환의 그룹 크기입니다. `"quest"`의 경우 MXFP4 그룹 크기(32)와 일치합니다. `None`이면 `"nvfp4"`에는 16, `"mxfp4"`에는 32로 설정됩니다.

- **`pseudoquantization`** (`bool`, *선택*, 기본값 `False`):

    Triton 기반 의사 양자화를 사용할지 여부입니다. Blackwell이 아닌 GPU에서는 필수입니다. 속도는 전혀 향상되지 않습니다. 디버깅용입니다.

- **`transform_init`** (`str`, *선택*, 기본값 `"hadamard"`):

    전처리 행렬을 초기화하는 방법입니다. `"hadamard"`, `"identity"` 또는 `"gsr"`일 수 있습니다.

- **`modules_to_not_convert`** (`list`, *선택*):

    양자화하지 않을 모듈의 리스트로, 일부 모듈을 명시적으로 원래 정밀도로 남겨 두어야 하는 모델을 양자화할 때 유용합니다.

#### `post_init` {#transformers.FPQuantConfig.post_init}

```python
post_init()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L1418)

인수가 올바른지 확인하는 안전 검사기로, 일부 NoneType 인수를 기본값으로 바꾸기도 합니다.


## AutoRoundConfig


### `transformers.AutoRoundConfig` {#transformers.AutoRoundConfig}

```python
class transformers.AutoRoundConfig(
    bits: int = 4,
    group_size: int = 128,
    sym: bool = True,
    backend: str = 'auto',
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L208)

AutoRound 양자화를 사용해 불러온 모델에서 활용할 수 있는 모든 어트리뷰트와 기능에 대한 래퍼 클래스입니다.

**매개변수:**

- **`bits`** (`int`, *선택*, 기본값 4):

    양자화할 비트 수로, 지원되는 수는 (2, 3, 4, 5, 6, 7, 8)입니다.

- **`group_size`** (`int`, *선택*, 기본값 128):

    그룹 크기 값입니다.

- **`sym`** (`bool`, *선택*, 기본값 `True`):

    대칭 양자화인지 여부입니다.

- **`backend`** (`str`, *선택*, 기본값 `"auto"`):

    추론 백엔드입니다. 기본적으로 AutoRound는 장치, 양자화 설정, 설치된 라이브러리를 바탕으로 호환되는 백엔드를 선택합니다. 모든 백엔드 옵션은 [추론 백엔드 지정](https://github.com/intel/auto-round/blob/main/docs/step_by_step.md#specify-inference-backend)을 참고하세요.

#### `post_init` {#transformers.AutoRoundConfig.post_init}

```python
post_init()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L239)

인수가 올바른지 확인하는 안전 검사기입니다.


## SinqConfig


### `transformers.SinqConfig` {#transformers.SinqConfig}

```python
class transformers.SinqConfig(
    nbits: int = 4,
    group_size: int = 64,
    tiling_mode: str = '1D',
    method: str = 'sinq',
    modules_to_not_convert: list[str] | None = None,
    **kwargs: Any,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L1964)

SINQ / A-SINQ용 양자화 설정입니다.

다음에 전달합니다.

```python
AutoModel.from_pretrained(..., quantization_config=SinqConfig(...))
```

**매개변수:**

- **`nbits`** (`int`, 기본값 4):

    가중치의 양자화 비트 수입니다.

- **`group_size`** (`int`, 기본값 64):

    SINQ 가중치 양자화에 사용하는 그룹 크기입니다(8의 배수여야 함).

- **`tiling_mode`** (`str`, 기본값 "1D"):

    SINQ의 타일링 모드입니다(일반적으로 "1D", 백엔드에서 지원하면 "2D").

- **`method`** (`str`, 기본값 "sinq"):

    "sinq" – 보정이 필요 없는 가중치 전용 SINQ, "asinq" – A-SINQ(활성화 인식)로 Hugging Face에서는 지원하지 않습니다. 공식 SINQ 저장소를 참고하세요.

- **`modules_to_not_convert`** (`list[str]`, *선택*):

    전체 정밀도로 유지할 모듈 이름/접두사의 리스트입니다.

- **`**kwargs`**:

    추가 사용자 인수입니다(왕복 변환을 위해 `_extra_kwargs`에 보관).


## GgufConfig


### `transformers.GgufConfig` {#transformers.GgufConfig}

```python
class transformers.GgufConfig(
    gguf_file: str | None = None,
    dequantize: bool = False,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/quantization_config.py#L2087)

가중치를 GGUF 블록 상태로 둔 채 양자화된 GGUF 체크포인트를 불러옵니다.

**매개변수:**

- **`gguf_file`** (`str`, *선택*):

    가중치가 담긴 `.gguf` 파일의 경로입니다. `from_pretrained(..., gguf_file=...)`로 지정하면 자동으로 채워지므로 생략할 수 있습니다.

- **`dequantize`** (`bool`, *선택*, 기본값 `False`):

    대신 불러올 때 모든 가중치를 풀어 일반적인 밀집 모델로 만듭니다. 항상 올바르지만 메모리 절감 효과를 포기합니다. 파일의 양자화 유형에 사용할 수 있는 matmul 커널이 없을 때의 자동 대체 동작이기도 합니다.
