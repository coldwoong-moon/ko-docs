<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/community_integrations/torchtitan | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# torchtitan

[torchtitan](https://github.com/pytorch/torchtitan)은 대규모 언어 모델을 위한 PyTorch의 분산 학습 프레임워크입니다. 완전 샤딩 데이터 병렬 처리(FSDP), 텐서, 파이프라인, 컨텍스트 병렬 처리(4D 병렬 처리)를 지원합니다. torchtitan은 [torch.compile](../perf_torch_compile.md)과 완전히 호환되어, 메모리 오버헤드를 크게 줄이고 학습 속도를 높이는 커널 융합과 그래프 최적화를 사용할 수 있습니다.

!!! note

    현재는 밀집 모델만 지원됩니다.


torchtitan의 분산 학습 인프라에서 Transformers 모델을 직접 사용하세요.

```py
import torch
from torchtitan.config.job_config import JobConfig
from torchtitan.experiments.transformers_modeling_backend.job_config import (
    HFTransformers,
)
from torchtitan.experiments.transformers_modeling_backend.model.args import (
    TitanDenseModelArgs,
    HFTransformerModelArgs,
)
from torchtitan.experiments.transformers_modeling_backend.model.model import (
    HFTransformerModel,
)

job_config = JobConfig()

job_config.hf_transformers = HFTransformers(model="Qwen/Qwen2.5-7B")

titan_args = TitanDenseModelArgs()
model_args = HFTransformerModelArgs(titan_dense_args=titan_args).update_from_config(
    job_config
)

model = HFTransformerModel(model_args)
```

## Transformers 통합

1. [`AutoConfig.from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoConfig.from_pretrained)는 주어진 모델의 설정을 불러옵니다. 설정 값은 `HFTransformerModelArgs`에 torchtitan 방식의 인수로 복사됩니다.
2. torchtitan의 `HFTransformerModel` 래퍼는 설정의 `architecture` 필드를 살펴보고 [`LlamaForCausalLM`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/llama#transformers.LlamaForCausalLM) 같은 해당 모델 클래스를 인스턴스화하고 불러옵니다.
3. `forward` 경로는 torchtitan의 병렬화 및 최적화 방법에 의존하면서 네이티브 Transformers 구성 요소를 사용합니다. torchtitan은 아무것도 다시 작성하지 않고 Transformers 모델을 torchtitan 모델로 다룹니다.

## 자료

- [torchtitan](https://github.com/pytorch/torchtitan) 저장소
