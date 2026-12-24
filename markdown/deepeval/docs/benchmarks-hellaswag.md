<!-- 원문: https://deepeval.com/docs/benchmarks-hellaswag | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# HellaSwag 벤치마크

**HellaSwag**는 문장 완성 작업으로 언어 모델의 상식 추론을 평가하도록 설계된 벤치마크입니다. 다양한 주제 영역에 걸친 과제 10,000개를 제공합니다. 자세한 내용은 [Hellaswag GitHub 페이지를 방문](https://github.com/rowanz/hellaswag)하세요.

!!! info "Info"
    `Hellaswag`는 상식 추론과 실제 상황에 대한 깊은 이해를 강조하므로, 모델이 **미묘하거나 복잡한 맥락에서 어려움을 겪는** 지점을 찾아내는 데 훌륭한 도구입니다.

## 인수

`HellaSwag` 벤치마크를 사용할 때 선택적 인수는 **2개**입니다.

- [선택 사항] `tasks`: 문장 완성 평가의 주제 영역을 지정하는 작업(`HellaSwagTask` 열거형) 리스트입니다. 기본적으로 모든 작업으로 설정됩니다. `HellaSwagTask` 열거형의 목록은 [여기](#hellaswag-tasks)에서 확인할 수 있습니다.
- [선택 사항] `n_shots`: 퓨샷 학습에 사용할 "샷"의 수입니다. 기본값은 **10으로 설정**되며 **15를 초과할 수 없습니다**.

!!! note "Note"
    `BIGBenchHard`와 달리 `HellaSwag` 벤치마크에는 CoT 프롬프팅이 없습니다.

## 사용법

아래 코드는 사용자 지정 `mistral_7b` 모델([**모든** 사용자 지정 LLM을 사용하는 방법을 알아보려면 여기를 클릭하세요](benchmarks-introduction.md#benchmarking-your-llm))이 'Trimming Branches or Hedges'와 'Baton Twirling' 주제에 관한 문장을 완성하는 능력을 5샷 학습을 사용해 평가합니다.

```python
from deepeval.benchmarks import HellaSwag
from deepeval.benchmarks.tasks import HellaSwagTask

# Define benchmark with specific tasks and shots
benchmark = HellaSwag(
    tasks=[HellaSwagTask.TRIMMING_BRANCHES_OR_HEDGES, HellaSwagTask.BATON_TWIRLING],
    n_shots=5
)

# Replace 'mistral_7b' with your own custom model
benchmark.evaluate(model=mistral_7b)
print(benchmark.overall_score)
```

이 벤치마크의 `overall_score` 범위는 0에서 1까지이며, 1은 완벽한 성능을, 0은 정답이 없음을 나타냅니다. 모델의 점수는 **정확한 일치**를 기반으로 하며, 전체 질문 수 대비 모델이 정확히 올바른 문자 답(예: 'A')을 내는 객관식 문장 완성 질문의 비율을 구해 계산합니다.

따라서 더 많은 퓨샷 프롬프트(`n_shots`)를 활용하면 모델이 정확히 올바른 형식으로 답을 생성하는 견고성이 크게 향상되고 전체 점수를 높일 수 있습니다.

## HellaSwag 작업

HellaSwagTask 열거형은 HellaSwag 벤치마크에서 다루는 다양한 범주를 분류합니다.

```python
from deepeval.benchmarks.tasks import HellaSwagTask

hella_tasks = [HellaSwagTask.APPLYING_SUNSCREEN]
```

다음은 사용할 수 있는 작업의 전체 목록입니다.

- `APPLYING_SUNSCREEN`
- `TRIMMING_BRANCHES_OR_HEDGES`
- `DISC_DOG`
- `WAKEBOARDING`
- `SKATEBOARDING`
- `WATERSKIING`
- `WASHING_HANDS`
- `SAILING`
- `PLAYING_CONGAS`
- `BALLET`
- `ROOF_SHINGLE_REMOVAL`
- `HAND_CAR_WASH`
- `KITE_FLYING`
- `PLAYING_POOL`
- `PLAYING_LACROSSE`
- `LAYUP_DRILL_IN_BASKETBALL`
- `HOME_AND_GARDEN`
- `PLAYING_BEACH_VOLLEYBALL`
- `CALF_ROPING`
- `SCUBA_DIVING`
- `MIXING_DRINKS`
- `PUTTING_ON_SHOES`
- `MAKING_A_LEMONADE`
- `UNCATEGORIZED`
- `ZUMBA`
- `PLAYING_BADMINTON`
- `PLAYING_BAGPIPES`
- `FOOD_AND_ENTERTAINING`
- `PERSONAL_CARE_AND_STYLE`
- `CRICKET`
- `SHOVELING_SNOW`
- `PING_PONG`
- `HOLIDAYS_AND_TRADITIONS`
- `ICE_FISHING`
- `BEACH_SOCCER`
- `TABLE_SOCCER`
- `SWIMMING`
- `BATON_TWIRLING`
- `JAVELIN_THROW`
- `SHOT_PUT`
- `DOING_CRUNCHES`
- `POLISHING_SHOES`
- `TRAVEL`
- `USING_UNEVEN_BARS`
- `PLAYING_HARMONICA`
- `RELATIONSHIPS`
- `HIGH_JUMP`
- `MAKING_A_SANDWICH`
- `POWERBOCKING`
- `REMOVING_ICE_FROM_CAR`
- `SHAVING`
- `SHARPENING_KNIVES`
- `WELDING`
- `USING_PARALLEL_BARS`
- `HOME_CATEGORIES`
- `ROCK_CLIMBING`
- `SNOW_TUBING`
- `WASHING_FACE`
- `ASSEMBLING_BICYCLE`
- `TENNIS_SERVE_WITH_BALL_BOUNCING`
- `SHUFFLEBOARD`
- `DODGEBALL`
- `CAPOEIRA`
- `PAINTBALL`
- `DOING_A_POWERBOMB`
- `DOING_MOTOCROSS`
- `PLAYING_ICE_HOCKEY`
- `PHILOSOPHY_AND_RELIGION`
- `ARCHERY`
- `CARS_AND_OTHER_VEHICLES`
- `RUNNING_A_MARATHON`
- `THROWING_DARTS`
- `PAINTING_FURNITURE`
- `HAVING_AN_ICE_CREAM`
- `SLACKLINING`
- `CAMEL_RIDE`
- `ARM_WRESTLING`
- `HULA_HOOP`
- `SURFING`
- `PLAYING_PIANO`
- `GARGLING_MOUTHWASH`
- `PLAYING_ACCORDION`
- `HORSEBACK_RIDING`
- `PUTTING_IN_CONTACT_LENSES`
- `PLAYING_SAXOPHONE`
- `FUTSAL`
- `LONG_JUMP`
- `LONGBOARDING`
- `POLE_VAULT`
- `BUILDING_SANDCASTLES`
- `PLATFORM_DIVING`
- `PAINTING`
- `SPINNING`
- `CARVING_JACK_O_LANTERNS`
- `BRAIDING_HAIR`
- `YOUTH`
- `PLAYING_VIOLIN`
- `CANOEING`
- `CHEERLEADING`
- `PETS_AND_ANIMALS`
- `KAYAKING`
- `CLEANING_SHOES`
- `KNITTING`
- `BAKING_COOKIES`
- `DOING_FENCING`
- `PLAYING_GUITARRA`
- `USING_THE_ROWING_MACHINE`
- `GETTING_A_HAIRCUT`
- `MOOPING_FLOOR`
- `RIVER_TUBING`
- `CLEANING_SINK`
- `GROOMING_DOG`
- `DISCUS_THROW`
- `CLEANING_WINDOWS`
- `FINANCE_AND_BUSINESS`
- `HANGING_WALLPAPER`
- `ROPE_SKIPPING`
- `WINDSURFING`
- `KNEELING`
- `GETTING_A_PIERCING`
- `ROCK_PAPER_SCISSORS`
- `SPORTS_AND_FITNESS`
- `BREAKDANCING`
- `WALKING_THE_DOG`
- `PLAYING_DRUMS`
- `PLAYING_WATER_POLO`
- `BMX`
- `SMOKING_A_CIGARETTE`
- `BLOWING_LEAVES`
- `BULLFIGHTING`
- `DRINKING_COFFEE`
- `BATHING_DOG`
- `TANGO`
- `WRAPPING_PRESENTS`
- `PLASTERING`
- `PLAYING_BLACKJACK`
- `FUN_SLIDING_DOWN`
- `WORK_WORLD`
- `TRIPLE_JUMP`
- `TUMBLING`
- `SKIING`
- `DOING_KICKBOXING`
- `BLOW_DRYING_HAIR`
- `DRUM_CORPS`
- `SMOKING_HOOKAH`
- `MOWING_THE_LAWN`
- `VOLLEYBALL`
- `LAYING_TILE`
- `STARTING_A_CAMPFIRE`
- `SUMO`
- `HURLING`
- `PLAYING_KICKBALL`
- `MAKING_A_CAKE`
- `FIXING_THE_ROOF`
- `PLAYING_POLO`
- `REMOVING_CURLERS`
- `ELLIPTICAL_TRAINER`
- `HEALTH`
- `SPREAD_MULCH`
- `CHOPPING_WOOD`
- `BRUSHING_TEETH`
- `USING_THE_POMMEL_HORSE`
- `SNATCH`
- `CLIPPING_CAT_CLAWS`
- `PUTTING_ON_MAKEUP`
- `HAND_WASHING_CLOTHES`
- `HITTING_A_PINATA`
- `TAI_CHI`
- `GETTING_A_TATTOO`
- `DRINKING_BEER`
- `SHAVING_LEGS`
- `DOING_KARATE`
- `PLAYING_RUBIK_CUBE`
- `FAMILY_LIFE`
- `ROLLERBLADING`
- `EDUCATION_AND_COMMUNICATIONS`
- `FIXING_BICYCLE`
- `BEER_PONG`
- `IRONING_CLOTHES`
- `CUTTING_THE_GRASS`
- `RAKING_LEAVES`
- `PLAYING_SQUASH`
- `HOPSCOTCH`
- `INSTALLING_CARPET`
- `POLISHING_FURNITURE`
- `DECORATING_THE_CHRISTMAS_TREE`
- `PREPARING_SALAD`
- `PREPARING_PASTA`
- `VACUUMING_FLOOR`
- `CLEAN_AND_JERK`
- `COMPUTERS_AND_ELECTRONICS`
- `CROQUET`

## 자주 묻는 질문

??? question "`HellaSwag` 벤치마크는 무엇을 측정하나요?"
    `HellaSwag`는 문장 완성 작업으로 LLM의 **상식 추론**을 평가합니다. 다양한 주제 영역에 걸친 과제 10,000개를 제공하므로, 모델이 미묘하거나 복잡한 맥락에서 어려움을 겪는 지점을 찾아내는 데 유용합니다.

??? question "`HellaSwag`로 어떤 작업을 실행할 수 있나요?"
    `tasks` 인수에 `HellaSwagTask` 열거형의 리스트를 전달할 수 있습니다. 예를 들면 `TRIMMING_BRANCHES_OR_HEDGES`나 `BATON_TWIRLING`입니다. 기본적으로 사용할 수 있는 모든 작업을 평가합니다.

??? question "`HellaSwag`의 점수는 어떻게 매기나요?"
    `overall_score`의 범위는 0에서 1까지이며 **정확한 일치**를 기반으로 합니다. 즉, 모델이 정확히 올바른 문자 답(예: 'A')을 내는 객관식 문장 완성 질문의 비율입니다. 벤치마크 전반의 점수 산정 방식은 [벤치마크 소개](benchmarks-introduction.md)를 참고하세요.

??? question "`HellaSwag`의 `n_shots` 기본값은 무엇인가요?"
    `n_shots` 인수는 기본적으로 `10`으로 설정되며 **15를 초과할 수 없습니다**. 더 많은 퓨샷 프롬프트를 사용하면 모델이 정확히 올바른 형식으로 답을 생성하는 견고성을 높일 수 있습니다.

??? question "`HellaSwag`는 사고의 사슬 프롬프팅을 지원하나요?"
    아니요. `BigBenchHard`와 달리 `HellaSwag` 벤치마크에는 CoT 프롬프팅이 없습니다. 선택적 인수는 `tasks`와 `n_shots`뿐입니다.

??? question "사용자 지정 LLM에서 `HellaSwag`를 어떻게 실행하나요?"
    모델을 `DeepEvalBaseLLM`으로 감싸고, `HellaSwag(tasks=[...], n_shots=5)`로 벤치마크를 만든 다음, `benchmark.evaluate(model=mistral_7b)`를 호출하고 `benchmark.overall_score`를 읽습니다. 모든 사용자 지정 LLM을 사용하는 방법은 [벤치마크 안내](benchmarks-introduction.md#benchmarking-your-llm)를 참고하세요.
