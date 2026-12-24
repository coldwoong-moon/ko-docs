<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/community_integrations/vllm | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# vLLM

[vLLM](https://github.com/vllm-project/vllm)은 대규모로 LLM을 서빙하기 위한 고처리량 추론 엔진입니다. 요청을 연속으로 배치로 묶고, PagedAttention으로 KV 캐시 메모리를 작게 유지합니다.

Transformers 모델링 백엔드를 사용해 모델을 불러오려면 `model_impl="transformers"`로 설정하세요.

```py
from vllm import LLM

llm = LLM(model="meta-llama/Llama-3.2-1B", model_impl="transformers")
print(llm.generate(["The capital of France is"]))
```

온라인 서빙을 하려면 `vllm serve` 명령에 `--model-impl transformers`를 전달하세요.

```bash
vllm serve meta-llama/Llama-3.2-1B \
    --task generate \
    --model-impl transformers
```

## Transformers 통합

1. [`AutoConfig.from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoConfig.from_pretrained)는 Hub 또는 Hugging Face 캐시에서 모델의 `config.json`을 불러옵니다. vLLM은 `architectures` 필드를 내부 모델 레지스트리와 대조해 어떤 vLLM 모델 클래스를 사용할지 결정합니다.
2. 모델이 레지스트리에 없으면 vLLM은 [`AutoModel.from_config`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoModel.from_config)를 호출해 대신 Transformers 모델 구현을 불러옵니다.
3. [`AutoTokenizer.from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoTokenizer.from_pretrained)는 토크나이저 파일을 불러옵니다. vLLM은 추론 중의 오버헤드를 줄이기 위해 일부 토크나이저 내부 요소를 캐시합니다.
4. 모델 가중치는 Hub에서 safetensors 형식으로 내려받습니다.

`model_impl="transformers"`로 설정하면 vLLM 모델 레지스트리를 우회해 Transformers에서 직접 불러옵니다. vLLM은 Transformers 모델 구조를 유지하면서 대부분의 모델 모듈(MoE, 어텐션, 선형 레이어)을 자체 최적화 버전으로 대체합니다.

## 자료

- 더 많은 사용 예제와 팁은 [vLLM 문서](https://docs.vllm.ai/en/latest/models/supported_models.html#transformers)를 참고하세요.
- [Integration with Hugging Face](https://docs.vllm.ai/en/latest/design/huggingface_integration/)는 vLLM이 Transformers와 통합되는 방식을 설명합니다.
