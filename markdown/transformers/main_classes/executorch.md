<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/executorch | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# ExecuTorch

[`ExecuTorch`](https://github.com/pytorch/executorch)는 웨어러블, 임베디드 장치, 마이크로컨트롤러를 포함한 모바일 및 엣지 장치에서 온디바이스 추론을 가능하게 하는 엔드 투 엔드 솔루션입니다. PyTorch 생태계의 일부이며 이식성, 생산성, 성능에 중점을 두고 PyTorch 모델 배포를 지원합니다.

ExecuTorch는 백엔드 위임, 사용자 정의 컴파일러 변환, 메모리 계획 등 모델, 장치 및/또는 사용 사례에 맞는 최적화를 수행하기 위한 잘 정의된 진입점을 제공합니다. ExecuTorch를 사용해 엣지 장치에서 실행할 PyTorch 모델을 준비하는 첫 단계는 모델을 내보내는 것입니다. 이는 [`torch.export`](https://pytorch.org/docs/stable/export.html)라는 PyTorch API로 수행합니다.

## ExecuTorch 통합

🤗 Transformers를 `torch.export`로 내보낼 수 있도록 통합 지점을 개발하고 있습니다. 이 통합의 목표는 내보내기를 가능하게 하는 것뿐 아니라, 내보낸 아티팩트를 특히 모바일 및 엣지 사용 사례에서 `ExecuTorch`로 효율적으로 실행되도록 더 하위 수준으로 변환하고 최적화할 수 있게 하는 것입니다.


### `transformers.TorchExportableModuleWithStaticCache` {#transformers.TorchExportableModuleWithStaticCache}

```python
class transformers.TorchExportableModuleWithStaticCache(
    model: PreTrainedModel,
    batch_size: int | None = None,
    max_cache_len: int | None = None,
    device: torch.device | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/integrations/executorch.py#L445)

디코더 전용 LM을 `StaticCache`로 내보내기 위해 `PreTrainedModel`을 `torch.export`로 내보낼 수 있게 만드는 레시피 모듈입니다. 이 모듈은 내보낸 모델이 `ExecuTorch`에서의 추가 하위 수준 변환 및 실행과 호환되도록 합니다.

!!! note

    이 클래스는 모델을 더 하위 수준으로 변환해 `ExecuTorch`에서 효율적으로 실행할 수 있도록 `torch.export`를 사용한 내보내기 과정을 지원하기 위해 특별히 설계되었습니다.

#### `forward` {#transformers.TorchExportableModuleWithStaticCache.forward}

```python
forward(
    input_ids: torch.LongTensor | None = None,
    inputs_embeds: torch.Tensor | None = None,
    cache_position: torch.Tensor | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/integrations/executorch.py#L540)

ExecuTorch 런타임과 호환되는 모듈의 순방향 패스입니다.

**매개변수:**

- **`input_ids`** (`torch.Tensor`):

    모듈에 입력할 현재 입력 토큰 id를 나타내는 텐서입니다.

- **`inputs_embeds`** (`torch.Tensor`):

    모듈에 입력할 현재 입력 임베딩을 나타내는 텐서입니다.

- **`cache_position`** (`torch.Tensor`):

    캐시에서 현재 입력 위치를 나타내는 텐서입니다.

**반환값:** `torch.Tensor`

모델의 로짓 출력.

이 forward 어댑터에는 두 가지 주요 목적이 있습니다.

1. **모델을 `torch.export`와 호환되게 만들기**:
     어댑터는 `Cache`와 같은 지원되지 않는 객체를 그래프 입력과 출력에서 숨겨, 문제없이 `torch.export`로 모델을 내보낼 수 있게 합니다.

2. **`ExecuTorch` 런타임과의 호환성 보장**:
     어댑터는 모델의 forward 시그니처를 `executorch/extension/llm/runner`의 시그니처와 일치시켜, 내보낸 모델을 `ExecuTorch`에서 바로 실행할 수 있게 합니다.


### `transformers.convert_and_export_with_cache` {#transformers.convert_and_export_with_cache}

```python
transformers.convert_and_export_with_cache(
    model: PreTrainedModel,
    example_input_ids: torch.Tensor | None = None,
    example_cache_position: torch.Tensor | None = None,
    dynamic_shapes: dict | None = None,
    strict: bool | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/integrations/executorch.py#L757)

`PreTrainedModel`을 내보낼 수 있는 모듈로 변환하고 `torch.export`로 내보내, 내보낸 모델이 `ExecuTorch`와 호환되도록 합니다.

**매개변수:**

- **`model`** (`PreTrainedModel`):

    내보낼 사전 학습된 모델입니다.

- **`example_input_ids`** (`Optional[torch.Tensor]`):

    `torch.export`가 사용할 입력 토큰 id의 예입니다.

- **`example_cache_position`** (`Optional[torch.Tensor]`):

    `torch.export`가 사용할 현재 캐시 위치의 예입니다.

- **`dynamic_shapes`** (`Optional[dict]`):

    `torch.export`가 사용할 동적 형상입니다.

- **`strict`** (`Optional[bool]`):

    `torch.export`가 `dynamo`를 사용하도록 지시하는 플래그입니다.

**반환값:** 내보낸 프로그램(`torch.export.ExportedProgram`)

`torch.export`로 생성한 내보낸 프로그램.
