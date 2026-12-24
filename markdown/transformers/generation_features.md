<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/generation_features | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 생성 기능

[`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate) API는 이를 바탕으로 애플리케이션을 만드는 데 유용한 몇 가지 기능을 지원합니다.

이 가이드에서는 이런 기능을 사용하는 방법을 보여 줍니다.

## 스트리밍

스트리밍은 텍스트가 생성되는 즉시 반환하기 시작하므로, 생성된 전체 응답이 한꺼번에 나올 때까지 기다릴 필요가 없습니다. 체감 지연 시간을 줄이고 사용자가 생성 진행 상황을 볼 수 있게 하므로 사용자 대상 애플리케이션에서 중요합니다.


![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/tgi/streaming-generation-visual-dark_360.gif)


!!! tip

    스트리밍에 관한 자세한 내용은 [Text Generation Inference](https://huggingface.co/docs/text-generation-inference/en/conceptual/streaming) 문서에서 알아보세요.


토크나이저로 [`TextStreamer`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.TextStreamer)의 인스턴스를 만듭니다. [`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)의 `streamer` 매개변수에 [`TextStreamer`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.TextStreamer)를 전달해 출력을 한 번에 한 단어씩 스트리밍합니다.

```py
from transformers import AutoModelForCausalLM, AutoTokenizer, TextStreamer

tokenizer = AutoTokenizer.from_pretrained("openai-community/gpt2")
model = AutoModelForCausalLM.from_pretrained("openai-community/gpt2")
inputs = tokenizer(["The secret to baking a good cake is "], return_tensors="pt")
streamer = TextStreamer(tokenizer)

_ = model.generate(**inputs, streamer=streamer, max_new_tokens=20)
```

`streamer` 매개변수는 [`put`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.TextStreamer.put)과 [`end`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.TextStreamer.end) 메서드가 있는 모든 클래스와 호환됩니다. [`put`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.TextStreamer.put)은 새 토큰을 푸시하고 [`end`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.TextStreamer.end)는 생성의 끝을 표시합니다. 이 두 메서드만 포함하면 자체 스트리머 클래스를 만들 수 있으며, Transformers의 기본 스트리머 클래스를 사용해도 됩니다.

## 워터마킹

워터마킹은 텍스트가 생성된 것인지 감지하는 데 유용합니다. Transformers의 [워터마킹 전략](https://hf.co/papers/2306.04634)은 토큰의 일부를 무작위로 녹색으로 "칠합니다". 녹색 토큰을 생성할 때는 로짓에 작은 편향을 더하므로 생성될 확률이 높아집니다. 녹색 토큰의 비율을 사람이 작성한 텍스트에서 일반적으로 나타나는 녹색 토큰의 양과 비교하면 생성된 텍스트를 감지할 수 있습니다.

워터마킹은 Transformers의 모든 생성 모델에서 지원되며, 워터마크가 있는 텍스트를 감지하는 데 별도의 분류 모델이 필요하지 않습니다.

로짓에 더할 편향 값과 워터마킹 알고리즘으로 [`WatermarkingConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.WatermarkingConfig)를 만듭니다. 아래 예제는 녹색 토큰 선택이 현재 토큰에만 의존하는 `"selfhash"` 알고리즘을 사용합니다. [`WatermarkingConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.WatermarkingConfig)를 [`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)에 전달합니다.

!!! tip

    [`WatermarkDetector`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.WatermarkDetector) 클래스는 생성된 텍스트에 있는 녹색 토큰의 비율을 감지하므로, 프롬프트 텍스트가 생성된 텍스트보다 훨씬 길다면 프롬프트를 제거하는 것이 좋습니다. 패딩도 [`WatermarkDetector`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.WatermarkDetector)에 영향을 줄 수 있습니다.


```py
from transformers import AutoTokenizer, AutoModelForCausalLM, WatermarkDetector, WatermarkingConfig

model = AutoModelForCausalLM.from_pretrained("openai-community/gpt2")
tokenizer = AutoTokenizer.from_pretrained("openai-community/gpt2")
tokenizer.pad_token_id = tokenizer.eos_token_id
tokenizer.padding_side = "left"

inputs = tokenizer(["This is the beginning of a long story", "Alice and Bob are"], padding=True, return_tensors="pt")
input_len = inputs["input_ids"].shape[-1]

watermarking_config = WatermarkingConfig(bias=2.5, seeding_scheme="selfhash")
out = model.generate(**inputs, watermarking_config=watermarking_config, do_sample=False, max_length=20)
```

[`WatermarkDetector`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.WatermarkDetector)의 인스턴스를 만들고 모델 출력을 전달해 텍스트가 기계로 생성되었는지 감지합니다. [`WatermarkDetector`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.WatermarkDetector)에는 생성할 때 사용한 것과 같은 [`WatermarkingConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.WatermarkingConfig)가 있어야 합니다.

```py
detector = WatermarkDetector(model_config=model.config, device="cpu", watermarking_config=watermarking_config)
detection_out = detector(out, return_dict=True)
detection_out.prediction
array([True, True])
```
