<!-- 원문: https://grafana.com/docs/grafana/latest/administration/migration-guide/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana OSS/Enterprise에서 Grafana Cloud로 마이그레이션하기

자체 관리형 Grafana 인스턴스에서 Grafana Cloud로 마이그레이션하면 관리형 관측 가능성 플랫폼의 편리함, 클라우드 전용 추가 기능, 강력한 보안의 이점을 누릴 수 있습니다. Grafana Cloud로 전환하는 데 도움이 되는 몇 가지 주요 접근 방식이 있습니다.

| 마이그레이션 유형 | 사용하는 도구 | 제공 여부 | 마이그레이션 가능한 리소스 |
| :------------- | :-------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 수동 | <ul><li>명령줄 유틸리티</li><li>Grafana HTTP API</li></ul> | 모든 버전의 Grafana OSS/Enterprise에서 정식 제공 | 전체 Grafana 인스턴스 |
| 자동 | Grafana Cloud Migration Assistant | Grafana v12에서 정식 제공되며, Grafana v11.2부터 v11.6까지는 `onPremToCloudMigrations` 기능 토글을 사용하여 공개 프리뷰로 제공됩니다. 이 토글은 Grafana v11.5 이상에서 기본적으로 활성화되어 있습니다. | <ul><li>대시보드</li><li>폴더</li><li>데이터 소스</li><li>앱 플러그인</li><li>패널 플러그인</li><li>라이브러리 패널</li><li>Grafana Alerting 리소스</li></ul> |

상세한 [마이그레이션 안내서](https://grafana.com/docs/grafana-cloud/account-management/migration-guide/manually-migrate-to-grafana-cloud/)는 리소스를 Grafana Cloud로 수동 마이그레이션하는 주요 단계와 스크립트를 설명하며, Grafana 인스턴스의 포괄적인 리소스를 다룹니다. 또는 Grafana v11.2 이상에서 공개 프리뷰로 제공되는 [Grafana Cloud Migration Assistant](https://grafana.com/docs/grafana-cloud/account-management/migration-guide/cloud-migration-assistant/)가 광범위한 Grafana 리소스의 마이그레이션 과정을 자동화합니다. 마이그레이션 도우미를 사용하여 Grafana 리소스의 대부분을 마이그레이션한 다음, 필요하면 마이그레이션 안내서를 활용하여 나머지를 마이그레이션할 수 있습니다.
