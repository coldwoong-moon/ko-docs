<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/query-transform-data/calculation-types/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 계산 유형

다음 표는 Grafana에서 수행할 수 있는 계산의 목록입니다. 이러한 계산은 **Transform** 탭과 막대 게이지, 게이지, 통계, 테이블 시각화에서 찾을 수 있습니다.

| 계산 | 설명 |
| :----------------- | :-------------------------------------------------------- |
| 1st % - 99th % | 1번째~99번째 백분위수 값입니다. |
| All nulls | 모든 값이 null이면 true입니다. |
| All unique values | 모든 고유 값의 배열입니다. |
| All values | 모든 값의 배열입니다. |
| All zeros | 모든 값이 0이면 true입니다. |
| Change count | 필드의 값이 변경된 횟수입니다. |
| Count | 필드의 값 개수입니다. |
| Delta | 값의 누적 변화이며 증가분만 계산합니다. |
| Difference | 필드의 첫 번째 값과 마지막 값의 차이입니다. |
| Difference percent | 필드의 첫 번째 값과 마지막 값 사이의 백분율 변화입니다. |
| Distinct count | 필드의 고유 값 개수입니다. |
| First | 필드의 첫 번째 값입니다. |
| First\* (not null) | 필드에서 null이 아닌 첫 번째 값입니다(NaN도 제외). |
| Last | 필드의 마지막 값입니다. |
| Last\* (not null) | 필드에서 null이 아닌 마지막 값입니다(NaN도 제외). |
| Max | 필드의 최댓값입니다. |
| Median | 필드의 모든 값의 중앙값입니다. |
| Mean | 필드의 모든 값의 평균값입니다. |
| Min | 필드의 최솟값입니다. |
| Min (above zero) | 필드의 양수 최솟값입니다. |
| Range | 필드의 최댓값과 최솟값의 차이입니다. |
| StdDev | 필드의 모든 값의 표준 편차입니다. |
| Step | 필드의 값 사이의 최소 간격입니다. |
| Total | 필드의 모든 값의 합계입니다. |
| Variance | 필드의 모든 값의 분산입니다. |
