<!-- 원문: https://deepeval.com/docs/vibe-coding | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# DeepEval로 바이브 코딩하기

DeepEval은 `pytest` 어서션, 회귀 게이트, CI/CD 실패 추적 같은 AI 품질 검증 스위트로 훌륭하지만, 그것은 사용 사례의 절반일 뿐입니다.

나머지 절반은 같은 평가를 **개발 중에** 사용하는 것입니다. 코딩 에이전트가 평가를 실행하고, 실패한 지표와 추적을 읽고, 그 결과를 사용해 AI 에이전트, 음성 에이전트, 챗봇, RAG 파이프라인에서 다음에 무엇을 바꿀지 결정합니다. 그런 다음 다시 실행해 확인합니다.

요컨대 **DeepEval은 에이전트를 감으로 만들지 않으면서 에이전트를 바이브 코딩하도록 도와줍니다.**

!!! info "Info"
    스킬을 설치하고 시작 프롬프트를 Cursor / Claude Code / Codex에 붙여넣기만 하고 싶다면 [바이브 코더를 위한 5분 빠른 시작](vibe-coder-quickstart.md)으로 이동하세요. 이 페이지의 나머지는 루프 자체, 즉 실제로 무엇이 실행되는지, 왜 효과가 있는지, 어떻게 진행하는지를 다룹니다.

## 루프

DeepEval을 사용한 바이브 코딩은 평가 스위트와 코딩 에이전트 사이의 피드백 루프입니다.

1. 데이터셋을 정의하거나, DeepEval이 문서, 추적, 기존 예시에서 데이터셋을 생성하게 합니다.
2. 그 데이터셋으로 에이전트를 호출하고 관심 있는 지표로 출력에 점수를 매기는 평가 스위트를 추가합니다.
3. 코딩 에이전트가 스위트를 실행하고, 실패를 읽고, 관련 프롬프트, 검색 로직, 도구, 애플리케이션 코드에 목표를 좁힌 변경을 하게 합니다.
4. 점수와 지표 이유가 동작이 개선되었음을 보여 줄 때까지 같은 평가를 다시 실행합니다.

`deepeval test run`의 추적은 코딩 에이전트에게 통과/실패 결과 이상의 것을 제공합니다. 점수, 스팬 수준 컨텍스트, 지표 이유가 포함되므로 실패를 만들어 낸 시스템의 부분까지 거슬러 올라갈 수 있습니다.

<!-- -->

