<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/community_integrations/axolotl | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Axolotl

[Axolotl](https://docs.axolotl.ai/)은 대규모 언어 모델을 위한 파인튜닝 및 사후 학습 프레임워크입니다. 어댑터 기반 튜닝, ND 병렬 분산 학습, GRPO, QAT를 지원합니다. [TRL](trl.md)을 통해 선호 학습, 강화 학습, 보상 모델링 워크플로도 처리합니다.

YAML 설정 파일에 학습 실행을 정의하세요.

```yaml
base_model: NousResearch/Nous-Hermes-llama-1b-v1
model_type: AutoModelForCausalLM
tokenizer_type: AutoTokenizer

datasets:
  - path: tatsu-lab/alpaca
    type: alpaca

output_dir: ./outputs
sequence_len: 512
micro_batch_size: 1
gradient_accumulation_steps: 1
num_epochs: 1
learning_rate: 2.0e-5
```

[train](https://docs.axolotl.ai/docs/cli.html#train) 명령으로 학습을 시작하세요.

```bash
axolotl train my_config.yml
```

## Transformers 통합

Axolotl의 [ModelLoader](https://docs.axolotl.ai/docs/api/loaders.model.html#axolotl.loaders.model.ModelLoader)는 Transformers 불러오기 흐름을 감쌉니다.

- 모델 설정은 [`AutoConfig.from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoConfig.from_pretrained)에서 만듭니다. 사전 로드 설정은 [디바이스 맵](https://huggingface.co/docs/accelerate/concept_guides/big_model_inference#designing-a-device-map), [양자화 설정](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization), [어텐션 백엔드](../attention_interface.md)를 설정합니다.

- `ModelLoader`는 적절한 [`AutoModel`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoModel) 클래스([`AutoModelForCausalLM`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoModelForCausalLM), [`AutoModelForImageTextToText`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoModelForImageTextToText), [`AutoModelForSequenceClassification`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoModelForSequenceClassification))나 멀티모달 매핑의 모델별 클래스를 자동으로 선택합니다. 가중치는 선택한 로더의 `from_pretrained`로 불러옵니다. `reinit_weights`를 설정하면 Axolotl은 `from_config`를 사용해 무작위로 초기화합니다.

- LoRA와 QLoRA 같은 PEFT 기반 기법이 활성화되어 있으면 Axolotl은 Transformers, [PEFT](https://huggingface.co/docs/peft/index), [bitsandbytes](https://huggingface.co/docs/bitsandbytes/index)를 사용해 모델을 초기화한 뒤 어댑터를 적용합니다. 패치 관리자는 모델을 불러오기 전후에 추가 최적화를 적용합니다.

- [AxolotlTrainer](https://docs.axolotl.ai/docs/api/core.trainers.base.html#axolotl.core.trainers.base.AxolotlTrainer)는 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)를 확장해, [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)의 학습 루프와 API를 사용하면서 Axolotl 믹스인을 추가합니다.

## 자료

- [Axolotl](https://docs.axolotl.ai/) 문서
