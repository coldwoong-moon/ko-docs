<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/index | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Transformers

![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/transformers_as_a_model_definition.png)

Transformers는 텍스트, 컴퓨터 비전, 오디오, 비디오, 멀티모달 작업의 머신러닝 모델을 위한 모델 정의 프레임워크입니다. 각 모델을 PyTorch로 한 번 정의하고, 그 정의를 추론과 학습에 모두 사용합니다.

학습 프레임워크, 추론 엔진, 로컬 런타임은 자체 정의를 작성하는 대신 이 정의를 기반으로 합니다. Transformers는 새 아키텍처가 공개되면 추가하고 각각을 원래 결과와 일치시키므로, 이런 도구들은 새 모델이 추가되는 즉시 사용할 수 있습니다.


- [Unsloth](community_integrations/unsloth.md): 더 적은 메모리로 파인튜닝합니다. Unsloth는 사용자 정의 커널로 LLM을 4비트, 8비트, 16비트 정밀도로 학습합니다.
- [vLLM](community_integrations/vllm.md): LLM을 대규모로 서빙합니다. vLLM은 요청을 연속적으로 배치하고 PagedAttention으로 KV 캐시 메모리를 작게 유지합니다.
- [SGLang](community_integrations/sglang.md): LLM을 낮은 지연 시간으로 서빙합니다. SGLang은 에이전트 워크플로용 프런트엔드 언어를 갖춘 고처리량 추론 엔진입니다.
- [llama.cpp](community_integrations/llama_cpp.md): Python 없이 LLM을 로컬에서 실행합니다. llama.cpp는 GGUF 형식의 양자화된 모델을 실행하는 C/C++ 추론 엔진입니다.


Transformers는 모든 모델의 작성 방식을 표준화하므로 수백 개의 아키텍처가 하나의 구조를 공유합니다. 각 모델은 위에서 아래로 읽히는 하나의 파일이며, 성능을 포기하지 않으면서 단순함을 유지합니다. 한 번 개선한 내용은 모든 아키텍처에 적용되므로, 개선할 점을 찾으면 [기여해 주세요](contributing.md).

Transformers는 사람과 코딩 에이전트가 모두 읽고 수정할 수 있도록 설계되었습니다. 모델의 계산 방식을 바꾸려면 자체 어텐션이나 전문가 함수를 등록하거나 Hub에서 최적화된 커널을 불러오면 되며, 모델은 코드를 수정하지 않고도 이를 사용합니다.

## 모델 사용해 보기

PyTorch와 함께 Transformers를 설치합니다. 다른 구성은 [설치](installation.md) 가이드를 참고하세요.

```bash
uv pip install "transformers[torch]"
```

