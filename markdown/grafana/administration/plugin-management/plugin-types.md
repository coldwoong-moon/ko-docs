<!-- 원문: https://grafana.com/docs/grafana/latest/administration/plugin-management/plugin-types/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 플러그인 유형

Grafana는 세 가지 유형의 플러그인을 지원합니다.

- [패널](https://grafana.com/grafana/plugins/panel-plugins) - 이 플러그인을 사용하면 모든 종류의 패널을 쉽게 만들고 추가하여 데이터를 표시하거나 즐겨 쓰는 대시보드를 개선할 수 있습니다.
- [데이터 소스](https://grafana.com/grafana/plugins/data-source-plugins) - 이 플러그인을 사용하면 데이터베이스, API, 로그 파일 등 다양한 데이터 소스에서 데이터를 가져와 Grafana에서 그래프, 차트, 대시보드 형태로 표시할 수 있습니다.
- [앱](https://grafana.com/grafana/plugins/app-plugins) - 이 플러그인을 사용하면 데이터 소스, 패널, 대시보드, Grafana 페이지를 하나의 일관된 환경으로 묶을 수 있습니다.

## 패널 플러그인

[Clock](https://grafana.com/grafana/plugins/grafana-clock-panel), [Mosaic](https://grafana.com/grafana/plugins/boazreicher-mosaicplot-panel), [Variable](https://grafana.com/grafana/plugins/volkovlabs-variable-panel) 패널 같은 패널 플러그인으로 대시보드에 새 시각화를 추가하세요.

다음과 같은 경우 패널 플러그인을 사용하세요.

- 데이터 소스 쿼리가 반환한 데이터를 시각화하려는 경우.
- 대시보드 간에 이동하려는 경우.
- 스마트 홈 기기 같은 외부 시스템을 제어하려는 경우.

## 데이터 소스 플러그인

데이터 소스 플러그인은 [Google BigQuery](https://grafana.com/grafana/plugins/grafana-bigquery-datasource) 같은 새 데이터베이스에 대한 지원을 추가합니다.

데이터 소스 플러그인은 외부 데이터 소스와 통신하고 Grafana가 이해하는 형식으로 데이터를 반환합니다. 데이터 소스 플러그인을 추가하면 기존 대시보드에서 데이터를 바로 사용할 수 있습니다.

외부 또는 서드파티 시스템의 데이터를 쿼리하려는 경우 데이터 소스 플러그인을 사용하세요.

### 데이터 소스 플러그인의 접근 관리하기

관리자는 [LBAC](https://grafana.com/docs/grafana/latest/administration/data-source-management/teamlbac/)를 사용하여 데이터 소스 플러그인에 대한 접근 권한을 부여할 수 있습니다.

레이블 기반 접근 제어(LBAC)는 팀 구성원 자격을 기준으로 접근 권한을 사용자 지정하여 사용자가 할당된 권한과 관련된 데이터만 쿼리하도록 보장합니다.

## 앱 플러그인

애플리케이션, 즉 앱 플러그인은 데이터 소스와 패널을 묶어 [Zabbix](https://grafana.com/grafana/plugins/alexanderzobnin-zabbix-app) 앱처럼 일관된 환경을 제공합니다.

앱은 제어판 같은 용도의 사용자 지정 페이지도 추가할 수 있습니다.

바로 사용할 수 있는 모니터링 환경을 원하는 경우 앱 플러그인을 사용하세요.

### 앱 플러그인의 접근 관리하기

[RBAC](https://grafana.com/docs/grafana/latest/administration/roles-and-permissions/access-control/rbac-for-app-plugins/)를 사용하여 앱 플러그인에 대한 접근을 사용자 지정합니다.

기본적으로 Viewer, Editor, Admin 역할은 조직 역할이 접근을 허용하는 모든 앱 플러그인에 접근할 수 있습니다.

접근 권한은 `fixed:plugins.app:reader` 역할로 부여됩니다.

!!! note

    사용자가 앱 플러그인을 보지 못하게 하려면 [이 권한 시나리오](https://grafana.com/docs/grafana/latest/administration/roles-and-permissions/access-control/plan-rbac-rollout-strategy/#prevent-viewers-from-accessing-an-app-plugin)를 참고하세요.
