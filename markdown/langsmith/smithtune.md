<!-- 원문: https://docs.langchain.com/langsmith/smithtune | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Smithtune으로 모델 파인튜닝하기

Smithtune을 사용해 LangSmith 대화로 모델을 파인튜닝하고 LangSmith에서 결과를 비교합니다.

!!! note

    Smithtune은 [베타](https://docs.langchain.com/langsmith/release-stages) 단계입니다.

Smithtune은 LangSmith에 기록된 [궤적](observability-concepts.md#trajectories)으로 모델을 파인튜닝하는 명령줄 도구입니다. [Fireworks](https://fireworks.ai/) 또는 [Baseten](https://www.baseten.co/)으로 모델을 학습시키고, LangSmith [실험](evaluation-concepts.md#experiment)에서 기본 모델과 튜닝된 모델을 비교합니다. 선택적으로 튜닝된 모델을 애플리케이션용 엔드포인트로 배포할 수 있습니다.

## Smithtune의 동작 방식

1. **데이터셋 만들기**

    [트레이스 쿼리](trace-query-syntax.md) 필터, 모델 판정자 또는 둘 다를 사용해 [에이전트 환경](agent-environments.md)에서 궤적을 선택합니다.

2. **데이터 준비하기**

    궤적을 검증한 다음 학습, 검증, 테스트 데이터로 분할합니다. 각 궤적은 하나의 분할에만 속합니다.

3. **모델 학습시키기**

    실행을 미리 확인한 다음 제공자를 통해 지원되는 모델을 파인튜닝합니다.

4. **결과 비교하기**

    테스트 데이터로 기본 모델과 튜닝된 모델을 평가한 다음 LangSmith에서 [실험을 비교](compare-experiment-results.md)합니다. 평가에는 배포된 엔드포인트가 필요하지 않습니다.

5. **엔드포인트 배포하기(선택)**

    애플리케이션에 튜닝된 모델을 제공합니다. 이 모델을 사용하는 에이전트를 프로덕션에서 실행하려면 [LangSmith Agent Server](agent-server.md)를 참고하세요.

!!! tip

    코딩 에이전트가 파인튜닝 과정을 처음부터 끝까지 진행하게 하려면 [Smithtune 스킬](https://github.com/langchain-ai/smithtune/blob/main/src/smithtune/skills/smithtune/SKILL.md)을 사용하세요.

평가 점수는 각 모델이 기록된 동작과 얼마나 일치하는지를 측정하며, 작업을 처음부터 끝까지 완료하는지를 측정하지는 않습니다. Smithtune은 모델이 생성한 도구 호출을 실행하지 않습니다.

## Smithtune 설정하기

Smithtune을 사용하려면 에이전트 환경이나 LangSmith 궤적 데이터셋에 궤적이 있어야 합니다. LangSmith, 학습 제공자, 판정 모델의 API 키도 필요합니다. 학습, 평가, 배포된 엔드포인트에는 사용하는 서비스의 요금이 발생합니다.

Smithtune을 설정하려면 다음과 같이 합니다.

1. Smithtune과 [LangSmith CLI](langsmith-cli.md)를 설치하고 API 키를 설정합니다. 설치 명령과 각 제공자에 필요한 환경 변수는 [Smithtune README](https://github.com/langchain-ai/smithtune#readme)를 따르세요.
1. [README](https://github.com/langchain-ai/smithtune#readme)에 링크된 [데이터 권리와 허용되는 사용 약관](https://github.com/langchain-ai/smithtune/blob/main/docs/data-rights-and-permitted-use.md)을 읽고, 첫 실행 전에 동의합니다.

    ```bash
    smithtune acknowledge-data-rights
    ```

1. 로컬 설정을 확인합니다.

    ```bash
    smithtune doctor
    ```

각 단계의 명령은 [README](https://github.com/langchain-ai/smithtune#readme)를 참고하거나 `smithtune --help`를 실행하세요.

## 함께 보기

- [궤적 평가](trajectory-evals.md)
- [스레드 쿼리하기](query-threads.md)
- [데이터셋 관리하기](manage-datasets.md)
