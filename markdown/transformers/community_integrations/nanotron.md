<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/community_integrations/nanotron | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Nanotron

[Nanotron](https://github.com/huggingface/nanotron)은 텐서, 병렬, 데이터 병렬 처리(3D 병렬 처리)를 갖춘 분산 학습 프레임워크입니다. 수백 개의 GPU에 걸친 대규모 학습 워크로드를 위해 설계되었습니다.

[convert_hf_to_nanotron.py](https://github.com/huggingface/nanotron/blob/main/examples/llama/convert_hf_to_nanotron.py) 스크립트로 모든 Transformers 모델을 사전 학습용으로 최적화된 Nanotron 트랜스포머 모델 구현으로 변환하세요.

```bash
torchrun --nproc_per_node=1 examples/llama/convert_hf_to_nanotron.py \
    --checkpoint_path=meta-llama/Llama-2-7b-hf \
    --save_path=./llama-7b-nanotron
```

## Transformers 통합

1. [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/llama#transformers.LlamaForCausalLM.from_pretrained) 함수로 `Llama` 같은 지원되는 Transformers 모델을 불러옵니다. 이 함수는 체크포인트 디렉터리에서 `config.json` 파일을 읽고 [`LlamaConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/llama#transformers.LlamaConfig)를 만듭니다.
2. Nanotron은 [`LlamaConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/llama#transformers.LlamaConfig)를 자체 설정 형식에 매핑하고 Nanotron 모델을 만듭니다.
3. Transformers 가중치를 Nanotron용으로 변환합니다. 가중치 매핑은 Nanotron 매개변수 이름을 Transformers 매개변수 이름에 매핑하는 방법을 안내합니다. 여기에는 QKV 투영과 게이트/업 투영을 융합하는 것 같은 변환 처리도 포함됩니다.

Nanotron은 전처리와 생성 중에 텍스트를 토큰 ID로 바꾸는 데도 [`AutoTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoTokenizer)를 사용합니다.

## 자료

- [Nanotron](https://github.com/huggingface/nanotron) 저장소
- [Ultrascale Playbook](https://huggingface.co/spaces/nanotron/ultrascale-playbook)은 Nanotron으로 학습을 효율적으로 확장하는 방법을 설명합니다
