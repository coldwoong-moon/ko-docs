<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/community_integrations/tensorrt-llm | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# TensorRT-LLM

[TensorRT-LLM](https://github.com/NVIDIA/TensorRT-LLM)은 NVIDIA GPU에서 LLM 추론을 최적화합니다. 인플라이트 배칭, 페이지 단위 KV 캐싱, 텐서 병렬 처리를 갖춘 TensorRT 엔진으로 모델을 컴파일합니다. [AutoDeploy](https://nvidia.github.io/TensorRT-LLM/torch/auto_deploy/auto-deploy.html)는 변경 없이 Transformers 모델을 받습니다. 모델을 최적화된 런타임으로 자동 변환합니다.

Transformers 모델을 실행하려면 Hub의 모델 ID를 `build_and_run_ad.py`에 전달하세요.

```bash
cd examples/auto_deploy
python build_and_run_ad.py --model meta-llama/Llama-3.2-1B
```

내부적으로 AutoDeploy는 [LLM](https://nvidia.github.io/TensorRT-LLM/llm-api/reference.html#tensorrt_llm.llmapi.LLM) 클래스를 만듭니다. [`AutoConfig.from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoConfig.from_pretrained)로 모델 설정을 불러오고 `tp_plan`에 저장된 병렬 처리 메타데이터를 추출합니다. [`AutoModelForCausalLM.from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoModelForCausalLM.from_pretrained)는 이 설정으로 모델을 불러오고 Transformers의 기본 제공 텐서 병렬 처리를 활성화합니다.

```py
from tensorrt_llm._torch.auto_deploy import LLM

llm = LLM(model="meta-llama/Llama-3.2-1B")
```

TensorRT-LLM은 `torch.export`로 모델 그래프를 추출하고 최적화를 적용합니다. Transformers 어텐션을 TensorRT-LLM [어텐션 커널](https://github.com/NVIDIA/TensorRT-LLM/tree/main/tensorrt_llm/_torch/attention_backend)로 대체하고 모델을 최적화된 실행 백엔드로 컴파일합니다.

## 자료

- 더 자세한 사용 가이드는 [TensorRT-LLM 문서](https://nvidia.github.io/TensorRT-LLM/)를 참고하세요.
- [AutoDeploy 가이드](https://nvidia.github.io/TensorRT-LLM/torch/auto_deploy/auto-deploy.html)는 고급 예제와 함께 동작 방식을 설명합니다.