=== "Python"

    [코딩 에이전트 터미널 그림(deepeval.com)](https://deepeval.com/docs/vibe-coding)

=== "TypeScript"

    [코딩 에이전트 터미널 그림(deepeval.com)](https://deepeval.com/docs/vibe-coding)

<!-- -->

예를 들어 실행이 `faithfulness 0.64`를 보고하면, 에이전트는 출처를 벗어난 주장을 만들어 낸 검색기 스팬을 열고, 검색 범위를 현재 유효한 환불 정책으로 좁히고, 평가를 다시 실행해 수정을 확인할 수 있습니다. 이 워크플로는 촘촘한 단위 테스트 주기와 비슷하지만, 어서션이 점수가 매겨진 모델 출력이고 실행하는 쪽이 코딩 에이전트라는 점이 다릅니다.

## 내부 동작

[에이전트 스킬](vibe-coder-quickstart.md#install-the-agent-skill)이 설치된 상태에서 "*add evals to this repo and fix the failing ones*"라고 말하면, 코딩 에이전트는 평가 프레임워크를 새로 만들어 내지 않고 DeepEval의 CLI를 호출합니다. 구체적으로 모든 반복 라운드는 다음 단계를 거치며, 각 단계는 [CLI 레퍼런스](command-line-interface.md)에 문서화된 단일 CLI 명령으로 뒷받침됩니다.

### 1. 데이터셋 불러오기(또는 생성하기)

에이전트는 먼저 `tests/evals/` 아래, Confident AI, 또는 Hugging Face 데이터셋에서 기존 데이터셋을 찾습니다.

<!-- -->

=== "Python"

    없으면 [`deepeval generate`](command-line-interface.md#generate)로 생성합니다. 이 명령 하나가 사용자 지정 Python 없이도 문서, 컨텍스트, 백지상태, 기존 골든에서 단일 턴 또는 멀티턴 골든을 합성합니다.

    ```bash
    deepeval generate \
      --method docs \
      --variation single-turn \
      --documents ./docs \
      --output-dir ./tests/evals \
      --file-name .dataset
    ```

    생성된 `.dataset.json`은 저장소에 커밋됩니다. 이후 실행은 이를 재사용하고, 새 엣지 케이스는 여기에 추가됩니다.

=== "TypeScript"

    !!! note "TypeScript: deepeval generate"
        이 기능이 나올 때까지는 직접 작성한 골든의 `.dataset.json`을 커밋하고 `addGoldensFromJSON()`으로 불러오거나, Confident AI에서 데이터셋을 가져오세요. 어느 쪽이든 루프의 나머지는 그대로입니다. 디스크에 골든만 있으면 됩니다.

<!-- -->

### 2. 평가 스위트 만들기

스킬에는 흔한 네 가지 형태, 즉 단일 턴 종단 간, 멀티턴 종단 간, 단일 턴 구성 요소 수준, 그리고 공유 `conftest.py`를 위한 [pytest 템플릿](https://github.com/confident-ai/deepeval/tree/main/skills/deepeval/templates)이 들어 있습니다. 에이전트는 가장 가까운 템플릿을 고르고, 자리 표시자(데이터셋 경로, 앱 진입점, 지표, 임곗값)를 채우고, `tests/evals/test_<app>.py` 같은 커밋되는 파일을 작성합니다. 한 번 쓰고 버리는 스크립트도, 숨겨진 골든도 없으며, 스위트는 에이전트 없이도 다시 실행됩니다.

에이전트가 고르는 지표도 지어낸 것이 아닙니다. `GEval`, `AnswerRelevancyMetric`, `FaithfulnessMetric`, `ToolCorrectnessMetric`, `ConversationalGEval` 등 [50개 이상의 지표 카탈로그](metrics-introduction.md)에서 가져오며, 각각 기본 임곗값과 에이전트가 읽을 수 있는 `reason` 필드가 있습니다.

### 3. 스위트 실행하기

이제 루프의 심장 박동인 [test run](command-line-interface.md#test-run)입니다. 라운드마다 같은 명령을 사용하며, UI를 다시 실행하면서 생기는 불안정함이 없습니다.

<!-- -->

=== "Python"

    ```bash
    deepeval test run tests/evals/test_<app>.py \
      --identifier "iterating-on-retrieval-round-1" \
      --num-processes 5 \
      --ignore-errors \
      --skip-on-missing-params
    ```

=== "TypeScript"

    ```bash
    npx deepeval test run tests/evals/<app>.test.ts \
      --identifier "iterating-on-retrieval-round-1" \
      --ignore-errors \
      --skip-on-missing-params
    ```

<!-- -->

CLI는 테스트별, 지표별 점수와 지표의 `reason` 문자열을 출력합니다. 이것이 에이전트가 다음 변경을 고르기 위해 파싱하는 구조화된 출력입니다.

### 4. 실패 위치 찾기

`@observe`가 켜져 있으면 모든 스팬(`retriever`, `lookup_order`, `classify_intent`, `draft_response`)이 점수가 매겨진 자체 지표를 지닙니다. 실패한 충실성 점수는 "앱이 나쁘다"가 아니라 "응답이 사용 중단된 정책을 인용했기 때문에 `retrieve_policy_docs` 스팬이 0.64점을 받았다"는 뜻입니다. 에이전트는 다른 것이 아니라 *바로 그* 파일을 엽니다.

이것이 루프를 실행 가능하게 만드는 핵심입니다. 전체 동작 방식은 [구성 요소 수준 평가](evaluation-component-level-llm-evals.md)를 참고하세요.

### 5. 고치고 검증하기

에이전트는 프롬프트, 검색기 필터, 도구 인수 스키마, 파서처럼 실패한 지표를 고칠 가능성이 있는 가장 작은 것을 편집합니다. 그런 다음 같은 `deepeval test run` 명령을 다시 실행합니다. 실패하던 지표가 통과로 바뀌고 다른 회귀가 없으면 라운드가 끝납니다. 그렇지 않으면 그다음으로 작은 변경을 고릅니다.

스킬의 [반복 루프 레퍼런스](https://github.com/confident-ai/deepeval/blob/main/skills/deepeval/references/iteration-loop.md)에는 에이전트가 자동으로 따르는 가드레일이 들어 있습니다. 실패를 없애려고 임곗값을 낮추지 않기, 어려운 골든을 삭제하지 않기, 묻지 않고 모델이나 프레임워크를 바꾸지 않기입니다.

## 효과가 있는 이유

DeepEval의 세 가지 특성은 DeepEval을 코딩 에이전트를 위한 유난히 좋은 신호원으로 만들어 줍니다. "평가가 실행되었다"를 "에이전트가 무엇을 바꿔야 할지 알았다"로 바꿔 주는 것들입니다.

- **구조화된 출력.** 모든 지표는 숫자 점수, 임곗값에 대한 통과/실패, 자연어 `reason`을 반환합니다. 에이전트가 로그를 긁어내지 않고 파싱할 수 있습니다.
- **스팬 수준의 위치 파악.** `@observe(metrics=[...])`를 사용하면 실패가 앱 전체가 아니라 실패한 스팬을 소유한 파일을 가리킵니다.
- **재현 가능한 단일 CLI.** 같은 `deepeval test run` 명령, 같은 데이터셋, 같은 지표를 사용합니다. 에이전트는 명령 하나로 수정이 실제로 점수를 움직였는지 확인할 수 있습니다.

## 코딩 에이전트에게 프롬프트를 작성하는 방법

가장 큰 사고방식의 전환은 코딩 에이전트에게 "DeepEval을 추가하고 끝내라"고 요청하지 않는 것입니다. **루프를 진행하라**고 요청하세요.

만드는 단계에 좋은 프롬프트는 다음과 같습니다.

- *"`deepeval test run tests/evals/`를 실행하고 점수가 가장 낮은 지표를 고쳐 줘. 임곗값은 바꾸지 마. 다시 실행해서 확인해."*
- *"케이스 3, 7, 12에서 Faithfulness 지표가 실패하고 있어. 각각의 검색기 스팬을 열어 공통 패턴을 찾고, 지표가 아니라 검색기를 고쳐 줘."*
- *"반복 루프를 5라운드 실행해. 라운드마다 평가를 실행하고, 실패한 지표 하나를 고르고, 고칠 수 있는 가장 작은 것을 편집하고, 다시 실행하고, 바뀐 내용을 요약해."*

마지막 프롬프트는 스킬이 강제하는 반복 루프에 그대로 대응합니다. 스킬이 설치되어 있으면 "*Use DeepEval to fix the refund agent — run 5 rounds*"로 충분합니다.

## Confident AI에 연결하기

DeepEval은 로컬 우선이며 위의 루프는 완전히 오프라인으로 동작합니다. 앱이 운영에 들어가면 [Confident AI](https://www.confident-ai.com/products/llm-observability)가 아직 아무도 평가를 작성하지 않은 실패한 운영 추적을 드러내고 골든으로 바꾸며, 이를 코딩 에이전트가 반복 개선하는 데이터셋으로 가져올 수 있습니다. 연결하려면 로그인하세요.

<!-- -->

=== "Python"

    ```bash
    deepeval login
    ```

=== "TypeScript"

    ```bash
    npx deepeval login
    ```

<!-- -->

로그인하면 코딩 에이전트가 시작하는 각 `deepeval test run`이 Confident AI에도 나타나며, `deepeval view`는 최신 실행을 엽니다.

## 다음 단계

이제 자신의 저장소에서 루프를 진행해 보세요. 각 단계에서 코딩 에이전트가 정확히 어떤 명령을 실행하는지 알고 싶다면 CLI 레퍼런스에 전체 내용이 있습니다.

  - [**바이브 코더를 위한 5분 빠른 시작**](vibe-coder-quickstart.md): 스킬을 설치하고, 시작 프롬프트를 붙여넣고, 루프를 코딩 에이전트에 넘깁니다.

  - [**CLI 레퍼런스**](command-line-interface.md): 루프가 사용하는 모든 플래그를 Python과 TypeScript 모두에 대해 다룹니다.
