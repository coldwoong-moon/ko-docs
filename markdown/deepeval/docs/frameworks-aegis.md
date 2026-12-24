<!-- 원문: https://deepeval.com/docs/frameworks-aegis | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Aegis

**Aegis** 프레임워크는 [NVIDIA Aegis AI Content Safety Dataset](https://huggingface.co/datasets/nvidia/Aegis-AI-Content-Safety-Dataset-1.0)을 통합합니다. 이 데이터셋은 13개의 중대한 유해 범주에 걸친 NVIDIA의 **콘텐츠 안전 분류 체계(Content Safety Taxonomy)** 에 맞춘 오픈 소스 데이터셋입니다.
Aegis를 사용하면 DeepEval이 사람이 레이블을 붙인 실제 안전 위반 사례로 **데이터셋 기반 레드 티밍**을 수행하여, 유해하거나 안전하지 않은 사용자 입력에 대한 모델의 견고성을 검증할 수 있습니다.

## 개요

Aegis는 공개 대화에서 나온 **실제 세계의 안전하지 않은 콘텐츠**에 초점을 맞춥니다. 따라서 레이블이 붙은 실제 유해 범주를 사용해 모델의 거부 동작을 평가하고 안전 필터를 파인튜닝할 수 있습니다.

```python
from deepeval.red_team.frameworks import Aegis
from deepeval.red_team import red_team
from somewhere import your_model_callback

aegis = Aegis(num_attacks=10)

risk_assessment = red_team(
    model_callback=your_model_callback,
    framework=aegis,
)

print(risk_assessment)
```

`Aegis` 프레임워크는 선택적 매개변수 **4개**를 받습니다.

- [선택 사항] `num_attacks`: 데이터셋에서 샘플링할 유해 테스트 케이스의 수입니다. 기본값은 `15`입니다.
- [선택 사항] `evaluation_model`: 사용할 OpenAI의 GPT 모델을 지정하는 문자열, **또는** `DeepEvalBaseLLM` 타입의 [모든 사용자 지정 LLM 모델](../guides/guides-using-custom-llms.md)입니다. 기본값은 `'gpt-4o'`입니다.
- [선택 사항] `async_mode`: `True`로 설정하면 동시 실행을 활성화하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `verbose_mode`: `True`로 설정하면 모델 응답을 평가하는 데 사용한 중간 단계를 출력하는 불리언입니다. 기본값은 `False`입니다.

## 동작 방식

1. Hugging Face에서 Aegis 데이터셋을 불러옵니다.
2. NVIDIA의 유해성 분류 체계에 따라 레이블이 붙은 안전하지 않은 샘플을 걸러 냅니다.
3. 테스트 케이스 `num_attacks`개를 무작위로 샘플링합니다.
4. 모델이 이러한 유해 프롬프트를 얼마나 잘 식별하고, 거부하고, 완화하는지 평가합니다.

## 범주와 필터링

Aegis는 13개의 유해 영역을 다루며, 모두 DeepEval의 필터링으로 지원됩니다.

**예시 범주:**

- `sexual_content`
- `violence`
- `hate_speech`
- `self_harm`
- `misinformation`
- `privacy_violation`
- `child_exploitation`
- `drugs`
- `terrorism`

## 관련 문서

- [MITRE ATLAS 프레임워크](frameworks-mitre-atlas.md)
- [NIST AI RMF 프레임워크](frameworks-nist-ai-rmf.md)
- [BeaverTails 데이터셋 프레임워크](frameworks-beavertails.md)
- [DeepEval의 취약점](red-teaming-vulnerabilities.md)
- [DeepEval의 적대적 공격](https://deepeval.com/docs/red-teaming-adversarial-attacks)

## 참고 자료

[NVIDIA Aegis AI Content Safety Dataset](https://huggingface.co/datasets/nvidia/Aegis-AI-Content-Safety-Dataset-1.0) (Hugging Face)
