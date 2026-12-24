<!-- 원문: https://docs.ragas.io/en/stable/howtos/integrations/_helicone/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Helicone

이 노트북은 RAG(검색 증강 생성) 시스템을 모니터링하고 평가하기 위해 Helicone을 Ragas와 통합하는 방법을 보여 줍니다.

## 사전 요구 사항

시작하기 전에 Helicone 계정과 API 키가 있는지 확인하세요.

1. [Helicone](https://www.helicone.ai)에 로그인하거나, 계정이 없다면 만듭니다.
2. 로그인한 다음 [Developer 섹션](https://helicone.ai/developer)으로 이동해 API 키를 생성합니다.

**참고**: 쓰기 전용 API 키를 생성해야 합니다. Helicone 인증에 대한 자세한 내용은 [Helicone 인증 문서](https://docs.helicone.ai/getting-started/helicone-api-keys)를 참고하세요.

통합에 필요하므로 Helicone API 키를 안전하게 보관하세요.

## 설정

먼저 필요한 패키지를 설치하고 환경을 설정하겠습니다.


```python
!pip install datasets ragas openai
```


```python
import os

from datasets import Dataset

from ragas import evaluate
from ragas.integrations.helicone import helicone_config  # import helicone_config
from ragas.metrics import answer_relevancy, context_precision, faithfulness

# Set up Helicone
HELICONE_API_KEY = (
    "your_helicone_api_key_here"  # Replace with your actual Helicone API key
)
helicone_config.api_key = HELICONE_API_KEY
os.environ["OPENAI_API_KEY"] = (
    "your_openai_api_key_here"  # Replace with your actual OpenAI API key
)

# Verify Helicone API key is set
if HELICONE_API_KEY == "your_helicone_api_key_here":
    raise ValueError(
        "Please replace 'your_helicone_api_key_here' with your actual Helicone API key."
    )
```

## 데이터 준비하기

RAG 시스템 평가를 위한 샘플 데이터를 준비하겠습니다.


```python
data_samples = {
    "question": ["When was the first Super Bowl?", "Who has won the most Super Bowls?"],
    "answer": [
        "The first Super Bowl was held on January 15, 1967.",
        "The New England Patriots have won the most Super Bowls, with six championships.",
    ],
    "contexts": [
        [
            "The First AFL–NFL World Championship Game, later known as Super Bowl I, was played on January 15, 1967, at the Los Angeles Memorial Coliseum in Los Angeles, California."
        ],
        [
            "As of 2021, the New England Patriots have won the most Super Bowls with six championships, all under the leadership of quarterback Tom Brady and head coach Bill Belichick."
        ],
    ],
    "ground_truth": [
        "The first Super Bowl was held on January 15, 1967.",
        "The New England Patriots have won the most Super Bowls, with six championships as of 2021.",
    ],
}

dataset = Dataset.from_dict(data_samples)
print(dataset)
```

## Ragas로 평가하기

이제 Ragas를 사용해 RAG 시스템을 평가하겠습니다. Helicone은 이 평가 중에 이루어진 API 호출을 자동으로 기록합니다.


```python
# Evaluate using Ragas
score = evaluate(dataset, metrics=[faithfulness, answer_relevancy, context_precision])

# Display results
print(score.to_pandas())
```

## Helicone에서 결과 보기

Ragas 평가 중에 이루어진 API 호출은 Helicone에 자동으로 기록됩니다. Helicone 대시보드에서 이 로그를 보고 RAG 시스템의 성능과 동작에 대한 통찰을 얻을 수 있습니다.

결과를 보려면 다음과 같이 합니다.

1. [Helicone 대시보드](https://www.helicone.ai/dashboard)로 이동합니다
2. 'Requests' 섹션으로 이동합니다
3. Ragas 평가 중에 이루어진 API 호출을 볼 수 있습니다

이 로그를 분석해 다음을 이해할 수 있습니다.

- 평가 중에 이루어진 API 호출의 수
- 각 호출의 성능(지연 시간, 사용한 토큰 등)
- 평가 중에 발생한 오류나 문제

이 통합을 사용하면 RAG 시스템 평가를 위한 Ragas의 강력함을 Helicone의 견고한 모니터링 및 분석 기능과 결합할 수 있습니다.
