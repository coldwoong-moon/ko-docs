<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/conversations | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 채팅 기초

채팅 모델은 메시지를 보내고 응답을 받을 수 있는 대화형 모델입니다. 2023년 중반 이후의 언어 모델은 대부분 채팅 모델이며 "instruct" 또는 "instruction-tuned" 모델이라고도 합니다. 채팅을 지원하지 않는 모델은 흔히 "base" 또는 "pretrained" 모델이라고 합니다.

일반적으로 더 크고 최신인 모델의 능력이 더 뛰어나지만, 특정 분야(의료, 법률 텍스트, 영어 이외의 언어 등)에 특화된 모델은 이런 큰 모델보다 나은 성능을 내는 경우가 많습니다. 사용 사례에 가장 적합한 모델을 찾으려면 [OpenLLM](https://hf.co/spaces/HuggingFaceH4/open_llm_leaderboard)과 [LMArena](https://lmarena.ai/leaderboard) 같은 리더보드를 활용해 보세요.

이 가이드에서는 명령줄에서 Transformers의 채팅 모델을 빠르게 불러오는 방법, 대화를 구성하고 형식을 지정하는 방법, [`TextGenerationPipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.TextGenerationPipeline)으로 채팅하는 방법을 보여 줍니다.

## chat CLI

[Transformers를 설치](installation.md)한 후에는 명령줄에서 직접 모델과 채팅할 수 있습니다. 아래 명령은 모델과의 대화형 세션을 시작하며, 세션이 시작될 때 몇 가지 기본 명령이 표시됩니다.

> 다음 명령을 사용하려면 [`transformers serve`가 실행 중](serve-cli/serving.md)인지 확인하세요.

```bash
transformers chat Qwen/Qwen2.5-0.5B-Instruct
```


![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/transformers-chat-cli.png)


`arg_1=value_1 arg_2=value_2 ...` 형식으로 임의의 `generate` 플래그를 지정해 CLI를 시작할 수 있습니다.

```bash
transformers chat Qwen/Qwen2.5-0.5B-Instruct do_sample=False max_new_tokens=10
```

전체 옵션 목록을 보려면 아래 명령을 실행하세요.

```bash
transformers chat -h
```

채팅은 [AutoClass](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto)를 기반으로 [텍스트 생성](llm_tutorial.md)과 [채팅](chat_templating.md)의 도구를 사용해 구현되어 있습니다. 내부적으로 `transformers serve` CLI를 사용합니다([문서](serve-cli/serving.md)).

## TextGenerationPipeline

[`TextGenerationPipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.TextGenerationPipeline)은 "채팅 모드"가 있는 고수준 텍스트 생성 클래스입니다. 대화형 모델이 감지되고 채팅 프롬프트의 [형식이 올바르면](llm_tutorial.md#prompt-format) 채팅 모드가 활성화됩니다.

채팅 모델은 메시지 리스트(채팅 기록)를 입력으로 받습니다. 각 메시지는 `role`과 `content` 키가 있는 딕셔너리입니다.
채팅을 시작하려면 `user` 메시지 하나를 추가합니다. 모델에 동작 방식을 지시하는 `system` 메시지를 선택적으로 포함할 수도 있습니다.

```py
chat = [
    {"role": "system", "content": "You are a helpful science assistant."},
    {"role": "user", "content": "Hey, can you explain gravity to me?"}
]
```

[`TextGenerationPipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.TextGenerationPipeline)을 만들고 `chat`을 전달합니다. 큰 모델에서는 [device_map="auto"](models.md#big-model-inference)로 설정하면 모델을 더 빨리 불러오고, 사용할 수 있는 가장 빠른 디바이스에 자동으로 배치할 수 있습니다.

```py
import torch
from transformers import pipeline

pipeline = pipeline(task="text-generation", model="HuggingFaceTB/SmolLM2-1.7B-Instruct", dtype="auto", device_map="auto")
response = pipeline(chat, max_new_tokens=512)
print(response[0]["generated_text"][-1]["content"])
```

제대로 동작하면 모델의 응답이 표시됩니다! 대화를 계속하려면
모델의 응답으로 채팅 기록을 업데이트해야 합니다. `chat`에 텍스트를 추가하거나(`assistant` 역할 사용),
가장 최근 응답을 포함한 전체 채팅 기록이 들어 있는 `response[0]["generated_text"]`를
읽으면 됩니다.

모델의 응답을 받은 후에는 새 `user` 메시지를 채팅 기록에 추가해 대화를 계속할 수 있습니다.

```py
chat = response[0]["generated_text"]
chat.append(
    {"role": "user", "content": "Woah! But can it be reconciled with quantum mechanics?"}
)
response = pipeline(chat, max_new_tokens=512)
print(response[0]["generated_text"][-1]["content"])
```

이 과정을 반복하면 원하는 만큼 대화를 계속할 수 있습니다. 적어도 모델의 컨텍스트 윈도가 부족해지거나
메모리가 부족해질 때까지는 가능합니다.

## 성능과 메모리 사용량

Transformers는 기본적으로 모델을 전체 `float32` 정밀도로 불러오며, 8B 모델이라면 약 32GB의 메모리가 필요합니다! 메모리 사용량을 줄이려면 `dtype="auto"` 인수를 사용하세요. 일반적으로 이 인수는 `bfloat16`으로 학습된 모델에 같은 데이터 타입을 사용합니다.

!!! tip

    사용할 수 있는 여러 양자화 백엔드에 관한 자세한 내용은 [양자화](quantization/overview.md) 문서를 참고하세요.


메모리 사용량을 더 낮추려면 [bitsandbytes](https://hf.co/docs/bitsandbytes/index)로 모델을 8비트나 4비트로 양자화할 수 있습니다. 원하는 양자화 설정으로 [`BitsAndBytesConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.BitsAndBytesConfig)를 만들고 파이프라인의 `model_kwargs` 매개변수에 전달합니다. 아래 예제는 모델을 8비트로 양자화합니다.

```py
from transformers import pipeline, BitsAndBytesConfig

quantization_config = BitsAndBytesConfig(load_in_8bit=True)
pipeline = pipeline(task="text-generation", model="meta-llama/Meta-Llama-3-8B-Instruct", device_map="auto", model_kwargs={"quantization_config": quantization_config})
```

일반적으로 모델 크기와 성능은 직접적인 상관관계가 있습니다. 생성되는 토큰마다 모든 활성 매개변수를 메모리에서 읽어야 하므로, 큰 모델은 메모리가 더 많이 필요할 뿐 아니라 더 느립니다.
이것이 LLM 텍스트 생성의 병목이며, 생성 속도를 높이는 주된 방법은 모델을 양자화하거나 메모리 대역폭이 더 높은 하드웨어를 사용하는 것입니다. 계산 성능을 추가하는 것은 큰 도움이 되지 않습니다.

더 작은 모델이 후보 토큰을 생성하고 더 큰 모델이 이를 검증하는 [추측 디코딩](assisted_decoding.md#speculative-decoding) 같은 기법도 시도해 볼 수 있습니다. 후보 토큰이 맞으면 큰 모델이 한 번에 둘 이상의 토큰을 생성할 수 있습니다. 이는 대역폭 병목을 크게 완화하고 생성 속도를 높입니다.

!!! tip


[Mixtral](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/mixtral), [Qwen2MoE](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/qwen2_moe), [GPT-OSS](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/gpt_oss) 같은 전문가 혼합(MoE) 모델은 매개변수가 많지만 각 토큰을 생성할 때 그중 작은 일부만 "활성화"합니다. 따라서 MoE 모델은 일반적으로 필요한 메모리 대역폭이 훨씬 적고 같은 크기의 일반 LLM보다 빠를 수 있습니다. 그러나 추측한 토큰이 늘어날 때마다 활성화되는 매개변수도 많아지므로, 추측 디코딩 같은 기법은 MoE 모델에서 효과가 없습니다.
