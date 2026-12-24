<!-- 원문: https://docs.langchain.com/langsmith/experiment-configuration | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 실험 설정

LangSmith는 실험에 여러 설정 옵션을 지원합니다.

- [반복](#repetitions)
- [동시성](#concurrency)
- [캐싱](#caching)

### 반복

*반복*은 LLM 출력의 변동성을 고려해 실험을 여러 번 실행합니다. LLM 출력은 비결정적이므로 여러 번 반복하면 성능을 더 정확하게 추정할 수 있습니다.

`evaluate` / `aevaluate`([Python](https://reference.langchain.com/python/langsmith/evaluation/_runner/evaluate), [TypeScript](https://reference.langchain.com/javascript/langsmith/evaluation/EvaluateOptions#member-numRepetitions-9))에 `num_repetitions` 인수를 전달해 반복을 설정합니다. 각 반복은 대상 함수와 모든 평가자를 다시 실행합니다.

[반복 사용 안내](repetition.md)에서 자세히 알아보세요.

### 동시성

*동시성*은 실험 중에 동시에 실행되는 예제 수를 제어합니다. `evaluate` / `aevaluate`에 `max_concurrency` 인수를 전달해 설정합니다. 두 함수의 의미는 서로 다릅니다.

#### `evaluate`

`max_concurrency` 인수는 대상 함수와 평가자를 실행하는 동시 스레드의 최대 개수를 지정합니다.

#### `aevaluate`

`max_concurrency` 인수는 세마포어를 사용해 동시 태스크를 제한합니다. `aevaluate`는 예제마다 태스크를 만들며, 각 태스크는 그 예제의 대상 함수와 모든 평가자를 실행합니다. `max_concurrency` 인수는 동시에 처리할 예제의 최대 개수를 지정합니다.

### 캐싱

*캐싱*은 이후 실험의 속도를 높이기 위해 API 호출 결과를 디스크에 저장합니다. `LANGSMITH_TEST_CACHE` 환경 변수를 쓰기 권한이 있는 유효한 폴더 경로로 설정하세요. 이후 동일한 API를 호출하는 실험은 새 요청을 보내는 대신 캐시된 결과를 재사용합니다.
