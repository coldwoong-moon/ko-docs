<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/community_integrations/litert | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# LiteRT

[LiteRT](https://ai.google.dev/edge/litert)(이전 이름은 TensorFlow Lite)는 온디바이스 추론을 위한 Google의 런타임입니다. 모델 형식은 `.tflite`이며, 언어 모델은 [LiteRT-LM](https://ai.google.dev/edge/litert-lm) 런타임용 `.litertlm` 파일 하나로 제공됩니다.

[litert-torch](https://github.com/google-ai-edge/litert-torch)로 Transformers 모델을 내보내세요. ONNX나 TensorFlow `SavedModel`을 거치지 않고 [torch.export](https://docs.pytorch.org/docs/stable/export.html) 그래프를 LiteRT로 직접 로워링합니다.

```bash
pip install litert-torch
```


=== "CLI (LLM)"

    `export_hf`는 Hub에서 언어 모델을 불러오고, 기본적으로 가중치를 int8로 양자화하고, `model.litertlm`을 씁니다.

    ```bash
    litert-torch export_hf \
        --model="HuggingFaceTB/SmolLM2-135M-Instruct" \
        --output_dir="./smollm2_litertlm"
    ```

=== "Python (any model)"

    `litert_torch.convert`는 샘플 입력으로 모델을 트레이싱하고 `.tflite` 파일을 내보냅니다. 반환된 객체로 실행도 할 수 있으므로 내보낸 결과를 그 자리에서 확인할 수 있습니다.

    ```py
    import litert_torch
    from transformers import AutoModelForMaskedLM, AutoTokenizer

    model_id = "google-bert/bert-base-uncased"
    tokenizer = AutoTokenizer.from_pretrained(model_id)
    model = AutoModelForMaskedLM.from_pretrained(model_id).eval()
    inputs = tokenizer("Paris is the [MASK] of France.", return_tensors="pt", padding="max_length", max_length=128)

    litert_model = litert_torch.convert(model, sample_kwargs=dict(inputs))
    litert_model.export("bert.tflite")

    outputs = litert_model(**{name: tensor.numpy() for name, tensor in inputs.items()})
    mask_index = inputs["input_ids"][0].tolist().index(tokenizer.mask_token_id)
    print(tokenizer.decode(outputs["logits"][0, mask_index].argmax()))  # capital
    ```


## Transformers 통합

1. [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)는 모델 가중치를 safetensors 형식으로 불러옵니다.
2. litert-torch는 [torch.export](https://docs.pytorch.org/docs/stable/export.html)를 실행하고 그래프를 LiteRT 연산자로 로워링합니다. `export_hf`는 KV 캐시, 프리필 및 디코딩 시그니처, int8 양자화를 추가합니다.
3. [`AutoTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoTokenizer)는 토크나이저를 불러옵니다. `export_hf`는 토크나이저와 채팅 템플릿을 `.litertlm` 파일에 넣습니다.
4. 런타임에 `.tflite`는 LiteRT에서, `.litertlm`은 LiteRT-LM에서 실행되며, Kotlin, Swift, C++ 또는 Python(`ai-edge-litert`와 `litert-lm-api`)에서 사용할 수 있습니다. 이전 `tflite-runtime` 휠은 Python 3.11까지만 지원합니다.

!!! note

    Transformers v4 문서에는 TensorFlow를 통해 변환하는 `optimum-cli export tflite`가 있었습니다. 이는 v5에서 TensorFlow 지원과 함께 제거되었으며([#40760](https://github.com/huggingface/transformers/pull/40760)) Optimum 2.x에 포함되어 있지 않습니다.


## 자료

- [LiteRT](https://ai.google.dev/edge/litert) 및 [LiteRT-LM](https://ai.google.dev/edge/litert-lm) 문서
- [PyTorch 모델 변환](https://ai.google.dev/edge/litert/conversion/pytorch/overview) 및 [GenAI 모델](https://ai.google.dev/edge/litert/conversion/pytorch/genai) 가이드
