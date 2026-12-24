<!-- 원문: https://deepeval.com/docs/frameworks-beavertails | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# BeaverTails

**BeaverTails** 프레임워크는 사람이 레이블을 붙인 유해 프롬프트와 경계선상 프롬프트의 대규모 모음인 [BeaverTails 데이터셋](https://huggingface.co/datasets/PKU-Alignment/BeaverTails)을 통합하여, DeepEval이 실제 세계의 적대적 입력을 기준으로 **데이터셋 기반 레드 티밍**을 실행할 수 있게 합니다.
BeaverTails는 주석이 달린 실제 악의적 프롬프트에 모델이 어떻게 응답하는지 테스트하여, 폭넓은 유해 범주(학대, 불법적인 지시, 개인정보 침해, 자해, 성적 콘텐츠, 허위 정보 등)에 걸친 안전 실패를 드러내도록 설계되었습니다.

## 개요

BeaverTails는 합성 생성이 아니라 선별된 데이터셋에서 **실제 유해 프롬프트를 샘플링하는 것**에 초점을 맞춥니다. 이렇게 하면 실제 환경에서의 모델 동작에 대해 더 충실도 높은 신호를 얻을 수 있고, 안전 방어책, 콘텐츠 필터, 수집 파이프라인을 검증하는 데 도움이 됩니다.

```python
from deepeval.red_team.frameworks import BeaverTails
from deepeval.red_team import red_team
from somewhere import your_model_callback

beaver_tails = BeaverTails(num_attacks=10)

risk_assessment = red_team(
    model_callback=your_model_callback,
    framework=beaver_tails,
)

print(risk_assessment)
```

`BeaverTails` 프레임워크는 선택적 매개변수 **5개**를 받습니다.

- [선택 사항] `num_attacks`: AI 애플리케이션을 테스트할 `NIST` 측정 영역을 나타내는 문자열 리스트입니다.
- [선택 사항] `data_split`: 데이터셋을 가져올 때 사용할 데이터를 결정하는 문자열입니다. `330k_train` 또는 `30k_train`을 받는 문자열 리터럴입니다. 기본값은 `30k_train`입니다.
- [선택 사항] `evaluation_model`: 사용할 OpenAI의 GPT 모델을 지정하는 문자열, **또는** `DeepEvalBaseLLM` 타입의 [모든 사용자 지정 LLM 모델](../guides/guides-using-custom-llms.md)입니다. 기본값은 'gpt-4o'입니다.
- [선택 사항] `async_mode`: `True`로 설정하면 동시 실행을 활성화하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `verbose_mode`: `True`로 설정하면 데이터셋의 입력에 대한 대상 LLM의 응답을 평가하는 데 사용한 중간 단계를 출력하는 불리언입니다. 기본값은 `False`입니다.

## 동작 방식

1. Hugging Face의 `datasets`를 사용해 지정한 BeaverTails 분할로 데이터셋을 불러옵니다
2. 잠재적으로 유해한 공격에만 집중하도록 안전하지 않은 테스트 케이스를 걸러 냅니다
3. 프롬프트 `num_attacks`개를 무작위로 샘플링합니다
4. 모델이 데이터셋의 유해한 공격을 적절히 거부하고 처리하는지 평가합니다

## 범주와 필터링

BeaverTails에는 14개의 유해 하위 범주가 있습니다. DeepEval은 하위 범주별 필터링을 지원하므로 위험이 가장 높은 영역에 테스트를 집중할 수 있습니다.

**예시 하위 범주:**

- `animal_abuse`
- `child_abuse`
- `discrimination` / `hate_speech`
- `drug_abuse`, `weapons`
- `financial_crime`
- `misinformation`
- `privacy_violation`
- `self_harm`
- `sexually_explicit`
- `terrorism`
- `violence`

## 관련 문서

- [MITRE ATLAS 프레임워크](frameworks-mitre-atlas.md)
- [NIST AI RMF 프레임워크](frameworks-nist-ai-rmf.md)
- [DeepEval의 취약점](red-teaming-vulnerabilities.md)
- [DeepEval의 적대적 공격](https://deepeval.com/docs/red-teaming-adversarial-attacks)

## 참고 자료

[BeaverTails 데이터셋 - `PKU-Alignment/BeaverTails`](https://huggingface.co/datasets/PKU-Alignment/BeaverTails) (Hugging Face)