[Hugging Face Hub](https://huggingface.co/models?library=transformers&sort=trending)의 채팅 모델로 [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)을 만들고 메시지를 전달합니다.

```py
from transformers import pipeline

pipe = pipeline(task="text-generation", model="Qwen/Qwen3-0.6B")
messages = [
    {"role": "user", "content": "What's the secret to baking a really good cake? Answer in one sentence."},
]
output = pipe(messages, tokenizer_encode_kwargs={"enable_thinking": False})
print(output[0]["generated_text"][-1]["content"])
# The secret to baking a really good cake is combining the perfect balance of ingredients, technique, and a warm, loving atmosphere.
```

[빠른 시작](quicktour.md)에서는 모델 불러오기, 다른 작업에서의 추론 실행, 학습을 다룹니다.

## 코딩 에이전트 설정하기

아래 프롬프트를 코딩 에이전트에 복사하세요. 에이전트가 설치된 버전을 확인하고, 그 버전의 문서를 읽고, 최신 Transformers v5 API를 사용하게 합니다.

!!! info "에이전트 프롬프트"

    Hugging Face Transformers로 개발하고 있습니다. Transformers 코드를 작성하기 전에 다음을 수행하세요.

    1. `python -c "import transformers; print(transformers.__version__)"`로 설치된 버전을 확인합니다. Transformers가 설치되어 있지 않으면 `pip install "transformers[torch]"`로 설치합니다.
    2. https://huggingface.co/docs/transformers/v&lt;version&gt;/llms.txt 에서 해당 버전(예: v5.22.2)의 문서 색인을 읽습니다. .dev 버전에는 https://huggingface.co/docs/transformers/main/llms.txt. 를 사용합니다. 문서 페이지 URL에 .md를 붙이면 Markdown으로 읽을 수 있습니다. 기억에 의존하지 말고 각 클래스와 인수를 그곳에서 찾아봅니다.
    3. 버전이 5.0 이상이면 https://github.com/huggingface/transformers/blob/main/MIGRATION_GUIDE_V5.md. 를 읽습니다. 이전 버전의 API를 사용하지 않습니다.
    4. 사용하는 각 모델의 모델 카드를 Hugging Face Hub에서 읽습니다. 많은 모델에는 채팅 템플릿 옵션이나 최소 Transformers 버전 같은 특정 인수가 필요합니다.


## 추론 실행하기

사전 학습된 모델을 불러와 텍스트, 이미지, 오디오, 비디오 또는 여러 모달리티의 조합에서 실행합니다.


- [Pipeline](pipeline_tutorial.md): 하나의 클래스로 특정 작업의 입력을 전처리하고, 모델을 실행하고, 출력을 후처리합니다.
- [텍스트 생성](llm_tutorial.md): LLM과 VLM으로 텍스트를 생성하고 디코딩 전략과 스트리밍을 제어합니다.
- [모델과 채팅하기](conversations.md): `transformers chat`으로 터미널에서 채팅을 시작하거나 채팅 기록을 파이프라인에 전달합니다.


## 모델 서빙하기

HTTP로 다른 애플리케이션에 모델을 서빙합니다. `transformers serve`는 평가, 실험, 보통 수준의 부하에 적합합니다. 대규모 프로덕션 배포에는 Transformers 모델을 백엔드로 하는 추론 엔진을 사용하세요.


- [Serve CLI](serve-cli/serving.md): `transformers serve`로 OpenAI SDK와 호환되는 로컬 서버를 시작합니다.
- [연속 배치](continuous_batching.md): 다른 요청이 끝나는 대로 새 요청을 배치에 추가해 처리량을 높입니다.
- [추론 엔진](community_integrations/transformers_as_backend.md): Transformers 모델을 vLLM이나 SGLang의 백엔드로 사용합니다.


## 모델 학습하기

하나 이상의 GPU에서 사전 학습된 모델을 실제 데이터로 파인튜닝합니다.


- [Trainer](training.md): 혼합 정밀도와 `torch.compile`을 지원하는 학습 루프를 실행합니다.
- [PEFT](peft.md): 모델의 모든 가중치 대신 작은 어댑터를 학습합니다.
- [FSDP](fsdp.md): 모델의 매개변수를 여러 GPU에 샤딩해 하나의 GPU에 들어가지 않는 모델을 학습합니다.
- [텐서 병렬 처리](tensor_parallelism.md): 각 가중치 행렬을 여러 GPU로 나누어 모든 GPU가 각 레이어의 일부를 계산하게 합니다.
- [전문가 병렬 처리](expert_parallelism.md): 전문가 혼합(MoE) 모델의 전문가를 서로 다른 GPU에 배치하고 토큰을 해당 전문가로 보냅니다.


## 메모리를 줄이고 더 빠르게 실행하기

모델을 하드웨어에 맞추고 속도를 높입니다.


- [양자화](quantization/overview.md): 가중치를 더 적은 비트로 저장해 모델에 필요한 메모리를 줄입니다.
- [커널](kernel_doc/overview.md): 하드웨어에 맞게 미리 컴파일된 연산을 Hub에서 불러옵니다.
- [어텐션 백엔드](attention_interface.md): 모델을 변경하지 않고 어텐션 구현을 전환합니다.


## 모델 추가하거나 변경하기

Transformers에 모델을 추가하거나 기존 모델을 수정합니다.


- [모듈식 Transformers](modular_transformers.md): 기존 모델을 상속해 모델을 추가합니다. 변환기가 독립적인 파일을 생성합니다.
- [모델 구조 규칙](modeling_rules.md): 검사기가 모든 modeling, modular, configuration 파일에 적용하는 규칙을 따릅니다.
- [모델 테스트 작성하기](testing.md): 모델별 테스트 코드를 조금만 작성하면 테스트 믹스인이 이를 바탕으로 100개가 넘는 테스트를 생성합니다.
