<!-- 원문: https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/traditional/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 전통적인 NLP 지표

## 비LLM 문자열 유사도(Non LLM String Similarity)

`NonLLMStringSimilarity` 지표는 레벤슈타인(Levenshtein), 해밍(Hamming), 자로(Jaro) 같은 전통적인 문자열 거리 척도를 사용해 참조와 응답 사이의 유사도를 측정합니다. 이 지표는 대규모 언어 모델(LLM)에 의존하지 않고 `response`와 `reference` 텍스트의 유사도를 평가하는 데 유용합니다. 0에서 1 사이의 점수를 반환하며, 1은 응답과 참조가 완전히 일치함을 나타냅니다. 비LLM 기반 지표입니다.

### 예제

```python
from ragas.metrics.collections import NonLLMStringSimilarity, DistanceMeasure

# Create metric (no LLM/embeddings needed)
scorer = NonLLMStringSimilarity(distance_measure=DistanceMeasure.LEVENSHTEIN)

# Evaluate
result = await scorer.ascore(
    reference="The Eiffel Tower is located in Paris.",
    response="The Eiffel Tower is located in India.",
)
print(f"NonLLM String Similarity Score: {result.value}")
```

출력:

```
NonLLM String Similarity Score: 0.8918918918918919
```

!!! note "동기 사용법"
    동기 코드를 선호한다면 `.ascore()` 대신 `.score()` 메서드를 사용할 수 있습니다.
    
    ```python
    result = scorer.score(
        reference="The Eiffel Tower is located in Paris.",
        response="The Eiffel Tower is located in India.",
    )
    ```

### 구성

`DistanceMeasure`에서 사용 가능한 문자열 거리 척도를 선택할 수 있습니다. 다음은 해밍 거리를 사용하는 예입니다.

```python
scorer = NonLLMStringSimilarity(distance_measure=DistanceMeasure.HAMMING)
```

사용 가능한 거리 척도는 다음과 같습니다.

- `DistanceMeasure.LEVENSHTEIN`(기본값)
- `DistanceMeasure.HAMMING`
- `DistanceMeasure.JARO`
- `DistanceMeasure.JARO_WINKLER`

### 레거시 지표 API

다음 예제는 레거시 지표 API 패턴을 사용합니다. 새 프로젝트에는 위에서 보여 준 컬렉션 기반 API를 사용하는 것이 좋습니다.

!!! warning "사용 중단 일정"
    이 API는 버전 0.4에서 사용 중단되고 버전 1.0에서 제거됩니다. 위에서 보여 준 컬렉션 기반 API로 마이그레이션하세요.

#### SingleTurnSample을 사용하는 예제

```python
from ragas.dataset_schema import SingleTurnSample
from ragas.metrics._string import NonLLMStringSimilarity

sample = SingleTurnSample(
    response="The Eiffel Tower is located in India.",
    reference="The Eiffel Tower is located in Paris.",
)

scorer = NonLLMStringSimilarity()
await scorer.single_turn_ascore(sample)
```

출력:

```
0.8918918918918919
```

#### 다른 거리 척도를 사용하는 예제

```python
from ragas.metrics._string import NonLLMStringSimilarity, DistanceMeasure

scorer = NonLLMStringSimilarity(distance_measure=DistanceMeasure.HAMMING)
```


## BLEU 점수

`BleuScore` 지표는 `response`를 `reference`와 비교해 그 품질을 평가하는 데 사용합니다. n-gram 정밀도와 간결성 페널티(brevity penalty)를 바탕으로 응답과 참조 사이의 유사도를 측정합니다. BLEU 점수는 원래 기계 번역 시스템을 평가하기 위해 설계되었지만 다른 자연어 처리 작업에도 사용됩니다. BLEU 점수의 범위는 0에서 1 사이이며, 1은 응답과 참조가 완전히 일치함을 나타냅니다. 비LLM 기반 지표입니다.

### 예제

```python
from ragas.metrics.collections import BleuScore

# Create metric
scorer = BleuScore()

# Evaluate
result = await scorer.ascore(
    reference="The Eiffel Tower is located in Paris.",
    response="The Eiffel Tower is located in India.",
)
print(f"BLEU Score: {result.value}")
```

출력:

```
BLEU Score: 0.7071067811865478
```

!!! note "동기 사용법"
    동기 코드를 선호한다면 `.ascore()` 대신 `.score()` 메서드를 사용할 수 있습니다.
    
    ```python
    result = scorer.score(
        reference="The Eiffel Tower is located in Paris.",
        response="The Eiffel Tower is located in India.",
    )
    ```

### 구성

`kwargs` 매개변수를 사용해 내부의 `sacrebleu.corpus_bleu` 함수에 추가 인수를 전달할 수 있습니다.

```python
scorer = BleuScore(kwargs={"smooth_method": "exp"})
```

