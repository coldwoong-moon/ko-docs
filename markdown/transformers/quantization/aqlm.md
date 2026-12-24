<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/quantization/aqlm | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# AQLM

Additive Quantization of Language Models([AQLM](https://huggingface.co/papers/2401.06118))는 여러 가중치를 함께 양자화하고 가중치 사이의 상호 의존성을 활용합니다. AQLM은 가중치 8~16개 그룹을 여러 벡터 코드의 합으로 표현합니다.

AQLM은 [PEFT](https://huggingface.co/docs/peft) 라이브러리와 함께 [LoRA](https://huggingface.co/docs/peft/package_reference/lora) 파인튜닝도 지원하며, 추론과 학습을 더 빠르게 하는 [torch.compile](https://pytorch.org/tutorials/intermediate/torch_compile_tutorial.html)과 완전히 호환됩니다.

아래 명령을 실행해 GPU와 CPU 추론 및 학습용 커널을 지원하는 AQLM 라이브러리를 설치합니다.

```bash
pip install aqlm[gpu,cpu]
```

[`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)로 AQLM으로 양자화된 모델을 불러옵니다.

```python
from transformers import AutoTokenizer, AutoModelForCausalLM

quantized_model = AutoModelForCausalLM.from_pretrained(
    "ISTA-DASLab/Mixtral-8x7b-AQLM-2Bit-1x16-hf",
    dtype="auto", 
    device_map="auto"
)
```

## 구성

AQLM 양자화 구성은 주로 사용하는 코드북의 수와 비트 단위의 코드북 크기가 다릅니다. 가장 널리 쓰이는 구성과 지원되는 추론 커널은 아래와 같습니다.

| 커널 | 코드북 수 | 코드북 크기, 비트 | 표기 | 정확도 | 속도 향상 | 빠른 GPU 추론 | 빠른 CPU 추론 |
|---|---|---|---|---|---|---|---|
| Triton | K | N | KxN | - | 최대 ~0.7배 | ✅ | ❌ |
| CUDA | 1 | 16 | 1x16 | 최고 | 최대 ~1.3배 | ✅ | ❌ |
| CUDA | 2 | 8 | 2x8 | 양호 | 최대 ~3.0배 | ✅ | ❌ |
| Numba | K | 8 | Kx8 | 좋음 | 최대 ~4.0배 | ❌ | ✅ |

## 자료

모델을 양자화하는 방법, 양자화된 모델을 Hub에 푸시하는 방법 등 더 많은 예제는 AQLM 데모 [노트북](https://colab.research.google.com/drive/1-xZmBRXT5Fm3Ghn4Mwa2KRypORXb855X?usp=sharing)을 실행해 보세요.

더 많은 예제 데모 노트북은 AQLM [저장소](https://github.com/Vahe1994/AQLM)를 방문하세요.
