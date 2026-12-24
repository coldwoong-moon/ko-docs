<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/fusion_mapping | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 융합 매핑(실험적 기능)

융합 매핑은 원래 체크포인트 형식을 유지하면서 불러올 때 모델 서브모듈을 대체하는 선택적인 방법을 제공합니다.

다음을 기반으로 합니다.

- 모델을 인스턴스화하기 전에 모듈 클래스를 바꾸는 [몽키 패치](monkey_patching.md).
- 원래 런타임 레이아웃과 융합된 런타임 레이아웃 사이에서 가중치를 매핑하는 [동적 가중치 불러오기](weightconverter.md).

!!! warning

    융합 매핑은 실험적인 불러오기 기능입니다. 런타임 모듈 구조를 변경하며 모델 동작에 영향을 줄 수 있습니다. 융합된 런타임 레이아웃을 명시적으로 원할 때만 사용하세요.


## 빠른 시작

`fusion_config`를 사용해 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)에서 융합을 활성화합니다.

```python
from transformers import AutoModelForImageTextToText


model = AutoModelForImageTextToText.from_pretrained(
    "Qwen/Qwen2-VL-2B-Instruct",
    fusion_config={"patch_embeddings": True},
)
```

기본적으로 융합은 적용되지 않습니다.
모델 설정에 `fusion_config`가 저장되어 있으면 `from_pretrained()`가 자동으로 재사용합니다.

## 동작 방식

융합은 이를 요청하는 `from_pretrained()` 호출마다 따로 설정됩니다.

1. [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)는 명시적인 `fusion_config` 인수를 사용하거나 `config.fusion_config`로 폴백합니다.
2. 융합 레지스트리가 요청된 융합 이름을 검증합니다.
3. 활성화된 각 융합은 대상 모델 클래스를 메타 초기화하고, 선택적으로 후보 모듈을 이름으로 걸러 내고, `is_fusable(...)`을 사용해 호환되는 모듈 클래스를 찾습니다.
4. 모델은 융합된 대체 클래스와 함께 [`apply_patches`](https://huggingface.co/docs/transformers/v5.27.1/en/monkey_patching#transformers.monkey_patching.apply_patches) 안에서 초기화됩니다. 이 모델만 융합된 모듈을 갖습니다. 같은 프로세스에서 만든 다른 모델은 원래 클래스를 유지합니다.
5. 융합된 각 모듈은 자신의 형상에서 만든, 원래 체크포인트 레이아웃의 가중치를 매핑하는 `WeightTransform` 규칙을 제공하므로, 체크포인트를 불러올 때 융합된 런타임 레이아웃을 채울 수 있습니다.
6. 기본적으로 [`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.save_pretrained)는 역변환 경로를 사용해 원래 체크포인트 레이아웃을 복원합니다. 대신 변환된 런타임 레이아웃을 유지하려면 `save_original_format=False`를 전달하세요.

이렇게 하면 융합은 다른 런타임 모듈 구조를 사용하면서도 원래 체크포인트 형식에서 불러오고, 기본적으로 그 형식으로 다시 저장할 수 있습니다.

참고: 융합은 클래스 전체를 대체하므로, 융합할 수 있는 클래스의 모든 모듈이 융합됩니다.

## 현재 융합 제품군

현재 `fusion_config`는 하나의 융합 제품군을 지원합니다.

- `patch_embeddings`
    다음으로 활성화합니다.

    ```python
    fusion_config = {"patch_embeddings": True}
    ```

    효과:
    호환되는 `nn.Conv3d` 패치 임베딩 투영을 런타임에 동등한 평탄화된 `nn.Linear` 투영으로 대체합니다.

## 융합 매핑 확장하기

새 융합 제품군을 추가하려면 다음과 같이 합니다.

1. `is_fusable` 조건 함수를 추가합니다.
    찾은 모듈이 융합과 호환되는지 결정합니다.
2. 선택적으로 `target_modules_patterns`를 추가합니다.
    `is_fusable(...)` 전에 후보 모듈 이름을 미리 걸러 내 탐색 단계를 더 명시적으로 만듭니다.
3. `make_fused_class` 팩터리를 추가합니다.
    호환되는 모듈 클래스의 런타임 대체 클래스를 반환합니다.
4. 융합된 레이아웃에 체크포인트 변환이 필요하면 `is_fused` 조건 함수와 `make_transforms` 팩터리를 추가합니다.
    `is_fused`는 `make_fused_class`가 만든 모듈을 인식하고, `make_transforms`는 원래 레이아웃과 융합된 레이아웃 사이에서 융합된 모듈 하나의 가중치를 매핑하는 `WeightTransform` 규칙을 반환합니다.
5. [`fusion_mapping.py`](https://github.com/huggingface/transformers/blob/main/src/transformers/fusion_mapping.py)에 새 `ModuleFusionSpec`을 등록합니다.

등록하면 `fusion_config`를 통해 새 융합을 사용할 수 있습니다.

## 내부 API

[`fusion_mapping.ModuleFusionSpec`](https://huggingface.co/docs/transformers/v5.27.1/en/fusion_mapping#transformers.fusion_mapping.ModuleFusionSpec)

[`fusion_mapping.PatchEmbeddingsFusionSpec`](https://huggingface.co/docs/transformers/v5.27.1/en/fusion_mapping#transformers.fusion_mapping.PatchEmbeddingsFusionSpec)

[`fusion_mapping.get_fusion_patch_mapping`](https://huggingface.co/docs/transformers/v5.27.1/en/fusion_mapping#transformers.fusion_mapping.get_fusion_patch_mapping)

[`fusion_mapping.get_fusion_weight_transforms`](https://huggingface.co/docs/transformers/v5.27.1/en/fusion_mapping#transformers.fusion_mapping.get_fusion_weight_transforms)