### 레거시 지표 API

다음 예제는 레거시 지표 API 패턴을 사용합니다. 새 프로젝트에는 위에서 보여 준 컬렉션 기반 API를 사용하는 것이 좋습니다.

!!! warning "사용 중단 일정"
    이 API는 버전 0.4에서 사용 중단되고 버전 1.0에서 제거됩니다. 위에서 보여 준 컬렉션 기반 API로 마이그레이션하세요.

#### SingleTurnSample을 사용하는 예제

```python
from ragas.dataset_schema import SingleTurnSample
from ragas.metrics import BleuScore

sample = SingleTurnSample(
    response="The Eiffel Tower is located in India.",
    reference="The Eiffel Tower is located in Paris.",
)

scorer = BleuScore()
await scorer.single_turn_ascore(sample)
```

출력:

```
0.7071067811865478
```


## ROUGE 점수

`RougeScore` 점수는 자연어 생성의 품질을 평가하는 데 사용하는 지표 모음입니다. n-gram 재현율, 정밀도, F1 점수를 바탕으로 생성된 `response`와 `reference` 텍스트 사이의 중첩을 측정합니다. ROUGE 점수의 범위는 0에서 1 사이이며, 1은 응답과 참조가 완전히 일치함을 나타냅니다. 비LLM 기반 지표입니다.

### 예제

```python
from ragas.metrics.collections import RougeScore

# Create metric (no LLM/embeddings needed)
scorer = RougeScore(rouge_type="rougeL", mode="fmeasure")

# Evaluate
result = await scorer.ascore(
    reference="The Eiffel Tower is located in Paris.",
    response="The Eiffel Tower is located in India.",
)
print(f"ROUGE Score: {result.value}")
```

출력:

```
ROUGE Score: 0.8571428571428571
```

!!! note "동기 사용법"
    동기 코드를 선호한다면 `.ascore()` 대신 `.score()` 메서드를 사용할 수 있습니다.
    
    ```python
    result = scorer.score(
        reference="The Eiffel Tower is located in Paris.",
        response="The Eiffel Tower is located in India.",
    )
    ```

### 구성

`rouge_type`을 `rouge1`이나 `rougeL`로 바꾸면 각각 유니그램이나 최장 공통 부분 수열을 바탕으로 ROUGE 점수를 계산할 수 있습니다.

```python
scorer = RougeScore(rouge_type="rouge1")
```

`mode`를 `precision`, `recall`, `fmeasure`로 바꾸면 각각 정밀도, 재현율, F1 점수를 바탕으로 ROUGE 점수를 계산할 수 있습니다.

```python
scorer = RougeScore(mode="recall")
```

### 레거시 지표 API

다음 예제는 레거시 지표 API 패턴을 사용합니다. 새 프로젝트에는 위에서 보여 준 컬렉션 기반 API를 사용하는 것이 좋습니다.

!!! warning "사용 중단 일정"
    이 API는 버전 0.4에서 사용 중단되고 버전 1.0에서 제거됩니다. 위에서 보여 준 컬렉션 기반 API로 마이그레이션하세요.

#### SingleTurnSample을 사용하는 예제

```python
from ragas.dataset_schema import SingleTurnSample
from ragas.metrics import RougeScore

sample = SingleTurnSample(
    response="The Eiffel Tower is located in India.",
    reference="The Eiffel Tower is located in Paris.",
)

scorer = RougeScore()
await scorer.single_turn_ascore(sample)
```

출력:

```
0.8571428571428571
```

## 완전 일치(Exact Match)

`ExactMatch` 지표는 응답이 참조 텍스트와 정확히 같은지 확인합니다. 도구 호출의 인수처럼 생성된 응답이 기대 출력과 단어 하나까지 일치하는지 확인해야 하는 상황에 유용합니다. 응답이 참조와 정확히 일치하면 1을, 그렇지 않으면 0을 반환합니다.

### 예제

```python
from ragas.metrics.collections import ExactMatch

# Create metric (no LLM/embeddings needed)
scorer = ExactMatch()

# Evaluate
result = await scorer.ascore(reference="Paris", response="India")
print(f"Exact Match Score: {result.value}")
```

출력:

```
Exact Match Score: 0.0
```

!!! note "동기 사용법"
    동기 코드를 선호한다면 `.ascore()` 대신 `.score()` 메서드를 사용할 수 있습니다.
    
    ```python
    result = scorer.score(reference="Paris", response="India")
    ```

### 레거시 지표 API

다음 예제는 레거시 지표 API 패턴을 사용합니다. 새 프로젝트에는 위에서 보여 준 컬렉션 기반 API를 사용하는 것이 좋습니다.

!!! warning "사용 중단 일정"
    이 API는 버전 0.4에서 사용 중단되고 버전 1.0에서 제거됩니다. 위에서 보여 준 컬렉션 기반 API로 마이그레이션하세요.

