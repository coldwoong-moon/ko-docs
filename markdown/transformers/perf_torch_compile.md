<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/perf_torch_compile | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 추론용 torch.compile

[torch.compile](https://pytorch.org/tutorials/intermediate/torch_compile_tutorial.html)은 PyTorch 코드를 최적화된 커널로 컴파일해 추론 속도를 크게 높입니다. 이 기능은 [TorchDynamo](https://pytorch.org/docs/stable/torch.compiler_dynamo_overview.html)로 코드를 그래프로 컴파일하고 [TorchInductor](https://dev-discuss.pytorch.org/t/torchinductor-a-pytorch-native-compiler-with-define-by-run-ir-and-symbolic-shapes/747)로 그래프를 최적화된 커널로 다시 컴파일합니다. 강력한 최적화 도구이며, 많은 경우 코드 한 줄만 추가하면 됩니다.

모델을 torch.compile로 감싸면 모델을 컴파일해 최적화된 모델을 반환합니다.

```py
from transformers import AutoModelForCausalLM

model = AutoModelForCausalLM.from_pretrained("google/gemma-2b", device_map="auto")
compiled_model = torch.compile(model)
```

!!! tip

    torch.compile을 처음 호출하면 모델을 컴파일해야 하므로 느립니다. 컴파일된 모델을 이후에 호출할 때는 다시 컴파일할 필요가 없으므로 훨씬 빠릅니다.


컴파일 과정을 사용자 정의하는 매개변수가 여러 개 있습니다. 그중 더 중요한 두 가지를 아래에 나열합니다. 매개변수의 전체 목록은 torch.compile [문서](https://pytorch.org/docs/stable/generated/torch.compile.html)를 참고하세요.

## 모드

`mode` 매개변수는 컴파일에 여러 성능 옵션을 제공합니다. 여러 모드를 시도해 사용 사례에 가장 잘 맞는 것을 확인하세요.

- `default`는 속도와 메모리의 균형을 맞춘 옵션입니다.
- `reduce-overhead`는 메모리를 조금 더 사용하는 대신 Python 오버헤드를 줄이며, 더 빠를 수 있습니다.
- `max-autotune`은 가장 빠른 속도를 제공하지만 컴파일이 더 오래 걸립니다.

```py
from transformers import AutoModelForCausalLM

model = AutoModelForCausalLM.from_pretrained("google/gemma-2b", device_map="auto")
compiled_model = torch.compile(model, mode="reduce-overhead")
```

## Fullgraph

Fullgraph는 성능을 극대화하기 위해 모델 전체를 하나의 그래프로 컴파일하려고 합니다. 그래프 중단을 만나면 모델을 하나의 그래프로 컴파일할 수 없다는 뜻이므로 torch.compile에서 오류가 발생합니다.

```py
from transformers import AutoModelForCausalLM

model = AutoModelForCausalLM.from_pretrained("google/gemma-2b", device_map="auto")
compiled_model = torch.compile(model, mode="reduce-overhead", fullgraph=True)
```

## 벤치마크

여러 GPU와 배치 크기에서 여러 비전 작업에 같은 이미지를 사용해 torch.compile을 활성화했을 때와 비활성화했을 때의 평균 추론 시간(밀리초)을 비교한 성능 벤치마크는 아래 표를 참고하세요.

아래 표에서 **Subset**을 선택하면 여러 GPU는 물론, [PyTorch nightly](https://download.pytorch.org/whl/nightly/cu118) 2.1.0dev와 `reduce-overhead` 모드를 활성화한 torch.compile의 벤치마크로 전환할 수 있습니다.

[데모](https://huggingface.co/datasets/docs-benchmarks/compile-benchmarks/embed/viewer/A100/train)

## 다음 단계

- 학습에 torch.compile을 사용하는 방법은 [학습용 torch.compile](torch_compile.md) 가이드를 참고하세요.
