<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/community_integrations/nemo_automodel_finetuning | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# NeMo Automodel

[NeMo Automodel](https://github.com/NVIDIA-NeMo/Automodel)은 NVIDIA의 오픈 소스 PyTorch DTensor 네이티브 학습 라이브러리입니다. 연구 및 프로덕션 환경에서 빠르게 실험할 수 있도록 [LLM](https://docs.nvidia.com/nemo/automodel/latest/model-coverage/large-language-models/overview)과 [VLM](https://docs.nvidia.com/nemo/automodel/latest/model-coverage/vision-language-models/overview)의 대규모 및 소규모 사전 학습과 파인튜닝을 지원하며, FSDP2, 텐서, 파이프라인, 전문가, 컨텍스트 병렬 처리를 포함한 병렬 처리 전략을 제공합니다. 높은 처리량을 위해 DeepEP와 TransformerEngine의 커널을 통합합니다.

YAML 설정 파일에 학습 실행을 정의하세요(전체 [설정 파일](https://github.com/NVIDIA-NeMo/Automodel/blob/106e5162ef5b5d7269a3ba1ef62bfa8941b26cc6/examples/llm_finetune/nemotron/nemotron_nano_v3_hellaswag_peft.yaml) 참고).

```yaml
# Instantiate a Nemotron V3 Nano model
model:
  _target_: nemo_automodel.NeMoAutoModelForCausalLM.from_pretrained
  pretrained_model_name_or_path: nvidia/NVIDIA-Nemotron-3-Nano-30B-A3B-BF16

# Run SFT on HellaSwag
dataset:
  _target_: nemo_automodel.components.datasets.llm.hellaswag.HellaSwag
  path_or_dataset: rowan/hellaswag
  split: train

# Train PEFT adapters
peft:
  _target_: nemo_automodel.components._peft.lora.PeftConfig
  exclude_modules: ["*.out_proj"]  # mamba layers use custom kernels that take in the out_proj.weight directly, thus lora doesn't work here.
  dim: 8
  alpha: 32
  use_triton: True

# Use EP + FSDP2 for training
distributed:
  strategy: fsdp2
  dp_size: none
  tp_size: 1
  cp_size: 1
  ep_size: 4

# ... other parameters
```

아래 명령을 사용해 `torchrun`으로 학습을 시작하세요.

```bash
torchrun --nproc-per-node=4 examples/llm_finetune/finetune.py -c /path/to/yaml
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
- 사전 학습에 NeMo를 사용하는 방법은 NeMo [사전 학습](nemo_automodel_pretraining.md) 가이드를 참고하세요