#### SingleTurnSample을 사용하는 예제

```python
from ragas.dataset_schema import SingleTurnSample
from ragas.metrics import ExactMatch

sample = SingleTurnSample(response="India", reference="Paris")

scorer = ExactMatch()
await scorer.single_turn_ascore(sample)
```

출력:

```
0.0
```

## 문자열 존재 여부(String Presence)

`StringPresence` 지표는 응답에 참조 텍스트가 들어 있는지 확인합니다. 생성된 응답에 특정 키워드나 구절이 들어 있는지 확인해야 하는 상황에 유용합니다. 응답에 참조가 들어 있으면 1을, 그렇지 않으면 0을 반환합니다.

### 예제

```python
from ragas.metrics.collections import StringPresence

# Create metric (no LLM/embeddings needed)
scorer = StringPresence()

# Evaluate
result = await scorer.ascore(
    reference="Eiffel Tower", response="The Eiffel Tower is located in India."
)
print(f"String Presence Score: {result.value}")
```

출력:

```
String Presence Score: 1.0
```

!!! note "동기 사용법"
    동기 코드를 선호한다면 `.ascore()` 대신 `.score()` 메서드를 사용할 수 있습니다.
    
    ```python
    result = scorer.score(
        reference="Eiffel Tower", response="The Eiffel Tower is located in India."
    )
    ```

### 레거시 지표 API

다음 예제는 레거시 지표 API 패턴을 사용합니다. 새 프로젝트에는 위에서 보여 준 컬렉션 기반 API를 사용하는 것이 좋습니다.

!!! warning "사용 중단 일정"
    이 API는 버전 0.4에서 사용 중단되고 버전 1.0에서 제거됩니다. 위에서 보여 준 컬렉션 기반 API로 마이그레이션하세요.

#### SingleTurnSample을 사용하는 예제

```python
from ragas.dataset_schema import SingleTurnSample
from ragas.metrics import StringPresence

sample = SingleTurnSample(
    response="The Eiffel Tower is located in India.", reference="Eiffel Tower"
)
scorer = StringPresence()
await scorer.single_turn_ascore(sample)
```

출력:

```
1.0
```

## CHRF 점수

`CHRFScore` 지표는 **문자 n-gram F 점수**를 사용해 `response`와 `reference` 사이의 유사도를 평가합니다. 정밀도를 강조하는 BLEU와 달리 CHRF는 **정밀도와 재현율**을 모두 고려하므로 다음과 같은 경우에 더 적합합니다.

- 형태론적으로 풍부한 언어
- 바꿔 말하기나 유연한 표현이 포함된 응답

CHRF 점수의 범위는 0에서 1 사이이며, 1은 생성된 응답과 참조가 완전히 일치함을 나타냅니다. 비LLM 기반 지표이며 전적으로 결정적인 비교에 의존합니다.

### 예제

```python
from ragas.metrics.collections import CHRFScore

# Create metric (no LLM/embeddings needed)
scorer = CHRFScore()

# Evaluate
result = await scorer.ascore(
    reference="The Eiffel Tower is located in Paris.",
    response="The Eiffel Tower is located in India.",
)
print(f"CHRF Score: {result.value}")
```

출력:

```
CHRF Score: 0.8048
```

!!! note "동기 사용법"
    동기 코드를 선호한다면 `.ascore()` 대신 `.score()` 메서드를 사용할 수 있습니다.

    ```python
    result = scorer.score(
        reference="The Eiffel Tower is located in Paris.",
        response="The Eiffel Tower is located in India.",
    )
    ```

### 구성

`kwargs` 매개변수를 사용해 내부의 `sacrebleu.corpus_chrf` 함수에 추가 인수를 전달할 수 있습니다.

```python
# Customize character and word order
scorer = CHRFScore(kwargs={"char_order": 4, "word_order": 2})

# Customize beta (recall weight)
scorer = CHRFScore(kwargs={"beta": 3})
```

### 레거시 지표 API

다음 예제는 레거시 지표 API 패턴을 사용합니다. 새 프로젝트에는 위에서 보여 준 컬렉션 기반 API를 사용하는 것이 좋습니다.

!!! warning "사용 중단 일정"
    이 API는 버전 0.4에서 사용 중단되고 버전 1.0에서 제거됩니다. 위에서 보여 준 컬렉션 기반 API로 마이그레이션하세요.

#### SingleTurnSample을 사용하는 예제

```python
from ragas.dataset_schema import SingleTurnSample
from ragas.metrics import ChrfScore

sample = SingleTurnSample(
    response="The Eiffel Tower is located in India.",
    reference="The Eiffel Tower is located in Paris.",
)

scorer = ChrfScore()
await scorer.single_turn_ascore(sample)
```

출력:

```
0.8048
```
