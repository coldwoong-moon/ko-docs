<!-- 원문: https://deepeval.com/docs/benchmarks-squad | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# SQuAD

**SQuAD(Stanford Question Answering Dataset)**는 언어 모델의 독해 능력을 테스트하도록 설계된 QA 벤치마크입니다. 질문과 답의 쌍 100K개(검증 세트의 10K개 포함)로 구성되며, 각 답은 함께 제공되는 독해 지문에서 직접 가져온 텍스트 조각입니다. 데이터셋과 그 구축 방법을 더 알아보려면 [여기에서 원본 SQuAD 논문을 읽을 수 있습니다](https://arxiv.org/pdf/1606.05250).

!!! info "Info"
    SQuAD는 **상위 10K개 Wikipedia 문서에서 문서 536개**를 표본으로 뽑아 구축되었습니다. 총 23,215개의 단락을 추출했으며, 이 단락들에 대한 질문과 답의 쌍을 수작업으로 선별했습니다.

## 인수

`SQuAD` 벤치마크를 사용할 때 선택적 인수는 **3개**입니다.

- [선택 사항] `tasks`: 모델 평가의 주제 영역을 지정하는 작업(`SQuADTask` 열거형) 리스트입니다. 기본적으로 모든 작업으로 설정됩니다. `SQuADTask` 열거형의 목록은 [여기](#squad-tasks)에서 확인할 수 있습니다.
- [선택 사항] `n_shots`: 퓨샷 학습에 사용할 예제의 수입니다. 기본값은 **5로 설정**되며 **5를 초과할 수 없습니다**.
- [선택 사항] `evaluation_model`: 점수 산정에 사용할 OpenAI의 GPT 모델을 지정하는 문자열, **또는** `DeepEvalBaseLLM` 타입의 [모든 사용자 지정 LLM 모델](metrics-introduction.md#configure-llm-judges)입니다. 기본값은 `gpt-5.4`입니다.

!!! note "Note"
    대부분의 벤치마크와 달리 ``deepeval``의 SQuAD 구현에는 `evaluation_model`이 필요합니다. **LLM-as-a-judge**를 사용해 맥락이 주어졌을 때 예측과 예상 출력이 일치하는지 판단하는 이진 점수를 생성합니다.

## 사용법

아래 코드는 사용자 지정 `mistral_7b` 모델(모든 사용자 지정 LLM을 사용하는 방법을 알아보려면 [여기를 클릭](../guides/guides-using-custom-llms.md)하세요)을 3샷 프롬프팅을 사용해 `SQuAD`의 약학과 노르만족에 관한 지문으로 평가합니다.

```python
from deepeval.benchmarks import SQuAD
from deepeval.benchmarks.tasks import SQuADTask

# Define benchmark with specific tasks and shots
benchmark = SQuAD(
    tasks=[SQuADTask.PHARMACY, SQuADTask.NORMANS],
    n_shots=3
)

# Replace 'mistral_7b' with your own custom model
benchmark.evaluate(model=mistral_7b)
print(benchmark.overall_score)
```

이 벤치마크의 `overall_score` 범위는 0에서 1까지이며, 1은 완벽한 성능을, 0은 정답이 없음을 나타냅니다. 모델의 점수는 LLM-as-a-judge를 기반으로 하며, 예측한 답이 지문의 맥락에 따라 예상 출력과 일치하는지 평가해 계산합니다.

예를 들어 질문이 "How many atoms are present?"이고 모델이 "two atoms"라고 예측하면, LLM-as-a-judge는 정확한 텍스트 일치가 아니라 의미상 동등한지를 평가해 이 답이 예상 답 "2"와 일치하는지 판단합니다.

## SQuAD 작업

`SQuADTask` 열거형은 SQuAD 벤치마크에서 다루는 다양한 범주를 분류합니다.

```python
from deepeval.benchmarks.tasks import SQuADTask

math_qa_tasks = [SQuADTask.PHARMACY]
```

다음은 사용할 수 있는 작업의 전체 목록입니다.

- `PHARMACY`
- `NORMANS`
- `HUGUENOT`
- `DOCTOR_WHO`
- `OIL_CRISIS_1973`
- `COMPUTATIONAL_COMPLEXITY_THEORY`
- `WARSAW`
- `AMERICAN_BROADCASTING_COMPANY`
- `CHLOROPLAST`
- `APOLLO_PROGRAM`
- `TEACHER`
- `MARTIN_LUTHER`
- `ECONOMIC_INEQUALITY`
- `YUAN_DYNASTY`
- `SCOTTISH_PARLIAMENT`
- `ISLAMISM`
- `UNITED_METHODIST_CHURCH`
- `IMMUNE_SYSTEM`
- `NEWCASTLE_UPON_TYNE`
- `CTENOPHORA`
- `FRESNO_CALIFORNIA`
- `STEAM_ENGINE`
- `PACKET_SWITCHING`
- `FORCE`
- `JACKSONVILLE_FLORIDA`
- `EUROPEAN_UNION_LAW`
- `SUPER_BOWL_50`
- `VICTORIA_AND_ALBERT_MUSEUM`
- `BLACK_DEATH`
- `CONSTRUCTION`
- `SKY_UK`
- `UNIVERSITY_OF_CHICAGO`
- `VICTORIA_AUSTRALIA`
- `FRENCH_AND_INDIAN_WAR`
- `IMPERIALISM`
- `PRIVATE_SCHOOL`
- `GEOLOGY`
- `HARVARD_UNIVERSITY`
- `RHINE`
- `PRIME_NUMBER`
- `INTERGOVERNMENTAL_PANEL_ON_CLIMATE_CHANGE`
- `AMAZON_RAINFOREST`
- `KENYA`
- `SOUTHERN_CALIFORNIA`
- `NIKOLA_TESLA`
- `CIVIL_DISOBEDIENCE`
- `GENGHIS_KHAN`
- `OXYGEN`

## 자주 묻는 질문

??? question "`SQuAD` 벤치마크는 무엇을 측정하나요?"
    SQuAD는 각 답이 함께 제공되는 Wikipedia 지문에서 직접 가져온 텍스트 조각인 질문과 답의 쌍으로 언어 모델의 독해력을 테스트합니다. 검증 세트의 10K개를 포함해 질문과 답의 쌍 100K개가 들어 있습니다. 벤치마크 전반의 점수 산정 방식은 [벤치마크 소개](benchmarks-introduction.md)를 참고하세요.

??? question "deepeval에서 `SQuAD`의 점수는 어떻게 매기나요?"
    대부분의 벤치마크와 달리 deepeval의 SQuAD 구현은 **LLM-as-a-judge**를 사용해, 지문의 맥락이 주어졌을 때 예측이 예상 출력과 일치하는지 판단하는 이진 점수를 생성합니다. **정확한 일치**에 의존하지 않고 의미상 동등한지를 평가하므로, "two atoms"라는 답도 예상 답 "2"와 일치할 수 있습니다.

??? question "`SQuAD`에 `evaluation_model`이 필요한 이유는 무엇인가요?"
    LLM-as-a-judge가 점수를 매기므로 `evaluation_model`을 제공해야 합니다. OpenAI의 GPT 모델 중 하나를 나타내는 문자열이나 `DeepEvalBaseLLM` 타입의 모든 사용자 지정 LLM을 받으며, 심사자가 예측과 예상 출력이 일치하는지 결정합니다.

??? question "`SQuAD`의 `n_shots` 기본값은 무엇인가요?"
    기본값은 `5`이며 이를 초과할 수 없습니다. 퓨샷 프롬프팅의 수를 낮추려면 `n_shots` 인수를 사용하세요.

??? question "`SQuAD`로 어떤 작업을 평가할 수 있나요?"
    `tasks` 인수에 `SQuADTask` 열거형의 리스트를 전달해 `PHARMACY`나 `NORMANS` 같은 특정 주제 영역을 대상으로 지정할 수 있습니다. 기본적으로 모든 작업을 평가합니다.

??? question "사용자 지정 LLM에서 `SQuAD`를 어떻게 실행하나요?"
    벤치마크를 정의한 다음 모델(예: 사용자 지정 `DeepEvalBaseLLM`)과 함께 `evaluate()`를 호출하고, 0에서 1까지의 범위를 갖는 `overall_score`를 읽습니다. 자세한 내용은 [LLM 벤치마크하기](benchmarks-introduction.md#benchmarking-your-llm)를 참고하세요.
