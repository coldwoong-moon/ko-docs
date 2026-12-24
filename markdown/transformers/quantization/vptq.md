<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/quantization/vptq | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# VPTQ

[Vector Post-Training Quantization(VPTQ)](https://github.com/microsoft/VPTQ)은 벡터 양자화를 활용해 LLM을 매우 낮은 비트 폭(<2비트)으로 양자화하는 학습 후 양자화(PTQ) 방법입니다. VPTQ는 재학습 없이 70B, 심지어 405B 모델도 1~2비트로 압축하면서 높은 정확도를 유지할 수 있습니다. 405B 모델을 양자화하는 데 약 17시간이 걸리는 가벼운 양자화 알고리즘입니다. VPTQ는 디코딩 오버헤드가 낮고 처리량이 높으며 첫 토큰까지의 시간(TTFT)이 짧은 민첩한 양자화 추론이 특징입니다.

아래 명령을 실행해 NVIDIA와 AMD GPU에서 효율적인 추론 커널을 제공하는 VPTQ를 설치합니다.

```bash
pip install vptq
```

[VPTQ-community](https://huggingface.co/VPTQ-community)는 VPTQ로 양자화된 모델 모음을 제공합니다. 모델 이름에는 비트 폭에 관한 정보가 들어 있습니다(코드북, 매개변수, 패딩 오버헤드 제외). [Meta-Llama-3.1-70B-Instruct-v8-k65536-256-woft] 모델을 예로 들어 보겠습니다.

- 모델 이름은 Meta-Llama-3.1-70B-Instruct입니다.
- 중심점의 수는 65536(2^16)입니다.
- 잔차 중심점의 수는 256(2^8)입니다.

등가 비트 폭은 다음과 같이 계산합니다.

- 인덱스: log2(65536) = 16 / 8 = 2비트
- 잔차 인덱스: log2(256) = 8 / 8 = 1비트
- 전체 비트 폭: 2 + 1 = 3비트

여기에서 70B * 3비트 / 8비트/바이트를 계산하면 모델 크기를 총 26.25GB로 추정할 수 있습니다.

[`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)로 VPTQ로 양자화된 모델을 불러옵니다.

```py
from transformers import AutoTokenizer, AutoModelForCausalLM

quantized_model = AutoModelForCausalLM.from_pretrained(
    "VPTQ-community/Meta-Llama-3.1-70B-Instruct-v16-k65536-65536-woft",
    dtype="auto", 
    device_map="auto"
)
```

자체 모델을 양자화하려면 [VPTQ 양자화 알고리즘 튜토리얼](https://github.com/microsoft/VPTQ/blob/algorithm/algorithm.md)을 참고하세요.

## 벤치마크

VPTQ는 여러 크기의 모델에서 더 낮은 양자화 오버헤드로 더 높은 정확도와 처리량을 달성합니다. 다음 실험 결과는 참고용일 뿐이며, 합리적인 매개변수를 사용하면 VPTQ가 특히 모델 정확도와 추론 속도 면에서 더 나은 결과를 낼 수 있습니다.

| 모델 | 비트 폭 | W2↓ | C4↓ | AvgQA↑ | tok/s↑ | mem(GB) | cost/h↓ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| LLaMA-2 7B | 2.02 | 6.13 | 8.07 | 58.2 | 39.9 | 2.28 | 2 |
| | 2.26 | 5.95 | 7.87 | 59.4 | 35.7 | 2.48 | 3.1 |
| LLaMA-2 13B | 2.02 | 5.32 | 7.15 | 62.4 | 26.9 | 4.03 | 3.2 |
| | 2.18 | 5.28 | 7.04 | 63.1 | 18.5 | 4.31 | 3.6 |
| LLaMA-2 70B | 2.07 | 3.93 | 5.72 | 68.6 | 9.7 | 19.54 | 19 |
| | 2.11 | 3.92 | 5.71 | 68.7 | 9.7 | 20.01 | 19 |

## 자료

VPTQ 온라인 데모 [Space](https://huggingface.co/spaces/microsoft/VPTQ)에서 VPTQ의 예제 데모를 보거나 VPTQ 추론 [노트북](https://colab.research.google.com/github/microsoft/VPTQ/blob/main/notebooks/vptq_example.ipynb)을 실행해 보세요.

자세한 내용은 VPTQ [논문](https://huggingface.co/papers/2409.17066)을 읽어 보세요.
