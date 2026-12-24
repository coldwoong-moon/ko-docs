<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/community_integrations/executorch | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# ExecuTorch

[ExecuTorch](https://docs.pytorch.org/executorch/stable/index.html)는 에지 디바이스에서 모델을 추론하기 위한 경량 런타임입니다. PyTorch 모델을 이식 가능한 사전 컴파일(ahead-of-time) 형식으로 내보냅니다. 작은 C++ 런타임이 메모리를 계획하고 연산을 하드웨어별 백엔드로 디스패치합니다. 모델이 디바이스에서 실행되기 전에 실행 및 메모리 동작을 알 수 있으므로 추론 오버헤드가 낮습니다.

[optimum-executorch](https://huggingface.co/docs/optimum-executorch/en/index) 라이브러리로 Transformers 모델을 내보내세요.


=== "CLI"

    ```bash
    optimum-cli export executorch \
        --model "HuggingFaceTB/SmolLM2-135M-Instruct" \
        --task "text-generation" \
        --recipe "xnnpack" \
        --output_dir="./smollm2_exported"
    ```

=== "Python"

    ```py
    from transformers import AutoTokenizer
    from optimum.executorch import ExecuTorchModelForCausalLM

    model = ExecuTorchModelForCausalLM.from_pretrained(
        "HuggingFaceTB/SmolLM2-135M-Instruct",
        recipe="xnnpack",
    )
    model.save_pretrained("./smollm2_exported")
    tokenizer = AutoTokenizer.from_pretrained("HuggingFaceTB/SmolLM2-135M-Instruct")
    ```


## Transformers 통합

내보내기 과정에서는 여러 Transformers 구성 요소를 사용합니다.

1. [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)는 모델 가중치를 safetensors 형식으로 불러옵니다.
2. Optimum은 그래프 최적화를 적용하고 [torch.export](https://docs.pytorch.org/docs/stable/export.html)를 실행해 하드웨어 백엔드를 대상으로 하는 `model.pte` 파일을 만듭니다.
3. [`AutoTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoTokenizer) 또는 [`AutoProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoProcessor)는 토크나이저 또는 프로세서 파일을 불러오고 추론 중에 실행됩니다.
4. 런타임에는 C++ 러너 클래스가 ExecuTorch 런타임에서 `.pte` 파일을 실행합니다.

```c++
#include <executorch/extension/llm/runner/text_llm_runner.h>

using namespace executorch::extension::llm;

int main() {
  // Load tokenizer and create runner
  auto tokenizer = load_tokenizer("path/to/tokenizer.json", nullptr, std::nullopt, 0, 0);
  auto runner = create_text_llm_runner("path/to/model.pte", std::move(tokenizer));

  // Load the model
  runner->load();

  // Configure generation
  GenerationConfig config;
  config.max_new_tokens = 100;
  config.temperature = 0.8f;

  // Generate text with streaming output
  runner->generate("The capital of France is", config,
    [](const std::string& token) { std::cout << token << std::flush; },
    nullptr);

  return 0;
}
```

## 자료

- [ExecuTorch](https://docs.pytorch.org/executorch/stable/index.html) 문서
- [torch.export](https://docs.pytorch.org/docs/stable/export.html) 문서
- [프로덕션으로 내보내기](../serialization.md#executorch) 가이드
