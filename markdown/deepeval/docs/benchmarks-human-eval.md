<!-- 원문: https://deepeval.com/docs/benchmarks-human-eval | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# HumanEval 벤치마크

**HumanEval** 벤치마크는 LLM의 코드 생성 능력을 평가하도록 설계된 데이터셋입니다. 간단한 소프트웨어 면접 질문에 견줄 만한, 직접 만든 프로그래밍 과제 164개로 구성됩니다. 자세한 내용은 [HumanEval GitHub 페이지를 방문](https://github.com/openai/human-eval)하세요.

!!! info "Info"
    `HumanEval`은 단순히 참조 해법과의 텍스트 유사도를 측정하는 대신 생성된 코드의 **기능적 정확성**을 평가합니다.

## 인수

`HumanEval` 벤치마크를 사용할 때 선택적 인수는 **2개**입니다.

- [선택 사항] `tasks`: **프로그래밍 작업 164개** 중 언어 모델에서 평가할 작업을 지정하는 작업(`HumanEvalTask` 열거형) 리스트입니다. 기본적으로 모든 작업으로 설정됩니다. `HumanEvalTask` 열거형에 대한 자세한 설명은 [여기](#humaneval-tasks)에서 확인할 수 있습니다.
- [선택 사항] `n`: pass@k 지표를 사용하는 모델 평가에서 작업마다 만드는 코드 생성 샘플의 수입니다. **기본값은 200으로 설정**됩니다. `pass@k` 지표와 `n` 매개변수에 대한 더 자세한 설명은 [여기](#passk-metric)에서 확인할 수 있습니다.

!!! caution "Caution"
    기본적으로 각 작업은 코드 생성 샘플의 수인 `n`에 지정된 대로 200번 평가됩니다. 즉, 기본적으로 LLM이 **같은 프롬프트로 200번** 호출됩니다.

## 사용법

아래 코드는 사용자 지정 `GPT-4` 모델([**모든** 사용자 지정 LLM을 사용하는 방법을 알아보려면 여기를 클릭하세요](benchmarks-introduction.md#benchmarking-your-llm))을 평가하며, 코드 생성 샘플 100개를 사용해 HAS_CLOSE_ELEMENTS와 SORT_NUMBERS 작업의 성능을 측정합니다.

```python
from deepeval.benchmarks import HumanEval
from deepeval.benchmarks.tasks import HumanEvalTask

# Define benchmark with specific tasks and number of code generations
benchmark = HumanEval(
    tasks=[HumanEvalTask.HAS_CLOSE_ELEMENTS, HumanEvalTask.SORT_NUMBERS],
    n=100
)

# Replace 'gpt_4' with your own custom model
benchmark.evaluate(model=gpt_4, k=10)
print(benchmark.overall_score)
```

**HumanEval 평가를 수행하려면 사용자 지정 모델에** `generate_samples` **메서드를 반드시 정의해야 합니다**. 또한 `evaluate`를 호출할 때 `pass@k` 지표에서 선택할 상위 샘플의 수인 `k`를 제공해야 합니다.

```python
# Define a custom GPT-4 model class
class GPT4Model(DeepEvalBaseLLM):
        ...
    def generate_samples(
        self, prompt: str, n: int, temperature: float
    ) -> Tuple[AIMessage, float]:
        chat_model = self.load_model()
        og_parameters = {"n": chat_model.n, "temp": chat_model.temperature}
        chat_model.n = n
        chat_model.temperature = temperature
        generations = chat_model._generate([HumanMessage(prompt)]).generations
        completions = [r.text for r in generations]
        return completions
        ...

gpt_4 = GPT4Model()
```

이 벤치마크의 `overall_score` 범위는 0에서 1까지이며, 1은 완벽한 성능을, 0은 정답이 없음을 나타냅니다. 모델의 점수는 **pass@k** 지표를 기반으로 하며, 전체 질문 수 대비 최소 k개 샘플에 대해 모델이 모든 테스트 케이스(문제당 평균 테스트 케이스 7.7개)를 통과하는 코드 생성의 비율을 구해 계산합니다.

## Pass@k 지표

pass@k 지표는 상위 k개 샘플 중 적어도 하나가 미리 정의된 단위 테스트를 통과하는지에 초점을 두고 생성된 코드 샘플의 **기능적 정확성**을 평가합니다. 다음 공식을 사용해, 선택한 k개 샘플이 모두 틀릴 확률의 여사건을 구해 이 확률을 계산합니다.

$$\text{pass@k} = 1 - \frac{C(n-c, k)}{C(n, k)}$$

여기서 C는 조합, n은 전체 샘플의 수, c는 올바른 샘플의 수, k는 선택한 상위 샘플의 수입니다.

n을 사용하면 평가 지표가 생성된 출력의 전체 범위를 고려하므로, 대표성이 없을 수 있는 소수의 샘플만 고려할 때 생길 수 있는 편향의 위험을 줄이는 데 도움이 됩니다.

## HumanEval 작업

HumanEvalTask 열거형은 HumanEval 벤치마크에서 다루는 다양한 주제 영역을 분류합니다.

```python
from deepeval.benchmarks.tasks import HumanEvalTask

human_eval_tasks = [HumanEvalTask.HAS_CLOSE_ELEMENTS]
```

다음은 사용할 수 있는 모든 작업의 전체 목록입니다.

- `HAS_CLOSE_ELEMENTS`
- `SEPARATE_PAREN_GROUPS`
- `TRUNCATE_NUMBER`
- `BELOW_ZERO`
- `MEAN_ABSOLUTE_DEVIATION`
- `INTERSPERSE`
- `PARSE_NESTED_PARENS`
- `FILTER_BY_SUBSTRING`
- `SUM_PRODUCT`
- `ROLLING_MAX`
- `MAKE_PALINDROME`
- `STRING_XOR`
- `LONGEST`
- `GREATEST_COMMON_DIVISOR`
- `ALL_PREFIXES`
- `STRING_SEQUENCE`
- `COUNT_DISTINCT_CHARACTERS`
- `PARSE_MUSIC`
- `HOW_MANY_TIMES`
- `SORT_NUMBERS`
- `FIND_CLOSEST_ELEMENTS`
- `RESCALE_TO_UNIT`
- `FILTER_INTEGERS`
- `STRLEN`
- `LARGEST_DIVISOR`
- `FACTORIZE`
- `REMOVE_DUPLICATES`
- `FLIP_CASE`
- `CONCATENATE`
- `FILTER_BY_PREFIX`
- `GET_POSITIVE`
- `IS_PRIME`
- `FIND_ZERO`
- `SORT_THIRD`
- `UNIQUE`
- `MAX_ELEMENT`
- `FIZZ_BUZZ`
- `SORT_EVEN`
- `DECODE_CYCLIC`
- `PRIME_FIB`
- `TRIPLES_SUM_TO_ZERO`
- `CAR_RACE_COLLISION`
- `INCR_LIST`
- `PAIRS_SUM_TO_ZERO`
- `CHANGE_BASE`
- `TRIANGLE_AREA`
- `FIB4`
- `MEDIAN`
- `IS_PALINDROME`
- `MODP`
- `DECODE_SHIFT`
- `REMOVE_VOWELS`
- `BELOW_THRESHOLD`
- `ADD`
- `SAME_CHARS`
- `FIB`
- `CORRECT_BRACKETING`
- `MONOTONIC`
- `COMMON`
- `LARGEST_PRIME_FACTOR`
- `SUM_TO_N`
- `DERIVATIVE`
- `FIBFIB`
- `VOWELS_COUNT`
- `CIRCULAR_SHIFT`
- `DIGITSUM`
- `FRUIT_DISTRIBUTION`
- `PLUCK`
- `SEARCH`
- `STRANGE_SORT_LIST`
- `WILL_IT_FLY`
- `SMALLEST_CHANGE`
- `TOTAL_MATCH`
- `IS_MULTIPLY_PRIME`
- `IS_SIMPLE_POWER`
- `IS_CUBE`
- `HEX_KEY`
- `DECIMAL_TO_BINARY`
- `IS_HAPPY`
- `NUMERICAL_LETTER_GRADE`
- `PRIME_LENGTH`
- `STARTS_ONE_ENDS`
- `SOLVE`
- `ANTI_SHUFFLE`
- `GET_ROW`
- `SORT_ARRAY`
- `ENCRYPT`
- `NEXT_SMALLEST`
- `IS_BORED`
- `ANY_INT`
- `ENCODE`
- `SKJKASDKD`
- `CHECK_DICT_CASE`
- `COUNT_UP_TO`
- `MULTIPLY`
- `COUNT_UPPER`
- `CLOSEST_INTEGER`
- `MAKE_A_PILE`
- `WORDS_STRING`
- `CHOOSE_NUM`
- `ROUNDED_AVG`
- `UNIQUE_DIGITS`
- `BY_LENGTH`
- `EVEN_ODD_PALINDROME`
- `COUNT_NUMS`
- `MOVE_ONE_BALL`
- `EXCHANGE`
- `HISTOGRAM`
- `REVERSE_DELETE`
- `ODD_COUNT`
- `MINSUBARRAYSUM`
- `MAX_FILL`
- `SELECT_WORDS`
- `GET_CLOSEST_VOWEL`
- `MATCH_PARENS`
- `MAXIMUM`
- `SOLUTION`
- `ADD_ELEMENTS`
- `GET_ODD_COLLATZ`
- `VALID_DATE`
- `SPLIT_WORDS`
- `IS_SORTED`
- `INTERSECTION`
- `PROD_SIGNS`
- `MINPATH`
- `TRI`
- `DIGITS`
- `IS_NESTED`
- `SUM_SQUARES`
- `CHECK_IF_LAST_CHAR_IS_A_LETTER`
- `CAN_ARRANGE`
- `LARGEST_SMALLEST_INTEGERS`
- `COMPARE_ONE`
- `IS_EQUAL_TO_SUM_EVEN`
- `SPECIAL_FACTORIAL`
- `FIX_SPACES`
- `FILE_NAME_CHECK`
- `WORDS_IN_SENTENCE`
- `SIMPLIFY`
- `ORDER_BY_POINTS`
- `SPECIALFILTER`
- `GET_MAX_TRIPLES`
- `BF`
- `SORTED_LIST_SUM`
- `X_OR_Y`
- `DOUBLE_THE_DIFFERENCE`
- `COMPARE`
- `STRONGEST_EXTENSION`
- `CYCPATTERN_CHECK`
- `EVEN_ODD_COUNT`
- `INT_TO_MINI_ROMAN`
- `RIGHT_ANGLE_TRIANGLE`
- `FIND_MAX`
- `EAT`
- `DO_ALGEBRA`
- `STRING_TO_MD5`
- `GENERATE_INTEGERS`

## 자주 묻는 질문

??? question "`HumanEval` 벤치마크는 무엇을 측정하나요?"
    `HumanEval`은 간단한 소프트웨어 면접 질문에 견줄 만한, 직접 만든 프로그래밍 과제 164개를 사용해 LLM의 코드 생성 능력을 평가합니다. 참조 해법과의 텍스트 유사도가 아니라 생성된 코드의 **기능적 정확성**을 평가합니다.

??? question "`HumanEval`로 어떤 작업을 실행할 수 있나요?"
    `tasks` 인수에 `HumanEvalTask` 열거형의 리스트를 전달할 수 있습니다. 예를 들면 `HAS_CLOSE_ELEMENTS`나 `SORT_NUMBERS`입니다. 기본적으로 프로그래밍 작업 164개를 모두 평가합니다.

??? question "`HumanEval`의 점수는 어떻게 매기나요?"
    `overall_score`의 범위는 0에서 1까지이며 **pass@k** 지표를 기반으로 합니다. 즉, 최소 k개 샘플에 대해 모든 테스트 케이스(문제당 평균 7.7개)를 통과하는 코드 생성의 비율입니다. 벤치마크 전반의 점수 산정 방식은 [벤치마크 소개](benchmarks-introduction.md)를 참고하세요.

??? question "`n` 인수는 무엇을 제어하나요?"
    `n`은 작업마다 생성하는 코드 생성 샘플의 수이며 `pass@k` 지표에서 사용됩니다. 기본값은 `200`으로 설정되므로, 값을 낮추지 않으면 작업마다 LLM이 **같은 프롬프트로 200번** 호출됩니다.

??? question "`n`과 `k`의 차이는 무엇인가요?"
    `n`은 작업마다 생성하는 전체 샘플의 수이고, `k`는 `pass@k` 지표에서 선택하는 상위 샘플의 수입니다. `k`는 `evaluate()`를 호출할 때 제공합니다. 예를 들면 `benchmark.evaluate(model=gpt_4, k=10)`입니다.

??? question "사용자 지정 LLM에서 `HumanEval`을 어떻게 실행하나요?"
    `DeepEvalBaseLLM` 서브클래스에 `generate_samples` 메서드를 정의한 다음, `HumanEval(tasks=[...], n=100)`으로 벤치마크를 만들고 `benchmark.evaluate(model=gpt_4, k=10)`을 호출해야 합니다. 모든 사용자 지정 LLM을 사용하는 방법은 [벤치마크 안내](benchmarks-introduction.md#benchmarking-your-llm)를 참고하세요.
