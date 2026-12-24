<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/community_integrations/sglang | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# SGLang

[SGLang](https://docs.sglang.ai)은 대규모 언어 모델(LLM)을 위한 저지연, 고처리량 추론 엔진입니다. 에이전트 워크플로를 구축하기 위한 프런트엔드 언어도 있습니다.

Transformers 모델링 백엔드를 불러오려면 `model_impl="transformers"`로 설정하세요.

```py
import sglang as sgl

llm = sgl.Engine("meta-llama/Llama-3.2-1B-Instruct", model_impl="transformers")
print(llm.generate(["The capital of France is"], {"max_new_tokens": 20})[0])
```

온라인 서빙을 하려면 `sglang.launch_server` 명령에 `--model-impl transformers`를 전달하세요.

```bash
python3 -m sglang.launch_server \
  --model-path meta-llama/Llama-3.2-1B-Instruct \
  --model-impl transformers \
  --host 0.0.0.0 \
  --port 30000
```

## Transformers 통합

`model_impl="transformers"`로 설정하면 SGLang은 네이티브 모델 매칭을 건너뛰고 Transformers 모델을 직접 사용합니다.

1. [`PreTrainedConfig.from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration#transformers.PreTrainedConfig.from_pretrained)는 Hub 또는 Hugging Face 캐시에서 모델의 `config.json`을 불러옵니다.
2. [`AutoModel.from_config`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoModel.from_config)는 설정을 기반으로 모델 클래스를 결정합니다.
3. 불러오는 동안 `_attn_implementation`이 `"sglang"`으로 설정됩니다. 이렇게 하면 어텐션 호출이 SGLang의 RadixAttention 커널로 라우팅됩니다.
4. 텐서 병렬 처리를 지원하기 위해 SGLang의 병렬 선형 클래스가 선형 레이어를 대체합니다.
5. [load_weights](https://github.com/sgl-project/sglang/blob/main/python/sglang/srt/models/transformers.py#L277) 함수는 safetensors 파일의 가중치로 모델을 채웁니다.

모델은 Transformers 모델 구조를 사용하면서 모든 SGLang 최적화의 이점을 누립니다.

!!! warning

    SGLang이 어텐션 실행을 제어할 수 있도록 호환 모델에는 `_supports_attention_backend=True`가 필요합니다. 자세한 내용은 [추론용 호환 모델 백엔드 구축하기](transformers_as_backend.md#model-implementation) 가이드를 참고하세요.


## 자료

- [SGLang 문서](https://docs.sglang.io/docs/supported-models/transformers_fallback)에는 Transformers를 백엔드로 사용하는 더 많은 사용 예제와 팁이 있습니다.
- [Transformers backend integration in SGLang](https://huggingface.co/blog/transformers-backend-sglang) 블로그 게시물은 이 통합으로 가능해지는 일을 설명합니다.
