<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 설정

기본 클래스 [`PreTrainedConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration#transformers.PreTrainedConfig)는 로컬 파일이나 디렉터리에서, 또는 라이브러리가 제공하는 사전 학습된 모델 설정(HuggingFace의 AWS S3 저장소에서 내려받음)에서 설정을 불러오고 저장하는 공통 메서드를 구현합니다.

파생된 각 설정 클래스는 모델별 어트리뷰트를 구현합니다. 모든 설정 클래스에 있는 공통 어트리뷰트는 `hidden_size`, `num_attention_heads`, `num_hidden_layers`입니다. 텍스트 모델은 여기에 `vocab_size`를 추가로 구현합니다.

## PreTrainedConfig


### `transformers.PreTrainedConfig` {#transformers.PreTrainedConfig}

```python
class transformers.PreTrainedConfig(
    transformers_version: str | None = None,
    architectures: list[str] | None = None,
    output_hidden_states: bool | None = False,
    return_dict: bool | None = True,
    dtype: str | torch.dtype | None = None,
    chunk_size_feed_forward: int = 0,
    is_encoder_decoder: bool = False,
    id2label: dict[int, str] | dict[str, str] | None = None,
    label2id: dict[str, int] | dict[str, str] | None = None,
    problem_type: Literal['regression', 'single_label_classification', 'multi_label_classification'] | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/configuration_utils.py#L299)

모든 설정 클래스의 기본 클래스입니다. 모든 모델의 설정에 공통된 몇 가지 매개변수와 설정을 불러오고 내려받고 저장하는 메서드를 처리합니다.

!!! tip

    설정 파일은 디스크에서 불러오고 디스크에 저장할 수 있습니다. 설정 파일을 불러와 이 파일로 모델을 초기화해도 모델 가중치를 불러오지는 **않습니다**. 모델의 설정에만 영향을 줍니다.


클래스 어트리뷰트(파생 클래스가 재정의):

- **model_type** (`str`) -- 모델 유형의 식별자로, JSON 파일에 직렬화되며 [`AutoConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoConfig)에서 올바른 객체를 다시 만드는 데 사용합니다.
- **attribute_map** (`dict[str, str]`) -- 모델별 어트리뷰트 이름을 어트리뷰트의 표준 이름에 매핑하는 딕셔너리입니다.
- **base_model_tp_plan** (`dict[str, Any]`) -- 기본 모델 하위 모듈의 FQN을 `model.tensor_parallel`을 호출할 때 하위 모듈에 적용할 텐서 병렬 계획에 매핑하는 딕셔너리입니다.
- **base_model_fsdp_plan** (`dict[Any, str]`) -- 기본 모델의 하위 모듈을 FSDP2 샤딩 전략(예: `"free_full_weight"` / `"keep_full_weight"`)에 매핑하는 딕셔너리입니다. 키는 와일드카드 모듈 경로(예: `"layers.*"`)이거나 경로의 튜플(단일 `fully_shard` 호출로 묶임)일 수 있습니다.
- **base_model_pp_plan** (`dict[str, tuple[list[str]]]`) -- 기본 모델의 자식 모듈을, 사용자가 자식 모듈을 알맞은 장치에 배치할 수 있게 하는 파이프라인 병렬 계획에 매핑하는 딕셔너리입니다.

공통 어트리뷰트(모든 서브클래스에 있음):

- **vocab_size** (`int`) -- 어휘의 토큰 수로, 임베딩 행렬의 첫 번째 차원이기도 합니다(ViT처럼 텍스트 모달리티가 없는 모델에는 이 어트리뷰트가 없을 수 있음).
- **hidden_size** (`int`) -- 모델의 은닉 크기입니다.
- **num_attention_heads** (`int`) -- 모델의 멀티 헤드 어텐션 레이어에서 사용하는 어텐션 헤드 수입니다.
- **num_hidden_layers** (`int`) -- 모델의 블록 수입니다.

!!! warning

    모델 설정에서 시퀀스 생성 매개변수를 설정하는 것은 사용 중단되었습니다. 하위 호환성을 위해 일부 매개변수는 여전히 불러올 수 있지만, 덮어쓰려고 하면 예외가 발생합니다. 이러한 매개변수는 [~transformers.GenerationConfig]에서 설정해야 합니다. 개별 매개변수에 대한 자세한 내용은 [~transformers.GenerationConfig] 문서를 확인하세요.


**매개변수:**

- **`name_or_path`** (`str`, *선택*, 기본값 `""`):

    설정을 [`PreTrainedModel.from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained) 메서드로 생성한 경우 `pretrained_model_name_or_path`로 전달된 문자열을 저장합니다.

- **`output_hidden_states`** (`bool`, *선택*, 기본값 `False`):

    모델이 모든 은닉 상태를 반환해야 하는지 여부입니다.

- **`output_attentions`** (`bool`, *선택*, 기본값 `False`):

    모델이 모든 어텐션을 반환해야 하는지 여부입니다.

- **`return_dict`** (`bool`, *선택*, 기본값 `True`):

    모델이 일반 튜플 대신 [`ModelOutput`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/output#transformers.utils.ModelOutput)을 반환해야 하는지 여부입니다.

- **`is_encoder_decoder`** (`bool`, *선택*, 기본값 `False`):

    모델을 인코더/디코더로 사용하는지 여부입니다.

- **`chunk_size_feed_forward`** (`int`, *선택*, 기본값 `0`):

    잔차 어텐션 블록에 있는 모든 피드포워드 레이어의 청크 크기입니다. 청크 크기 `0`은 피드포워드 레이어를 청크로 나누지 않는다는 뜻입니다. 청크 크기 n은 피드포워드 레이어가 한 번에 `n` < sequence_length개의 임베딩을 처리한다는 뜻입니다. 피드포워드 청킹에 대한 자세한 내용은 [피드포워드 청킹은 어떻게 작동하나요?](../glossary.md#feed-forward-chunking)를 참고하세요.

- **`per_layer_config`** (`dict[int | str, dict[str, Any]]`, *선택*):

    레이어 인덱스에서 설정 어트리뷰트 재정의로의 희소 매핑입니다. 각 키는 레이어 인덱스이고, 각 값에는 해당 레이어에서 전역 설정과 다른 어트리뷰트가 담깁니다.

- **`tie_last_hidden_states`** (`bool`, *선택*):

    `hidden_states[-1]`이 최종 정규화 이전의 은닉 상태가 아니라 최종 정규화 이후의 `last_hidden_state`여야 하는지 여부입니다. 설정하지 않으면 모델에 내장된 기본값을 사용합니다.

> 파인튜닝 작업용 매개변수

- **`architectures`** (`list[str]`, *선택*):

    모델의 사전 학습된 가중치와 함께 사용할 수 있는 모델 아키텍처입니다.

- **`id2label`** (`dict[int, str]`, *선택*):

    인덱스(예: 예측 인덱스 또는 목표 인덱스)에서 레이블로의 매핑입니다.

- **`label2id`** (`dict[str, int]`, *선택*):

    모델의 레이블에서 인덱스로의 매핑입니다.

- **`num_labels`** (`int`, *선택*):

    모델에 추가되는 마지막 레이어에서 사용할 레이블 수로, 일반적으로 분류 작업에 사용합니다.

- **`problem_type`** (`str`, *선택*):

    `XxxForSequenceClassification` 모델의 문제 유형입니다. `"regression"`, `"single_label_classification"`, `"multi_label_classification"` 중 하나일 수 있습니다.

> PyTorch 전용 매개변수

- **`dtype`** (`str`, *선택*):

    가중치의 `dtype`입니다. 이 어트리뷰트를 사용하면 기본이 아닌 `dtype`(보통 `float32`)으로 모델을 초기화할 수 있어 저장 공간을 최적으로 할당할 수 있습니다. 예를 들어 저장된 모델이 `float16`이면, `float16` 가중치를 불러오는 데 필요한 최소한의 메모리로 다시 불러오는 것이 이상적입니다.

#### `push_to_hub` {#transformers.PreTrainedConfig.push_to_hub}

```python
push_to_hub(
    repo_id: str,
    *,
    commit_message: str | None = None,
    commit_description: str | None = None,
    private: bool | None = None,
    token: bool | str | None = None,
    revision: str | None = None,
    create_pr: bool = False,
    max_shard_size: int | str | None = '50GB',
    tags: list[str] | None = None,
) -> str
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/hub.py#L822)

설정 파일을 🤗 모델 허브에 업로드합니다.

**매개변수:**

- **`repo_id`** (`str`):

    설정을 푸시할 저장소의 이름입니다. 특정 조직에 푸시할 때는 조직 이름을 포함해야 합니다.

- **`commit_message`** (`str`, *선택*):

    푸시할 때 사용할 커밋 메시지입니다. 기본값은 `"Upload config"`입니다.

- **`commit_description`** (`str`, *선택*):

    생성될 커밋의 설명입니다.

- **`private`** (`bool`, *선택*):

    저장소를 비공개로 만들지 여부입니다. `None`(기본값)이면 조직의 기본 설정이 비공개가 아닌 한 저장소는 공개됩니다. 저장소가 이미 있으면 이 값은 무시됩니다.

- **`token`** (`bool` 또는 `str`, *선택*):

    원격 파일에 HTTP 베어러 인증으로 사용할 토큰입니다. `True`(기본값)이면 `hf auth login`을 실행할 때 생성된 토큰(`~/.huggingface`에 저장됨)을 사용합니다.

- **`revision`** (`str`, *선택*):

    업로드한 파일을 푸시할 브랜치입니다.

- **`create_pr`** (`bool`, *선택*, 기본값 `False`):

    업로드한 파일로 PR을 생성할지, 아니면 직접 커밋할지 여부입니다.

- **`max_shard_size`** (`int` 또는 `str`, *선택*, 기본값 `"50GB"`):

    모델에만 적용됩니다. 샤딩하기 전 체크포인트의 최대 크기입니다. 그러면 각 체크포인트 샤드는 이 크기보다 작아집니다. 문자열로 표현할 때는 숫자 뒤에 단위를 붙여야 합니다(예: `"5MB"`).

- **`tags`** (`list[str]`, *선택*):

    허브에 푸시할 태그의 리스트입니다.

**예제:**

```python
from transformers import AutoConfig

config = AutoConfig.from_pretrained("google-bert/bert-base-cased")

# Push the config to your namespace with the name "my-finetuned-bert".
config.push_to_hub("my-finetuned-bert")

# Push the config to an organization with the name "my-finetuned-bert".
config.push_to_hub("huggingface/my-finetuned-bert")
```

#### `sub_configs` {#transformers.PreTrainedConfig.sub_configs}

```python
sub_configs()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/configuration_utils.py#L551)

하위 호환을 위한 `ClassVar`로, 이제 더 세분화된 `sub_configs_defaults`로 대체되었습니다.

#### `validate_architecture` {#transformers.PreTrainedConfig.validate_architecture}

```python
validate_architecture()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/configuration_utils.py#L676)

`@strict` 기반 검증의 일부입니다. 설정의 아키텍처를 검증합니다.

#### `validate_token_ids` {#transformers.PreTrainedConfig.validate_token_ids}

```python
validate_token_ids()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/configuration_utils.py#L693)

`@strict` 기반 검증의 일부입니다. 특수 토큰의 내용을 검증합니다.

#### `validate_layer_type` {#transformers.PreTrainedConfig.validate_layer_type}

```python
validate_layer_type()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/configuration_utils.py#L709)

`mlp_layer_types`와 `layer_types`가 올바르게 정의되었는지 확인합니다.

#### `save_pretrained` {#transformers.PreTrainedConfig.save_pretrained}

```python
save_pretrained(save_directory: str | os.PathLike, push_to_hub: bool = False, **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/configuration_utils.py#L741)

설정 객체를 `save_directory` 디렉터리에 저장해 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration#transformers.PreTrainedConfig.from_pretrained) 클래스 메서드로 다시 불러올 수 있게 합니다.

**매개변수:**

- **`save_directory`** (`str` 또는 `os.PathLike`):

    설정 JSON 파일을 저장할 디렉터리입니다(없으면 생성됩니다).

- **`push_to_hub`** (`bool`, *선택*, 기본값 `False`):

    저장한 뒤 모델을 Hugging Face 모델 허브에 푸시할지 여부입니다. `repo_id`로 푸시할 저장소를 지정할 수 있습니다(기본값은 사용자 네임스페이스의 `save_directory` 이름입니다).

- **`kwargs`** (`dict[str, Any]`, *선택*):

    [`push_to_hub`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.utils.PushToHubMixin.push_to_hub) 메서드에 전달되는 추가 키워드 인수입니다.

#### `from_pretrained` {#transformers.PreTrainedConfig.from_pretrained}

```python
from_pretrained(
    pretrained_model_name_or_path: str | os.PathLike,
    cache_dir: str | os.PathLike | None = None,
    force_download: bool = False,
    local_files_only: bool = False,
    token: str | bool | None = None,
    revision: str = 'main',
    **kwargs,
) -> SpecificPreTrainedConfigType
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/configuration_utils.py#L804)

사전 학습된 모델 설정에서 [`PreTrainedConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration#transformers.PreTrainedConfig)(또는 파생 클래스)의 인스턴스를 생성합니다.

**매개변수:**

- **`pretrained_model_name_or_path`** (`str` 또는 `os.PathLike`):

    다음 중 하나일 수 있습니다.

    - 문자열: huggingface.co의 모델 저장소에 호스팅된 사전 학습된 모델 설정의 *모델 id*.
    - [`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration#transformers.PreTrainedConfig.save_pretrained) 메서드로 저장한 설정 파일이 들어 있는 *디렉터리* 경로. 예: `./my_model_directory/`.
    - 저장된 설정 JSON *파일*의 경로. 예: `./my_model_directory/configuration.json`.

- **`cache_dir`** (`str` 또는 `os.PathLike`, *선택*):

    표준 캐시를 사용하지 않을 경우, 내려받은 사전 학습된 모델의 설정을 캐시할 디렉터리 경로입니다.

- **`force_download`** (`bool`, *선택*, 기본값 `False`):

    설정 파일을 강제로 (다시) 내려받아 캐시된 버전이 있으면 덮어쓸지 여부입니다.

- **`proxies`** (`dict[str, str]`, *선택*):

    프로토콜 또는 엔드포인트별로 사용할 프록시 서버의 딕셔너리입니다. 예: `{'http': 'foo.bar:3128', 'http://hostname': 'foo.bar:4012'}.` 프록시는 요청마다 사용됩니다.

- **`token`** (`str` 또는 `bool`, *선택*):

    원격 파일에 HTTP 베어러 인증으로 사용할 토큰입니다. `True`이거나 지정하지 않으면 `hf auth login`을 실행할 때 생성된 토큰(`~/.huggingface`에 저장됨)을 사용합니다.

- **`revision`** (`str`, *선택*, 기본값 `"main"`):

    사용할 특정 모델 버전입니다. 브랜치 이름, 태그 이름 또는 커밋 id일 수 있습니다. huggingface.co에서는 모델과 기타 아티팩트를 git 기반 시스템으로 저장하므로 `revision`은 git이 허용하는 어떤 식별자든 될 수 있습니다.

    !!! tip

        허브에 올린 풀 리퀘스트를 테스트하려면 `revision="refs/pr/<pr_number>"`를 전달하면 됩니다.


- **`return_unused_kwargs`** (`bool`, *선택*, 기본값 `False`):

    `False`이면 이 함수는 최종 설정 객체만 반환합니다.

    `True`이면 `Tuple(config, unused_kwargs)`를 반환합니다. 여기서 *unused_kwargs*는 키가 설정 어트리뷰트가 아닌 키/값 쌍, 즉 `kwargs` 중 `config`를 업데이트하는 데 사용되지 않아 무시되는 부분으로 이루어진 딕셔너리입니다.

- **`subfolder`** (`str`, *선택*, 기본값 `""`):

    관련 파일이 huggingface.co 모델 저장소의 하위 폴더에 있는 경우 여기에 폴더 이름을 지정할 수 있습니다.

- **`kwargs`** (`dict[str, Any]`, *선택*):

    kwargs에서 키가 설정 어트리뷰트인 값은 불러온 값을 재정의하는 데 사용됩니다. 키가 설정 어트리뷰트가 *아닌* 키/값 쌍의 동작은 `return_unused_kwargs` 키워드 매개변수로 제어합니다.

**반환값:** [`PreTrainedConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration#transformers.PreTrainedConfig)

이 사전 학습된 모델에서 인스턴스화한 설정 객체.

**예제:**

```python
# We can't instantiate directly the base class *PreTrainedConfig* so let's show the examples on a
# derived class: BertConfig
config = BertConfig.from_pretrained(
    "google-bert/bert-base-uncased"
)  # Download configuration from huggingface.co and cache.
config = BertConfig.from_pretrained(
    "./test/saved_model/"
)  # E.g. config (or model) was saved using *save_pretrained('./test/saved_model/')*
config = BertConfig.from_pretrained("./test/saved_model/my_configuration.json")
config = BertConfig.from_pretrained("google-bert/bert-base-uncased", output_attentions=True, foo=False)
assert config.output_attentions == True
config, unused_kwargs = BertConfig.from_pretrained(
    "google-bert/bert-base-uncased", output_attentions=True, foo=False, return_unused_kwargs=True
)
assert config.output_attentions == True
assert unused_kwargs == {"foo": False}
```

#### `get_config_dict` {#transformers.PreTrainedConfig.get_config_dict}

```python
get_config_dict(
    pretrained_model_name_or_path: str | os.PathLike,
    **kwargs,
) -> tuple[dict[str, Any], dict[str, Any]]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/configuration_utils.py#L916)

`pretrained_model_name_or_path`에서 매개변수 딕셔너리를 구합니다. 이 딕셔너리는 `from_dict`로 [`PreTrainedConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration#transformers.PreTrainedConfig)를 인스턴스화하는 데 사용합니다.

**매개변수:**

- **`pretrained_model_name_or_path`** (`str` 또는 `os.PathLike`):

    매개변수 딕셔너리를 가져올 사전 학습된 체크포인트의 식별자입니다.

**반환값:** `tuple[Dict, Dict]`

설정 객체를 인스턴스화하는 데 사용할 딕셔너리(들).

#### `from_dict` {#transformers.PreTrainedConfig.from_dict}

```python
from_dict(config_dict: dict[str, Any], **kwargs) -> SpecificPreTrainedConfigType
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/configuration_utils.py#L1061)

파이썬 매개변수 딕셔너리에서 [`PreTrainedConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration#transformers.PreTrainedConfig)를 인스턴스화합니다.

**매개변수:**

- **`config_dict`** (`dict[str, Any]`):

    설정 객체를 인스턴스화하는 데 사용할 딕셔너리입니다. 이러한 딕셔너리는 [`get_config_dict`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration#transformers.PreTrainedConfig.get_config_dict) 메서드를 활용해 사전 학습된 체크포인트에서 가져올 수 있습니다.

- **`kwargs`** (`dict[str, Any]`):

    설정 객체를 초기화할 추가 매개변수입니다.

**반환값:** [`PreTrainedConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration#transformers.PreTrainedConfig)

해당 매개변수로 인스턴스화한 설정 객체.

#### `from_json_file` {#transformers.PreTrainedConfig.from_json_file}

```python
from_json_file(json_file: str | os.PathLike) -> SpecificPreTrainedConfigType
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/configuration_utils.py#L1122)

매개변수 JSON 파일의 경로에서 [`PreTrainedConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration#transformers.PreTrainedConfig)를 인스턴스화합니다.

**매개변수:**

- **`json_file`** (`str` 또는 `os.PathLike`):

    매개변수가 들어 있는 JSON 파일의 경로입니다.

**반환값:** [`PreTrainedConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration#transformers.PreTrainedConfig)

해당 JSON 파일에서 인스턴스화한 설정 객체.

#### `to_diff_dict` {#transformers.PreTrainedConfig.to_diff_dict}

```python
to_diff_dict() -> dict[str, Any]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/configuration_utils.py#L1205)

가독성을 높이기 위해 기본 설정 어트리뷰트에 해당하는 모든 어트리뷰트를 설정에서 제거하되, 클래스의 `config` 어트리뷰트는 항상 유지합니다. 파이썬 딕셔너리로 직렬화합니다.

**반환값:** `dict[str, Any]`

이 설정 인스턴스를 구성하는 모든 어트리뷰트의 딕셔너리.

#### `to_dict` {#transformers.PreTrainedConfig.to_dict}

```python
to_dict() -> dict[str, Any]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/configuration_utils.py#L1267)

이 인스턴스를 파이썬 딕셔너리로 직렬화합니다.

**반환값:** `dict[str, Any]`

이 설정 인스턴스를 구성하는 모든 어트리뷰트의 딕셔너리.

#### `to_json_string` {#transformers.PreTrainedConfig.to_json_string}

```python
to_json_string(use_diff: bool = True) -> str
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/configuration_utils.py#L1317)

이 인스턴스를 JSON 문자열로 직렬화합니다.

**매개변수:**

- **`use_diff`** (`bool`, *선택*, 기본값 `True`):

    `True`로 설정하면 설정 인스턴스와 기본 `PreTrainedConfig()`의 차이만 JSON 문자열로 직렬화합니다.

**반환값:** `str`

이 설정 인스턴스를 구성하는 모든 어트리뷰트가 JSON 형식으로 담긴 문자열.

#### `to_json_file` {#transformers.PreTrainedConfig.to_json_file}

```python
to_json_file(json_file_path: str | os.PathLike, use_diff: bool = True)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/configuration_utils.py#L1339)

이 인스턴스를 JSON 파일에 저장합니다.

**매개변수:**

- **`json_file_path`** (`str` 또는 `os.PathLike`):

    이 설정 인스턴스의 매개변수를 저장할 JSON 파일의 경로입니다.

- **`use_diff`** (`bool`, *선택*, 기본값 `True`):

    `True`로 설정하면 설정 인스턴스와 기본 `PreTrainedConfig()`의 차이만 JSON 파일로 직렬화합니다.

#### `update` {#transformers.PreTrainedConfig.update}

```python
update(config_dict: dict[str, Any])
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/configuration_utils.py#L1353)

이 클래스의 어트리뷰트를 `config_dict`의 어트리뷰트로 업데이트합니다.

**매개변수:**

- **`config_dict`** (`dict[str, Any]`):

    이 클래스에서 업데이트할 어트리뷰트의 딕셔너리입니다.

#### `update_from_string` {#transformers.PreTrainedConfig.update_from_string}

```python
update_from_string(update_str: str)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/configuration_utils.py#L1363)

이 클래스의 어트리뷰트를 `update_str`의 어트리뷰트로 업데이트합니다.

기대하는 형식은 정수, 부동소수점, 문자열은 그대로이며, 불리언에는 `true` 또는 `false`를 사용합니다. 예: "n_embd=10,resid_pdrop=0.2,scale_attn_weights=false,summary_type=cls_index"

변경할 키는 설정 객체에 이미 존재해야 합니다.

**매개변수:**

- **`update_str`** (`str`):

    이 클래스에서 업데이트할 어트리뷰트가 담긴 문자열입니다.

#### `dict_dtype_to_str` {#transformers.PreTrainedConfig.dict_dtype_to_str}

```python
dict_dtype_to_str(d: dict[str, Any]) -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/configuration_utils.py#L1401)

전달된 딕셔너리와 그 안에 중첩된 딕셔너리에 *dtype* 키가 있는지 확인하고, None이 아니면 torch.dtype을 타입만 나타내는 문자열로 변환합니다. 예를 들어 `torch.float32`는 *"float32"* 문자열로 변환되어 json 형식으로 저장할 수 있습니다.

#### `register_for_auto_class` {#transformers.PreTrainedConfig.register_for_auto_class}

```python
register_for_auto_class(auto_class='AutoConfig')
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/configuration_utils.py#L1447)

이 클래스를 지정한 자동 클래스에 등록합니다. 라이브러리에 있는 설정은 이미 `AutoConfig`에 매핑되어 있으므로 사용자 정의 설정에만 사용해야 합니다.

**매개변수:**

- **`auto_class`** (`str` 또는 `type`, *선택*, 기본값 `"AutoConfig"`):

    이 새 설정을 등록할 자동 클래스입니다.

#### `is_remote_code` {#transformers.PreTrainedConfig.is_remote_code}

```python
is_remote_code() -> bool
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/configuration_utils.py#L1469)

현재 설정이 사용자 정의 코드인지, 즉 허브에서 불러온 코드이거나 방금 `register_for_auto_class`로 등록한 클래스인지 반환합니다.

#### `is_custom_code` {#transformers.PreTrainedConfig.is_custom_code}

```python
is_custom_code() -> bool
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/configuration_utils.py#L1475)

현재 설정이 사용자 정의 코드인지, 즉 허브에서 불러온 코드이거나 사용자별 모듈/세션에 정의된 코드인지 반환합니다.

#### `default_config_fields` {#transformers.PreTrainedConfig.default_config_fields}

```python
default_config_fields()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/configuration_utils.py#L1481)

데이터클래스에서 주석이 달린 각 필드의 기본값을 가져오며, diff-dict를 저장하는 데 사용합니다. v4에서 사용자 정의 `__init__`으로 생성된 설정의 경우 빈 딕셔너리를 반환하므로 `self.__dict__`의 모든 키를 저장합니다. 더 새로운 설정의 경우 `__post_init__`이 아니라 필드로 기본값이 선언된 키를 반환하므로, 직렬화된 json 파일에서 이러한 특정 필드만 걸러냅니다.

#### `get_text_config` {#transformers.PreTrainedConfig.get_text_config}

```python
get_text_config(decoder=None, encoder=None) -> PreTrainedConfig
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/configuration_utils.py#L1525)

모델의 텍스트 입력(인코더) 또는 텍스트 출력(디코더)과 관련된 텍스트 설정을 반환합니다. `decoder`와 `encoder` 입력 인수를 사용해 모델의 어느 쪽에 관심이 있는지 지정할 수 있으며, 이는 텍스트 입력 모달리티와 출력 모달리티가 모두 있는 모델에서 유용합니다.

이 메서드를 사용하면 다음 세 가지 결과가 나올 수 있습니다.

1. 대부분의 모델에서는 원래 설정 인스턴스 자체를 반환합니다.
2. 더 새로운(2024년 이후) 복합 모델에서는 유효한 이름 집합 아래에 중첩된 설정의 텍스트 섹션을 반환합니다.
3. 더 오래된(2023년 이전) 복합 모델에서는 `encoder=True`일 때 디코더 전용 매개변수를 버리고, 그 반대의 경우도 마찬가지입니다.

**매개변수:**

- **`decoder`** (`Optional[bool]`, *선택*):

    `True`로 설정하면 디코더 설정 이름만 검색합니다.

- **`encoder`** (`Optional[bool]`, *선택*):

    `True`로 설정하면 인코더 설정 이름만 검색합니다.

#### `get_mtp_config` {#transformers.PreTrainedConfig.get_mtp_config}

```python
get_mtp_config() -> PreTrainedConfig
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/configuration_utils.py#L1602)

MTP 모델을 생성하는 데 사용할 mtp 텍스트 설정을 반환합니다. MTP 레이어는 메인 모델과 같은 클래스를 인스턴스화해 생성하므로, 올바른 mtp 레이어를 생성하고 레이어의 인덱싱 문제를 피하려면 `layer_types`나 `mtp_layer_types` 같은 설정의 인덱스별 프로퍼티를 덮어써야 합니다(MTP 레이어는 레이어 인덱싱을 0부터 다시 시작하기 때문).
