<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/kernels | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

## 커널

이 페이지는 커널 설정 유틸리티를 설명합니다.

### kernelize


#### `transformers.kernelize` {#transformers.kernelize}

```python
transformers.kernelize(
    model: 'PreTrainedModel',
    mode: 'Mode | None' = None,
    kernel_config: 'KernelConfig | None' = None,
    device_map: dict | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/integrations/hub_kernels.py#L544)

`kernelize`가 숨겨진 커널 래퍼를 찾아 교체할 수 있도록 임시로 등록합니다.


### KernelConfig


#### `transformers.KernelConfig` {#transformers.KernelConfig}

```python
class transformers.KernelConfig(
    kernel_mapping=None,
    use_local_kernel=False,
    inherit_mapping=True,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/kernel_config.py#L92)

커널 설정 클래스입니다. 이 클래스는 모델의 커널 매핑을 설정하는 데 사용합니다.

##### `sanitize_kernel_mapping` {#transformers.KernelConfig.sanitize_kernel_mapping}

```python
sanitize_kernel_mapping(model)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/kernel_config.py#L131)

kernel_mapping을 검증해 다음을 보장합니다.

1. 매핑의 각 layer_name이 모델에 등록되어 있습니다(즉 모델에 일치하는 kernel_layer_name을 가진 모듈이 있음).
2. 각 커널 값은 다음 중 하나입니다.
    - 'org/repo:layer_name' 형식의 문자열, 또는 같은 형식의 문자열과 {"revision"/"version/trust_remote_code": ...} 딕셔너리로 이루어진 튜플
    - 지원되는 장치 유형을 위와 같은 값에 매핑하는 딕셔너리
3. 딕셔너리의 각 장치 키는 "cuda", "rocm", "xpu", "npu", "neuron", "tpu", "mps" 중 하나입니다.
5. 각 trust remote code 키는 bool이어야 합니다.
6. revision 또는 version 키는 명시적으로 전달한 경우 상호 배타적으로만 있어야 합니다.
7. 각 repo_name은 'org/repo:layer_name' 형식의 유효한 저장소 및 레이어 이름입니다(즉 슬래시와 콜론을 모두 포함하는 문자열).
8. 로컬 경로가 감지되면 '/abs/path:layer_name' 형식이어야 하며, 절대 경로는 "/home/user/layer_norm"처럼 커널 저장소를 가리켜야 합니다.

**매개변수:**

- **`model`**:

    등록된 kernel_layer_name 어트리뷰트를 확인할 모듈이 있는 모델 인스턴스입니다.

**예외:**

- **`ValueError`**:

    layer_name이 모델에 등록되어 있지 않거나, 장치가 지원되지 않거나, repo_name이 유효한 'org/repo:layer_name' 문자열이 아닌 경우.

##### `create_compatible_mapping` {#transformers.KernelConfig.create_compatible_mapping}

```python
create_compatible_mapping(model, compile=False)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/kernel_config.py#L250)

다음 형식의 단순한 kernel_mapping을 변환합니다. { "RMSNorm": ("kernels-community/layer_norm:LlamaRMSNorm", {"version": 1, "trust_remote_code": True}), ... },

또는 로컬 경로의 경우 다음과 같습니다.

{
    "RMSNorm":
        "/home/user/liger_kernels:LigerRMSNorm",
    ...
},

위 형식을 다음과 같은 중첩 매핑으로 변환합니다.

```python
{
    "RMSNorm": {
        "cuda": {
            Mode.INFERENCE: LayerRepository(
                repo_id="kernels-community/layer_norm",
                layer_name="LlamaRMSNorm",
                version=1,
                trust_remote_code=True,
            )
        }
    }
}

or for local path:

{
    "RMSNorm": {
        "cuda": {
            Mode.INFERENCE: LocalLayerRepository(
                repo_path=Path("/home/user/liger_kernels"),
                layer_name="LigerRMSNorm",
            )
        }
    }
}
```

이 매핑은 kernels 라이브러리와 호환됩니다.

장치를 제공하지 않으면 모델의 매개변수에서 추론합니다. Mode는 모델의 학습 상태에서 추론합니다.
