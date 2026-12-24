<!-- 원문: https://docs.langchain.com/langsmith/handle-model-rate-limiting | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 모델 속도 제한 처리하기

대규모 평가 작업을 실행할 때 흔히 겪는 문제는 보통 모델 제공자의 서드파티 API 속도 제한에 걸리는 것입니다. 속도 제한에 대처하는 방법은 몇 가지가 있습니다.

## `langchain` RateLimiter 사용하기(Python 전용)

애플리케이션이나 평가자에서 `langchain` Python 채팅 모델을 사용한다면 모델에 속도 제한기를 추가할 수 있습니다. 속도 제한기는 모델 제공자 API로 요청을 보내는 빈도를 클라이언트 측에서 제어해 속도 제한 오류를 피하게 합니다.

```python
from langchain.chat_models import init_chat_model
from langchain.rate_limiters import InMemoryRateLimiter

rate_limiter = InMemoryRateLimiter(
    requests_per_second=0.1,  # <-- Super slow! We can only make a request once every 10 seconds!!
    check_every_n_seconds=0.1,  # Wake up every 100 ms to check whether allowed to make a request,
    max_bucket_size=10,  # Controls the maximum burst size.
)

model = init_chat_model("gpt-6.1-sol", rate_limiter=rate_limiter)

def app(inputs: dict) -> dict:
    response = model.invoke(...)
    ...

def evaluator(inputs: dict, outputs: dict, reference_outputs: dict) -> dict:
    response = model.invoke(...)
    ...
```

속도 제한기를 설정하는 방법에 대한 자세한 내용은 [`langchain`](https://docs.langchain.com/oss/python/langchain/models#rate-limiting) 문서를 참고하세요.

## 지수 백오프로 재시도하기

속도 제한 오류에 대처하는 매우 일반적인 방법은 지수 백오프로 재시도하는 것입니다. 지수 백오프 재시도란 재시도 사이의 대기 시간을 (지수적으로) 늘려 가며 실패한 요청을 반복해서 재시도하는 것을 의미합니다. 요청이 성공하거나 최대 요청 횟수에 도달할 때까지 계속합니다.

#### `langchain`을 사용하는 경우

`langchain` 구성 요소를 사용한다면 `.with_retry(...)` / `.withRetry()` 메서드로 모든 모델 호출에 재시도를 추가할 수 있습니다.

=== "Python"

    ```python
    from langchain.chat_models import init_chat_model

    model_with_retry = init_chat_model("gpt-5.4-mini").with_retry(stop_after_attempt=6)
    ```

자세한 내용은 `langchain` [Python](https://reference.langchain.com/python/langchain_core/language_models/#langchain_core.language_models.BaseChatModel.with_retry) 및 [JS](https://reference.langchain.com/javascript/langchain-core/language_models/chat_models/BaseChatModel/withRetry) API 레퍼런스를 참고하세요.

#### `langchain`을 사용하지 않는 경우

`langchain`을 사용하지 않는다면 `tenacity`(Python)나 `backoff`(Python) 같은 다른 라이브러리로 지수 백오프 재시도를 구현하거나 처음부터 직접 구현할 수 있습니다. 구현 방법의 예는 [OpenAI 문서](https://platform.openai.com/docs/guides/rate-limits#retrying-with-exponential-backoff)를 참고하세요.

## `max_concurrency` 제한하기

애플리케이션과 평가자에 대한 동시 호출 수를 제한하는 것도 모델 호출 빈도를 줄여 속도 제한 오류를 피하는 방법입니다. `max_concurrency`는 [evaluate()](https://reference.langchain.com/python/langsmith/evaluation/_runner/evaluate) / [aevaluate()](https://reference.langchain.com/python/langsmith/evaluation/_arunner/aevaluate) 함수에서 직접 설정할 수 있습니다. 이 옵션은 데이터셋을 여러 스레드로 나누는 방식으로 평가를 병렬화합니다.

=== "Python"

    ```python
    from langsmith import aevaluate

    results = await aevaluate(
        ...
        max_concurrency=4,
    )
    ```
