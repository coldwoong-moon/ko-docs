<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/peft | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# PEFT

[`PeftAdapterMixin`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/peft#transformers.integrations.PeftAdapterMixin)은 Transformers에서 어댑터를 관리하기 위해 [PEFT](https://huggingface.co/docs/peft/index) 라이브러리의 함수를 제공합니다. 이 믹스인은 프롬프트 학습이 아닌 모든 PEFT 방법(LoRA, IA3, AdaLoRA 등)을 지원합니다. 프리픽스 튜닝 방법(프롬프트 튜닝, 프롬프트 학습)은 torch 모듈에 주입할 수 없으므로 지원하지 않습니다.


## `transformers.integrations.PeftAdapterMixin` {#transformers.integrations.PeftAdapterMixin}

```python
class transformers.integrations.PeftAdapterMixin()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/integrations/peft.py#L57)

PEFT 라이브러리에서 지원하는 어댑터 가중치를 불러오고 사용하는 모든 함수를 담은 클래스입니다. 어댑터와 이를 트랜스포머 기반 모델에 주입하는 방법에 대한 자세한 내용은 PEFT 라이브러리 문서를 확인하세요. https://huggingface.co/docs/peft/index

현재 지원하는 PEFT 방법은 프롬프트 학습이 아닌 모든 방법(LoRA, IA³ 등)입니다. 프롬프트 튜닝, 프롬프트 학습 같은 다른 PEFT 모델은 어댑터를 torch 모듈에 "주입"할 수 없으므로 범위에 포함되지 않습니다. 이러한 방법을 사용하려면 PEFT 라이브러리의 사용 가이드를 참고하세요.

올바른 PEFT 버전(>= 0.20.0)이 설치되어 있으면 이 믹스인으로 다음을 할 수 있습니다.

- 로컬 경로 또는 원격 허브 저장소에 저장된 어댑터를 불러와 모델에 주입
- 모델에 새 어댑터를 연결하고 Trainer로 또는 직접 학습
- 여러 어댑터를 연결하고 반복적으로 활성화/비활성화
- 모델의 모든 어댑터 활성화/비활성화
- 활성 어댑터의 `state_dict` 가져오기

### `load_adapter` {#transformers.integrations.PeftAdapterMixin.load_adapter}

```python
load_adapter(
    peft_model_id: str | None = None,
    adapter_name: str | None = None,
    peft_config: dict[str, Any] | None = None,
    adapter_state_dict: dict[str, 'torch.Tensor'] | None = None,
    low_cpu_mem_usage: bool = False,
    is_trainable: bool = False,
    hotswap: bool | Literal['auto'] = 'auto',
    local_files_only: bool = False,
    adapter_kwargs: dict[str, Any] | None = None,
    load_config: Optional['LoadStateDictConfig'] = None,
    **kwargs,
) -> 'LoadStateDictInfo'
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/integrations/peft.py#L80)

파일 또는 원격 허브 폴더에서 어댑터 가중치를 불러옵니다. 어댑터와 PEFT 방법에 익숙하지 않다면 PEFT 공식 문서에서 자세히 알아보시기 바랍니다. https://huggingface.co/docs/peft

어댑터 가중치를 불러오려면 PEFT가 백엔드로 설치되어 있어야 합니다.

**매개변수:**

- **`peft_model_id`** (`str`, *선택*):

    허브에서 찾을 모델의 식별자이거나, 저장된 어댑터 설정 파일과 어댑터 가중치의 로컬 경로입니다.

- **`adapter_name`** (`str`, *선택*):

    사용할 어댑터 이름입니다. 설정하지 않으면 "default"라는 이름을 사용합니다.

- **`load_config`** (`LoadStateDictConfig`, *선택*):

    어댑터 가중치를 가져올 때 재사용할 불러오기 설정으로, 보통 `from_pretrained`에서 옵니다.

- **`kwargs`** (`dict[str, Any]`, *선택*):

    키워드 인수로 전달되는 추가 `LoadStateDictConfig` 필드입니다.

- **`peft_config`** (`dict[str, Any]`, *선택*):

    추가할 어댑터의 설정입니다. 지원하는 어댑터는 프롬프트 학습이 아닌 모든 설정(LoRA, IA³ 등)입니다. 이 인수는 사용자가 PEFT 상태 딕셔너리를 직접 전달하는 경우에 사용합니다.

- **`adapter_state_dict`** (`dict[str, torch.Tensor]`, *선택*):

    불러올 어댑터의 상태 딕셔너리입니다. 이 인수는 사용자가 PEFT 상태 딕셔너리를 직접 전달하는 경우에 사용합니다.

- **`low_cpu_mem_usage`** (`bool`, *선택*, 기본값 `False`):

    PEFT 어댑터를 불러오는 동안 메모리 사용량을 줄입니다. 불러오기 속도도 빨라집니다.

- **`is_trainable`** (`bool`, *선택*, 기본값 `False`):

    어댑터를 학습할 수 있게 할지 여부입니다. `False`이면 어댑터가 고정되며 추론에만 사용할 수 있습니다.

- **`hotswap`**:

    (`"auto"` 또는 `bool`, *선택*, 기본값 `"auto"`) 기존 (LoRA) 어댑터를 새로 불러온 어댑터로 제자리에서 교체할지 여부입니다. 즉 추가 어댑터를 불러오는 대신 기존 어댑터 가중치를 새 어댑터의 가중치로 바꿉니다. 더 빠르고 메모리 효율적일 수 있습니다. 하지만 핫스와핑의 주된 장점은 모델이 torch.compile로 컴파일된 경우 새 어댑터를 불러와도 모델을 다시 컴파일할 필요가 없다는 것입니다. 핫스와핑을 사용할 때 전달하는 `adapter_name`은 이미 불러온 어댑터의 이름이어야 합니다.

    새 어댑터와 이전 어댑터의 랭크 및/또는 LoRA 알파(즉 스케일링)가 다르면 어댑터를 불러오기 전에 추가 메서드를 호출해야 합니다.

    ```py
    model = AutoModel.from_pretrained(...)
    max_rank = ...  # the highest rank among all LoRAs that you want to load
    # call *before* compiling and loading the LoRA adapter
    model.enable_peft_hotswap(target_rank=max_rank)
    model.load_adapter(file_name_1, adapter_name="default")
    # optionally compile the model now
    model = torch.compile(model, ...)
    output_1 = model(...)
    # now you can hotswap the 2nd adapter, use the same name as for the 1st
    # hotswap is activated by default since enable_peft_hotswap was called
    model.load_adapter(file_name_2, adapter_name="default")
    output_2 = model(...)
    ```

    기본적으로 핫스왑은 비활성화되어 있으며 `hotswap=True`를 전달해야 합니다. 먼저 `enable_peft_hotswap`을 호출했다면 활성화됩니다. 이 경우에도 `hotswap=False`를 전달해 직접 비활성화할 수 있습니다.

    핫스와핑에는 여기에 설명된 몇 가지 제한이 있습니다. https://huggingface.co/docs/peft/main/en/package_reference/hotswap

- **`adapter_kwargs`** (`dict[str, Any]`, *선택*):

    어댑터 설정의 `from_pretrained` 메서드와 `find_adapter_config_file` 메서드에 전달되는 추가 키워드 인수입니다.

### `add_adapter` {#transformers.integrations.PeftAdapterMixin.add_adapter}

```python
add_adapter(adapter_config, adapter_name: str | None = None) -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/integrations/peft.py#L389)

어댑터와 PEFT 방법에 익숙하지 않다면 PEFT 공식 문서에서 자세히 알아보시기 바랍니다. https://huggingface.co/docs/peft

학습을 위해 현재 모델에 새 어댑터를 추가합니다. 어댑터 이름을 전달하지 않으면 PEFT 라이브러리의 규칙에 따라 기본 이름을 할당합니다(PEFT에서는 "default"를 기본 어댑터 이름으로 사용함).

새로 추가한 어댑터는 자동으로 활성화되지 않습니다. 활성화하려면 `model.set_adapter`를 사용하세요.

**매개변수:**

- **`adapter_config`** (`~peft.PeftConfig`):

    추가할 어댑터의 설정입니다. 지원하는 어댑터는 프롬프트 학습이 아닌 방법(LoRA, IA³ 등)입니다.

- **`adapter_name`** (`str`, *선택*, 기본값 `"default"`):

    추가할 어댑터의 이름입니다. 이름을 전달하지 않으면 어댑터에 기본 이름을 할당합니다.

### `set_adapter` {#transformers.integrations.PeftAdapterMixin.set_adapter}

```python
set_adapter(adapter_name: list[str] | str) -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/integrations/peft.py#L429)

어댑터와 PEFT 방법에 익숙하지 않다면 PEFT 공식 문서에서 자세히 알아보시기 바랍니다. https://huggingface.co/docs/peft

모델이 특정 어댑터를 사용하도록 강제하고 다른 어댑터를 비활성화해 특정 어댑터를 설정합니다.

**매개변수:**

- **`adapter_name`** (`Union[list[str], str]`):

    설정할 어댑터의 이름입니다. 여러 어댑터를 설정하려면 문자열 리스트일 수도 있습니다.

### `disable_adapters` {#transformers.integrations.PeftAdapterMixin.disable_adapters}

```python
disable_adapters() -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/integrations/peft.py#L470)

어댑터와 PEFT 방법에 익숙하지 않다면 PEFT 공식 문서에서 자세히 알아보시기 바랍니다. https://huggingface.co/docs/peft

모델에 연결된 모든 어댑터를 비활성화합니다. 그러면 기본 모델만으로 추론합니다.

### `enable_adapters` {#transformers.integrations.PeftAdapterMixin.enable_adapters}

```python
enable_adapters() -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/integrations/peft.py#L489)

어댑터와 PEFT 방법에 익숙하지 않다면 PEFT 공식 문서에서 자세히 알아보시기 바랍니다. https://huggingface.co/docs/peft

모델에 연결된 어댑터를 활성화합니다.

### `enable_peft_hotswap` {#transformers.integrations.PeftAdapterMixin.enable_peft_hotswap}

```python
enable_peft_hotswap(
    target_rank: int = 128,
    check_compiled: Literal['error', 'warn', 'ignore'] = 'error',
) -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/integrations/peft.py#L352)

랭크가 다른 PEFT 어댑터를 핫스왑하거나, 모델이 컴파일된 경우 다시 컴파일하지 않고 핫스왑할 수 있게 합니다.

현재 핫스와핑은 LoRA에서만 지원합니다.

이 메서드는 어댑터를 핫스와핑할 때, 그리고 모델이 컴파일되어 있거나 불러온 어댑터의 랭크가 서로 다를 때만 호출하면 됩니다. 랭크가 모두 같고 모델이 컴파일되지 않았다면 이 메서드를 먼저 호출하지 않아도 핫스와핑이 작동합니다.

**매개변수:**

- **`target_rank`** (`int`, *선택*, 기본값 `128`):

    불러올 모든 어댑터 중 가장 높은 랭크입니다.

- **`check_compiled`** (`str`, *선택*, 기본값 `"error"`):

    모델이 이미 컴파일된 경우를 처리하는 방법입니다. 일반적으로 이런 경우는 피해야 합니다. 옵션은 다음과 같습니다.

    - "error"(기본값): 오류를 발생시킵니다
    - "warn": 경고를 표시합니다
    - "ignore": 아무것도 하지 않습니다

### `active_adapters` {#transformers.integrations.PeftAdapterMixin.active_adapters}

```python
active_adapters() -> list[str]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/integrations/peft.py#L507)

어댑터와 PEFT 방법에 익숙하지 않다면 PEFT 공식 문서에서 자세히 알아보시기 바랍니다. https://huggingface.co/docs/peft

모델의 현재 활성 어댑터를 가져옵니다. 다중 어댑터 추론(추론을 위해 여러 어댑터를 결합)의 경우 사용자가 알맞게 처리할 수 있도록 모든 활성 어댑터의 리스트를 반환합니다.

이전 PEFT 버전(다중 어댑터 추론을 지원하지 않음)에서는 `module.active_adapter`가 단일 문자열을 반환합니다.

### `get_adapter_state_dict` {#transformers.integrations.PeftAdapterMixin.get_adapter_state_dict}

```python
get_adapter_state_dict(
    adapter_name: str | None = None,
    state_dict: dict | None = None,
) -> dict
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/integrations/peft.py#L536)

어댑터와 PEFT 방법에 익숙하지 않다면 PEFT 공식 문서에서 자세히 알아보시기 바랍니다. https://huggingface.co/docs/peft

지정한 adapter_name 어댑터의 가중치 텐서만 포함하는 어댑터 상태 딕셔너리를 가져옵니다. adapter_name을 전달하지 않으면 활성 어댑터를 사용합니다.

**매개변수:**

- **`adapter_name`** (`str`, *선택*):

    상태 딕셔너리를 가져올 어댑터의 이름입니다. 이름을 전달하지 않으면 활성 어댑터를 사용합니다. state_dict (`torch.Tensor`의 중첩 딕셔너리, *선택*) 모델의 상태 딕셔너리입니다. 기본값은 `self.state_dict()`이지만, 모델의 상태 딕셔너리를 복구할 때 특별한 주의가 필요한 경우(예: 모델 병렬화를 사용할 때) 사용할 수 있습니다.

### `delete_adapter` {#transformers.integrations.PeftAdapterMixin.delete_adapter}

```python
delete_adapter(adapter_names: list[str] | str) -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/integrations/peft.py#L621)

기반 모델에서 PEFT 어댑터를 삭제합니다.

**매개변수:**

- **`adapter_names`** (`Union[list[str], str]`):

    삭제할 어댑터의 이름입니다.
