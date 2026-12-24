<!-- 원문: https://docs.ragas.io/en/stable/howtos/integrations/_athina/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Athina AI
## 운영 로그에 Ragas 지표 사용하기

[Athina](https://athina.ai)는 운영 모니터링 및 평가 플랫폼입니다. [샌드박스](https://demo.athina.ai/observe?filters=dateSpan%3D30)를 사용해 보세요.

[Athina와 Ragas](http://localhost:3001/evals/preset_evals/ragas_evals) 지표를 함께 사용해 운영 로그에 평가를 실행하고, 운영 데이터에 대한 세분화된 모델 성능 지표를 얻을 수 있습니다.

![Athina Performance Metrics](https://docs.athina.ai/performance-metrics.png)

예를 들어 다음과 같은 통찰을 시각적으로 얻을 수 있습니다.

- 고객 id `nike-usa`에 대해 `refunds` 관련 쿼리의 `AnswerRelevancy` 점수는 얼마인가
- 모델 `gpt-3.5-turbo`로 프롬프트 `catalog_answerer/v3`를 사용하는 `product catalog` 쿼리의 `Faithfulness` 점수는 얼마인가

### ▷ 프로그래밍 방식으로 Athina 실행하기

Athina를 사용해 프로그래밍 방식으로 Ragas 평가를 실행하면 Athina의 UI에서 다음과 같이 결과를 볼 수 있습니다 👇

![View RAGAS Metrics on Athina](https://docs.athina.ai/ragas-develop-view.png)

1. Athina의 Python SDK를 설치합니다:

```
pip install athina
```

2. [app.athina.ai](https://app.athina.ai)에서 계정을 만듭니다. 가입하면 API 키를 받게 됩니다.

따라 할 수 있는 샘플 노트북은 다음과 같습니다: https://github.com/athina-ai/athina-evals/blob/main/examples/ragas.ipynb

3. 코드를 실행합니다


```python
import os
from athina.evals import (
    RagasAnswerCorrectness,
    RagasAnswerRelevancy,
    RagasContextRelevancy,
    RagasFaithfulness,
)
from athina.loaders import RagasLoader
from athina.keys import AthinaApiKey, OpenAiApiKey
from athina.runner.run import EvalRunner
import pandas as pd

# Set your API keys
OpenAiApiKey.set_key(os.getenv("OPENAI_API_KEY"))
AthinaApiKey.set_key(os.getenv("ATHINA_API_KEY"))

# Load your dataset from a dictionary, json, or csv: https://docs.athina.ai/evals/loading_data
dataset = RagasLoader().load_json("raw_data.json")

# Configure the eval suite
eval_model = "gpt-3.5-turbo"
eval_suite = [
    RagasAnswerCorrectness(),
    RagasFaithfulness(),
    RagasContextRelevancy(),
    RagasAnswerRelevancy(),
]

# Run the evaluation suite
batch_eval_result = EvalRunner.run_suite(
    evals=eval_suite,
    data=dataset,
    max_parallel_evals=1,  # If you increase this, you may run into rate limits
)

pd.DataFrame(batch_eval_result)
```

### ▷ 운영 로그에 Ragas를 자동으로 실행하도록 구성하기

[운영 추론을 Athina에 기록](https://docs.athina.ai/logging/log_via_api)하고 있다면, 운영 로그에 Ragas 지표를 자동으로 실행하도록 구성할 수 있습니다.

1. [Athina 대시보드](https://app.athina.ai/evals/config)로 이동합니다

2. **Evals** 페이지(왼쪽의 번개 아이콘)를 엽니다
3. 오른쪽 위의 "New Eval" 버튼을 클릭합니다
4. **Ragas** 탭을 선택합니다
5. 구성하려는 평가를 선택합니다

![Set up Ragas on Athina UI](https://docs.athina.ai/ragas-modal-bg.png)

#### Athina에 대해 더 알아보기
- **웹사이트:** [https://athina.ai](https://athina.ai)
- **문서:** [https://docs.athina.ai](https://docs.athina.ai)
- **GitHub 라이브러리:** [https://github.com/athina-ai/athina-evals](https://github.com/athina-ai/athina-evals)
- **샌드박스**: [https://demo.athina.ai](https://demo.athina.ai/observe?filters=dateSpan%3D30)
