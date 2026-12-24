<!-- 원문: https://grafana.com/docs/grafana/latest/administration/correlations/use-correlations-in-visualizations/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 시각화에서 상관관계 사용하기

## 로그 패널의 상관관계

1. 상관관계를 설정합니다.
1. Explore를 엽니다.
1. 상관관계의 소스 데이터 소스로 선택한 데이터 소스를 선택합니다.
1. 대상 쿼리의 변수를 구성하는 데 필요한 필드가 포함된 데이터를 반환하는 쿼리를 실행합니다.
1. 로그 행 세부 정보를 펼칩니다.
1. 선택한 행에 대상 쿼리를 구성하는 데 필요한 모든 정보가 포함되어 있으면 하단의 "Links" 섹션에 링크가 나타납니다.
1. 각 링크 옆에는 사용된 변수와 그 값에 대한 추가 정보가 표시됩니다.

    [그림: 로그 패널의 상관관계 링크](https://grafana.com/static/img/docs/correlations/correlations-in-logs-panel-10-0.png)

## 테이블의 상관관계

1. 상관관계를 설정합니다.
1. Explore를 엽니다.
1. 상관관계의 소스 데이터 소스로 선택한 데이터 소스를 선택합니다.
1. 대상 쿼리의 변수를 구성하는 데 필요한 필드가 포함된 데이터를 반환하는 쿼리를 실행합니다.
1. 링크가 할당된 필드를 나타내는 열의 셀 행에 링크가 추가됩니다([결과 필드](../correlation-configuration/index.md#source-data-source-and-result-field)).
1. 링크가 여러 개 포함된 셀은 컨텍스트 메뉴로 접근할 수 있습니다.

    [그림: 테이블의 상관관계 링크](https://grafana.com/static/img/docs/correlations/correlations-in-table-10-0.png)
