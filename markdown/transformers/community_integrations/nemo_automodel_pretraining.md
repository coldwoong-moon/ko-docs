<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/community_integrations/nemo_automodel_pretraining | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# NeMo Automodel

[NeMo Automodel](https://github.com/NVIDIA-NeMo/Automodel)은 NVIDIA의 오픈 소스 PyTorch DTensor 네이티브 학습 라이브러리입니다. 연구 및 프로덕션 환경에서 빠르게 실험할 수 있도록 [LLM](https://docs.nvidia.com/nemo/automodel/latest/model-coverage/large-language-models/overview)과 [VLM](https://docs.nvidia.com/nemo/automodel/latest/model-coverage/vision-language-models/overview)의 대규모 및 소규모 사전 학습과 파인튜닝을 지원하며, FSDP2, 텐서, 파이프라인, 전문가, 컨텍스트 병렬 처리를 포함한 병렬 처리 전략을 제공합니다. 높은 처리량을 위해 DeepEP와 TransformerEngine의 커널을 통합합니다.

```py
# Instantiating Nemotron V3 Nano with Expert Parallelism, FSDP2, and TransformerEngine + DeepEP kernels.
import os

import torch
import torch.distributed as dist

from nemo_automodel import NeMoAutoModelForCausalLM
from nemo_automodel.recipes._dist_utils import create_distributed_setup_from_config

dist.init_process_group(backend="nccl")
torch.cuda.set_device(int(os.environ.get("LOCAL_RANK", 0)))
torch.manual_seed(1111)

dist_setup = create_distributed_setup_from_config(
    {
        "strategy": "fsdp2",
        "ep_size": 8,
    },
)
model = NeMoAutoModelForCausalLM.from_pretrained(
    "nvidia/NVIDIA-Nemotron-3-Nano-30B-A3B-BF16",
    dtype=torch.bfloat16,
    distributed_setup=dist_setup,
)
print(model)
dist.destroy_process_group()
```
아래 명령을 사용해 `torchrun`으로 스크립트를 실행하세요.

```bash
torchrun --nproc-per-node=8 /path/to/script
```

## Transformers 통합

- Transformers에서 지원하는 모든 LLM 또는 VLM은 NeMo Automodel을 통해서도 인스턴스화할 수 있습니다. [전체 지원 모델](https://docs.nvidia.com/nemo/automodel/latest/model-coverage/overview)을 참고하세요.
- [`AutoModel.from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoModel.from_pretrained)로 Hugging Face 모델 위에 구축되었으며, 고성능 레이어로 동적으로 교체하고 전문가 병렬 처리(EP) 같은 더 정교한 병렬 처리를 지원합니다.
- [`AutoConfig.from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoConfig.from_pretrained)의 아키텍처 필드를 감지해 Nemotron Nano V3 같은 사용자 지정 구현을 자동으로 불러옵니다.
- 그대로 대체해 쓸 수 있도록 Transformers API를 충실히 따릅니다.

## 자료

- [NeMo Automodel](https://github.com/NVIDIA-NeMo/Automodel)
- [NeMo Transformers API](https://docs.nvidia.com/nemo/automodel/latest/get-started/hf-compatibility)
- NeMo Automodel 밀집 모델과 전문가 혼합(MoE) [벤치마크](https://docs.nvidia.com/nemo/automodel/latest/performance/performance-summary)
- 파인튜닝에 NeMo를 사용하는 방법은 NeMo [파인튜닝](nemo_automodel_finetuning.md) 가이드를 참고하세요
