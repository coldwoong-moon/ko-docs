<!-- 원문: https://grafana.com/docs/grafana/latest/administration/correlations/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 상관관계

상관관계를 설정하여 Explore 시각화에 대화형 링크를 만들 수 있습니다. 이 링크는 쿼리를 실행하거나 표시된 데이터와 관련된 외부 URL을 생성할 수 있습니다.

상관관계는 한 [데이터 소스](../../datasources/index.md)의 데이터를 사용하여 다른 데이터 소스의 데이터를 쿼리하거나 외부 URL을 생성하는 방법을 정의합니다. 몇 가지 예는 다음과 같습니다.

- 로그 데이터 소스에서 반환된 애플리케이션 이름을 사용하여 메트릭 데이터 소스에서 해당 애플리케이션과 관련된 메트릭을 쿼리할 수 있습니다. 또는
- SQL 데이터 소스에서 반환된 사용자 이름을 사용하여 로그 데이터 소스에서 해당 사용자와 관련된 로그를 쿼리할 수 있습니다
- 로그 데이터 소스의 고객 ID를 해당 고객의 프로필이 있는 다른 플랫폼으로 연결할 수 있습니다.

[Explore](../../visualizations/explore/index.md)는 사용자가 정의한 상관관계를 받아 시각화 안에 링크를 표시합니다. 상관관계가 쿼리로 연결되면 해당 링크를 클릭하여 관련 쿼리를 실행하고 [Explore 분할 뷰](../../visualizations/explore/index.md#split-and-compare)에서 결과를 볼 수 있습니다. 상관관계가 외부 URL로 연결되면 링크를 클릭하여 브라우저의 새 탭에서 URL을 열 수 있습니다.

현재 상관관계 기반 링크 표시를 지원하는 Explore 시각화는 다음과 같습니다.

- [로그 패널](use-correlations-in-visualizations/index.md#correlations-in-logs-panel)
- [테이블](use-correlations-in-visualizations/index.md#correlations-in-table)

[프로비저닝](../provisioning/index.md)을 사용하거나, Grafana의 **Administration > Plugins and data > Correlations** 페이지에서, 또는 [Explore](../../visualizations/explore/correlations-editor-in-explore.md)에서 직접 상관관계를 설정할 수 있습니다.

## 설정 후 Explore에서 링크가 작동하는 예

[그림: Grafana Explore에서 상관관계 링크를 따라가는 데모](https://grafana.com/static/img/docs/correlations/correlations-in-explore-10-0.gif)

*Explore의 상관관계 링크*

함께 참고할 내용:

- [상관관계](correlation-configuration/index.md)
- [권한](correlation-permissions/index.md)
- [권한 추가하기](add-permissions-to-create-new-correlations/index.md)
- [새 상관관계 만들기](create-a-new-correlation/index.md)
- [상관관계에서 변수와 변환 사용하기](use-variables-and-transformations/index.md)
- [시각화에서 상관관계 사용하기](use-correlations-in-visualizations/index.md)
