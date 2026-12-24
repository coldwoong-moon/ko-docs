<!-- 원문: https://docs.langchain.com/langsmith/compare-experiment-results | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 실험 결과를 비교하는 방법

모델이나 프롬프트를 바꾸는 등 LLM 애플리케이션을 반복해서 개선할 때 서로 다른 [_실험_](evaluation-concepts.md#experiment)의 결과를 비교하고 싶을 수 있습니다.

LangSmith는 서로 다른 실험 사이의 주요 차이, 회귀, 개선을 파악할 수 있는 비교 보기를 지원합니다.

## 비교 보기 열기

1. 실험 비교 보기에 접근하려면 **Datasets & Experiments** 페이지로 이동합니다.
1. 데이터셋을 선택하면 **Experiments** 탭이 열립니다.
1. 실험을 두 개 이상 선택한 다음 **Compare**를 클릭합니다.

![실험 3개가 선택되어 있고 Compare 버튼이 강조된 UI의 Experiments 보기.](../../langsmith/img/compare-select-light.png.webp)

## 테이블 표시 조정하기

비교 보기의 오른쪽 위에서 여러 표시 옵션을 전환할 수 있습니다.

![테이블 표시 옵션.](../../langsmith/img/comparison-table-display-options-light.png.webp)

### 필터

아이콘을 클릭해 비교 보기에 필터를 적용하고 특정 예제로 범위를 좁히세요. 자주 쓰이는 필터의 예는 다음과 같습니다.

- 특정 `input` / `output`이 포함된 예제.
- 상태가 `success` 또는 `error`인 실행.
- `latency`가 x초를 넘는 실행.
- 특정 `metadata`, `tag`, `feedback`.

전체 실험 보기에 필터를 적용하는 것 외에 개별 열에도 필터를 적용할 수 있습니다. 열 위쪽의 아이콘을 선택하면 그 열의 데이터에 사용할 수 있는 필터가 표시됩니다.

### 열

아이콘을 클릭해 비교 보기에서 개별 피드백 키나 지표를 표시하거나 숨깁니다.

### 테이블 보기

비교 보기 오른쪽 위에 있는 세 가지 테이블 보기 아이콘 중 하나를 선택합니다.

- **Compact**: 각 예제의 실험 결과를 미리보기로 표시합니다.
- **Full**: 각 실행의 입력, 출력, 참조 출력의 전체 텍스트를 표시합니다. 출력이 너무 길어 테이블에 표시할 수 없으면 **Expand**를 클릭해 전체 내용을 볼 수 있습니다.
- **Diff**: 각 실행의 실험 출력 사이의 텍스트 차이를 표시합니다. 한 번에 실험 2개에 대해서만 지원됩니다. 자세한 내용은 [나란히 차이 보기](#view-side-by-side-diffs)를 참고하세요.

### 표시 유형

여러 표시 유형을 다루는 세 가지 내장 실험 보기인 **Default**, **YAML**, **JSON**이 있습니다.

## 회귀와 개선 보기

비교 보기에서 빨간색은 원본 실험과 비교해 어떤 피드백 키에서든 *회귀한* 실행을, 초록색은 *개선된* 실행을 강조합니다. 각 피드백 열의 위쪽에서 원본 실험보다 더 좋거나 나쁜 실행의 수를 볼 수 있습니다.

각 열 위쪽의 회귀 또는 개선 버튼을 클릭하면 해당 실험에서 회귀했거나 개선된 실행만 표시됩니다.

![실험 4개를 비교하며 회귀는 빨간색, 개선은 초록색으로 표시한 비교 보기.](../../langsmith/img/regression-view-light.png.webp)

## 나란히 차이 보기

두 실험을 비교할 때 JSON과 YAML 표시 방식에서는 실험 차이 모드를 켜서 실험 출력을 비교할 수 있습니다. 차이 모드는 출력 사이의 수정 사항을 강조하며, 구조화된 출력을 비교할 때 특히 유용합니다.

![비교 차이 모드.](../../langsmith/img/comparison-diff-view-light.png.webp)

## 원본 실험과 지표 변경하기

실험 전반의 회귀를 추적하려면 다음과 같이 합니다.

1. 비교 보기 위쪽에서 실험 아이콘에 마우스를 올리고 드롭다운에서 **Set as source experiment**를 선택합니다. 이 드롭다운에서 실험을 추가하거나 제거할 수도 있습니다. 기본적으로 처음 선택한 실험이 원본으로 설정됩니다.

    ![비교 보기 위쪽의 실험 아이콘에서 원본 실험을 설정하는 모습.](../../langsmith/img/set-source-experiment-light.png.webp)

1. **Feedback** 열에서 각 피드백 키에 대해 점수가 높을수록 좋은지 설정할 수 있습니다. 이 기본 설정은 저장됩니다. 기본적으로 점수가 높을수록 좋은 것으로 간주합니다.

    ![점수가 높을수록 좋은지 설정하는 피드백 지표 열의 드롭다운.](../../langsmith/img/comparison-feedback-score-light.png.webp)

## 세부 정보 패널 펼치기

아무 행이나 클릭하면 비교한 실험에서 그 예제의 세부 정보 패널이 열립니다.

패널 오른쪽 위의 토글을 사용해 두 모드를 전환합니다.

- **Details**: 피드백 키와 점수, 예제의 지표 요약과 함께 각 실험의 입력, 출력, 참조 출력, 어트리뷰트를 표시합니다.

    ![펼친 Comparing Experiments 보기의 예제.](../../langsmith/img/expanded-view-details-light.png.webp)

- **Traces**: 각 실험의 트레이스를 나란히 표시합니다.

    ![펼친 Comparing Experiments 보기의 예제.](../../langsmith/img/expanded-view-traces-light.png.webp)

실험을 두 개보다 많이 비교할 때 패널은 한 번에 실험 두 개를 표시합니다. 머리글을 사용해 비교 대상 실험을 전환하세요.

## 실험 메타데이터를 차트 레이블로 사용하기

[실험 메타데이터](filter-experiments-ui.md#background-add-metadata-to-your-experiments)를 기준으로 차트의 x축 레이블을 설정할 수 있습니다.

비교 보기 오른쪽 위의 **Charts** 드롭다운에서 메타데이터 키를 선택해 x축 레이블을 바꾸세요.

![실험에 연결된 메타데이터 목록이 있는 강조된 x축 드롭다운.](../../langsmith/img/metadata-in-charts-light.png.webp)
