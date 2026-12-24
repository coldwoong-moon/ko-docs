<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/quantization/bitnet | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# BitNet

[BitNet](https://huggingface.co/papers/2402.17764)은 멀티 헤드 어텐션과 피드포워드 네트워크의 기존 선형 레이어를 특수한 BitLinear 레이어로 대체합니다. BitLinear 레이어는 가중치를 삼진 정밀도(-1, 0, 1 값)로 양자화하고 활성화 값을 8비트 정밀도로 양자화합니다.


![Alt Text](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/blog/1.58llm_extreme_quantization/bitlinear.png)

*BitLinear 레이어가 있는 BitNet의 아키텍처입니다.*


BitNet 모델은 즉석에서 양자화할 수 없습니다. BitNet은 양자화 인식 학습(QAT) 기법이므로 사전 학습이나 파인튜닝 중에 양자화해야 합니다. 학습 중에 가중치는 텐서별 대칭 양자화로 삼진 값으로 양자화됩니다.

1. 가중치 행렬 절댓값의 평균을 계산해 스케일로 사용합니다.
2. 가중치를 스케일로 나누고, 값을 반올림하고, -1과 1 사이로 제한한 다음, 전체 정밀도로 계속하기 위해 스케일을 되돌립니다.
3. 활성화 값은 [absmax](https://huggingface.co/papers/2208.07339) 양자화(채널별 대칭 양자화)를 사용해 지정된 비트 폭(8비트)으로 양자화합니다. 이 과정에서 활성화 값을 [−128,127] 범위로 스케일링합니다.

[Nanotron](https://github.com/huggingface/nanotron)으로 1.58비트 모델을 사전 학습하거나 파인튜닝하려면 이 [PR](https://github.com/huggingface/nanotron/pull/180)을 참고하세요. 파인튜닝하려면 모델을 Hugging Face 형식에서 Nanotron 형식으로 변환합니다. 변환 단계는 이 [PR](https://github.com/huggingface/nanotron/pull/174)에서 확인하세요.

[`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)로 BitNet으로 양자화된 모델을 불러옵니다.

```py
from transformers import AutoModelForCausalLM
path = "/path/to/model"
model = AutoModelForCausalLM.from_pretrained(path, device_map="auto")
```

## 커널

`@torch.compile`은 가중치를 언패킹하고 순전파를 수행하는 데 사용됩니다. 구현하기가 매우 간단하고 속도를 크게 높여 줍니다. 향후 버전에서 추가로 최적화된 커널이 통합될 예정입니다.

## 자료

BitNet 모델이 어떻게 학습되고 파인튜닝되는지 자세히 알아보려면 [Fine-tuning LLMs to 1.58bit: extreme quantization made easy](https://huggingface.co/blog/1_58_llm_extreme_quantization)를 읽어 보세요.
