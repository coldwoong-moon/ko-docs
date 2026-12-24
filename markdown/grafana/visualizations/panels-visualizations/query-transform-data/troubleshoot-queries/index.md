<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/query-transform-data/troubleshoot-queries/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 쿼리 문제 해결하기

이 페이지는 일반적인 대시보드 문제를 해결하기 위한 정보를 제공합니다.

## 함수를 다시 배열하면 다른 결과가 나옵니다

함수 순서는 매우 중요합니다. 수학에서와 마찬가지로 함수를 배치하는 순서가 결과에 영향을 줄 수 있습니다.

## 쿼리 요청과 응답 검사하기

가장 일반적인 문제는 데이터 소스의 쿼리 및 응답과 관련이 있습니다. Grafana의 버그나
시각화 문제처럼 보이더라도 거의 항상 데이터 소스 쿼리나
데이터 소스 응답의 문제입니다. 패널 쿼리와 응답을 검사하는 것부터 시작하세요.

자세한 내용은 [요청 및 응답 데이터 검사하기](../../panel-inspector/index.md#inspect-query-request-and-response-data)를 참고하세요.

## 쿼리가 느립니다

쿼리가 반환하는 데이터 포인트는 몇 개인가요? 많은 데이터 포인트를 반환하는 쿼리는 느립니다. 다음을 시도해 보세요.

- **Query options**에서 반환되는 **Max data points**를 제한합니다.
- **Query options**에서 **Min interval** 시간을 늘립니다.
- 쿼리에서 `group by` 함수를 사용합니다.
