<!-- 원문: https://grafana.com/docs/grafana/latest/whatsnew/whats-new-in-v9-1/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana v9.1의 새로운 기능

Grafana의 사용성, 성능, 보안에 초점을 맞춘 다양한 개선 사항을 담은 Grafana v9.1을 발표하게 되어 기쁩니다.
대시보드를 공유하고 임베드하는 새로운 옵션, 검색 및 탐색 개선, 새로운 패널 옵션, 추가 인증 기능을 알아보려면 계속 읽어 보세요.
Grafana Enterprise의 새로운 싱글 사인온 및 역할 기반 접근 제어 옵션 등도 자세히 알아볼 수 있습니다.
자세한 내용은 전체 [변경 로그](https://github.com/grafana/grafana/blob/main/CHANGELOG.md)를 참고하세요.

## OSS

### 인증과 보안

#### Grafana 서비스 계정 정식 출시

서비스 계정은 Grafana 내 머신 접근 방식이 발전한 형태입니다.
서비스 계정마다 만료 날짜가 서로 독립적인 여러 API 토큰을 만들 수 있으며, 서비스 계정을 삭제하지 않고 일시적으로 비활성화할 수 있습니다.
이러한 이점 덕분에 서비스 계정은 Terraform과 기타 앱이 Grafana에 인증하는 더 유연한 방법이 됩니다.

서비스 계정은 [Grafana Enterprise](../introduction/grafana-enterprise.md)의 [역할 기반 접근 제어](../administration/roles-and-permissions/access-control/index.md)와도 함께 작동합니다.
서비스 계정에 특정 역할을 부여하여 수행할 수 있는 기능을 제한함으로써 보안을 강화할 수 있습니다.
서비스 계정은 Grafana v8.5부터 베타 상태였습니다.
그동안 UI와 API 키에서의 마이그레이션 경로를 개선했고, 서비스 계정을 팀에 추가하고 팀 권한을 상속할 수 있게 했습니다.
서비스 계정에 대해 자세히 알아보려면 [문서](../administration/service-accounts/index.md)를 참고하세요.

[그림: 서비스 계정 토큰 추가](https://grafana.com/static/img/docs/service-accounts/add-service-account-token-9-1.png)

#### JWT URL 임베딩

이제 `https://example.grafana.net/dashboard/uuid?aut_token=<jwt_token>`과 같이 Grafana의 URL에 JWT 토큰을 직접 추가하여 다른 애플리케이션에 Grafana를 쉽게 임베드할 수 있습니다.
JWT 토큰이 요청 URL을 통해 Grafana에 전달되면 Grafana는 특정 사용자와 연결된 토큰을 검증하고 인증하여, 해당 사용자가 볼 수 있는 대시보드에 대한 접근을 허용합니다.
JWT URL 임베딩이 실제로 작동하는 모습을 보려면 [샘플 프로젝트](https://github.com/grafana/grafana-iframe-oauth-sample)를 참고하세요.

> **참고:** Grafana Cloud 사용자는 JWT URL 임베딩과 `allow_embedding`을 사용할 수 없습니다. Grafana Cloud에서는 [공개 대시보드](../visualizations/dashboards/share-dashboards-panels/shared-dashboards.md)를 사용하세요. 이를 활성화하려면 [지원 팀에 티켓을 여세요](https://grafana.com/docs/grafana-cloud/account-management/support/).

[그림: Grafana를 임베드하는 데 사용된 JWT 토큰](https://grafana.com/static/img/docs/dashboards/jwt-url-embedding-9-1.png)

#### GitHub OAuth2 인증의 조직 역할 매핑

이제 `role_attribute_path` 설정 옵션을 사용하여 GitHub OAuth2로 사용자나 팀을 특정 [Grafana 조직 역할](../administration/roles-and-permissions/index.md#organization-roles)에 매핑할 수 있습니다.
Grafana는 경로 조회와 역할 매핑에 [JMESPath](https://jmespath.org/examples.html)를 사용합니다.
자세한 내용은 [문서](../setup-grafana/configure-access/configure-authentication/github/index.md#map-roles)를 참고하세요.

Grafana Cloud 사용자는 [Cloud Portal에서 지원 티켓을 열어](https://grafana.com/profile/org#support) 이 기능을 사용할 수 있습니다.

[그림: 역할 매핑을 사용한 GitHub OAuth2 인증 설정](https://grafana.com/static/img/docs/permissions/org-role-mapping-github-9-1.png)

### 검색과 탐색

#### (베타) 패널 제목 검색과 검색 개선

패널 제목으로 검색하는 성능을 개선했습니다.
패널 제목이 검색 쿼리와 일치하면 검색 결과에 표시됩니다.
이 기능은 몇 주에 걸쳐 Grafana Cloud 사용자에게 순차적으로 배포되며, `panelTitleSearch` 기능 토글을 활성화하여 사용할 수도 있습니다.

패널 제목 검색은 업데이트된 대시보드 검색 방식을 사용합니다.
이전에는 Grafana가 SQL 데이터베이스 쿼리를 사용하여 제목으로 대시보드를 찾았습니다.
기능 토글을 활성화하면 Grafana가 모든 대시보드의 인메모리 인덱스를 구축할 수 있습니다.
Grafana의 검색에 대해 자세히 알아보려면 [문서](../visualizations/dashboards/use-dashboards/index.md#dashboard-search)를 참고하세요.

[그림: 패널 제목 검색](https://grafana.com/static/img/docs/dashboards/panel-title-search-9-1.png)

#### 탐색 모음의 별표 표시한 대시보드

곧 있을 Grafana 탐색 개선의 일환으로, 이제 탐색 모음에서 [별표 표시한 대시보드](../visualizations/dashboards/use-dashboards/index.md)에 직접 접근할 수 있습니다.

[그림: 별표 표시한 대시보드에 접근](https://grafana.com/static/img/docs/dashboards/starred-dashboards-9-1.png)

### 패널

#### 히트맵 개선

버전 9.0에서 발표된 베타 히트맵이 이제 Grafana 전체에서 사용됩니다.
성능이 개선되었으며, 이제 [exemplar](../fundamentals/exemplars/index.md)를 지원합니다.
히트맵 패널에 대해 자세히 알아보려면 [문서](../visualizations/panels-visualizations/visualizations/heatmap/index.md)를 참고하세요.

[그림: 히트맵 패널](https://grafana.com/static/img/docs/panels/heatmap-panel-9-1.png)

#### Geomap

이제 패널의 새로운 [측정 도구](../visualizations/panels-visualizations/visualizations/geomap/index.md#show-measure-tools)를 사용하여 Geomap 시각화에서 거리와 면적을 모두 측정할 수 있습니다.
Geomap 패널에 대해 자세히 알아보려면 [문서](../visualizations/panels-visualizations/visualizations/geomap/index.md)를 참고하세요.

[그림: Geomap 패널 측정 도구 - 면적](https://grafana.com/static/img/docs/geomap-panel/geomap-map-controls-measure-area-9-1-0.png)

#### (베타) 트레이스에서 메트릭으로 이동

이제 메트릭 쿼리를 트레이스에 연결할 수 있습니다.
이 기능은 `traceToMetrics` 기능 토글을 활성화하여 사용할 수 있습니다.
Grafana Cloud 사용자는 [Cloud Portal에서 지원 티켓을 열어](https://grafana.com/profile/org#support) 이 기능을 사용할 수 있습니다.

트레이싱 데이터 소스 설정에서 메트릭 데이터 소스를 선택하고, 태그를 추가하고, 쿼리를 작성합니다.
각 쿼리는 각 스팬에 링크로 나타납니다.
설정한 태그 값은 메트릭 쿼리에 동적으로 추가됩니다.
원하는 어떤 메트릭에도 연결할 수 있습니다.
서비스나 스팬으로 필터링한 스팬 지속 시간, 개수, 오류 메트릭이 좋은 출발점입니다.
Tempo 1.4에 도입된 메트릭 생성기는 트레이스에서 메트릭으로 이동하는 기능과 매우 잘 어울립니다.
메트릭 생성기에 대해 자세히 알아보려면 [블로그 게시물](https://grafana.com/blog/2022/05/02/new-in-grafana-tempo-1.4-introducing-the-metrics-generator/)을 참고하세요.

[그림: 트레이스를 메트릭 쿼리에 연결](https://grafana.com/static/img/docs/panels/trace-to-metrics-9-1.png)

#### (베타) APM 테이블

이제 Grafana에서 애플리케이션 성능 관리(Application Performance Management, APM) 데이터를 얻을 수 있습니다.
데이터는 Tempo 데이터 소스의 Service Graph 탭 아래에 테이블로 표시됩니다.
이 기능을 사용하려면 `tempoApmTable` 기능 토글을 활성화하세요.
APM 테이블의 데이터를 받으려면 메트릭 생성기도 활성화해야 합니다.

Grafana Cloud 사용자는 [Cloud Portal에서 지원 티켓을 열어](https://grafana.com/profile/org#support) 이 기능을 사용할 수 있습니다.

APM 테이블은 비율, 오류, 지속 시간(Rate, Errors, Duration, RED) 메트릭을 표시합니다.
상위 5개 RED 스팬 메트릭을 보려면 테이블 요약 뷰를 사용하세요.
스팬 메트릭은 Tempo [메트릭 생성기](https://grafana.com/blog/2022/05/02/new-in-grafana-tempo-1.4-introducing-the-metrics-generator/)를 사용하여 생성됩니다.

테이블에 여러 링크도 직접 넣었습니다.
이 링크는 데이터를 더 자세히 조사할 수 있는 Prometheus 쿼리로 안내합니다.
테이블에서 Tempo 검색으로 바로 이동하는 링크도 제공하므로 APM 메트릭을 더 쉽게 조사할 수 있습니다.

APM 테이블에 대해 자세히 알아보려면 [문서](../datasources/tempo/index.md#apm-table)를 참고하세요.

[그림: Explore 뷰의 APM 테이블](https://grafana.com/static/img/docs/panels/apm-table-9-1.png)

### 공유

#### (알파) 공개 대시보드

공개 대시보드는 알파 기능으로 제공되며 `publicDashboards` 기능 토글로 활성화할 수 있습니다.
Grafana Cloud 사용자는 [Cloud Portal에서 지원 티켓을 열어](https://grafana.com/profile/org#support) 이 기능을 사용할 수 있습니다.

공개적으로 공유하려는 대시보드의 링크를 생성할 수 있습니다.
링크가 있는 사람은 누구나 해당 대시보드에 접근할 수 있으며, 그 외에는 아무것도 접근할 수 없습니다.

대시보드의 공개 뷰에는 몇 가지 제한이 있습니다.

- 공개 대시보드를 통해 데이터 소스에 임의의 쿼리를 실행할 수 없습니다.
    공개 대시보드는 원본 대시보드에 저장된 쿼리만 실행할 수 있습니다.
- 공개 대시보드는 읽기 전용 키오스크 뷰로 표시됩니다.
- 시간 범위는 대시보드의 기본 시간 범위로 고정됩니다.

자세히 알아보려면 [문서](../visualizations/dashboards/share-dashboards-panels/shared-dashboards.md)를 참고하세요.

#### Grafana Alerting의 프로비저닝 개선

Grafana Alerting 리소스를 디스크에서 직접 프로비저닝할 수 있습니다. 이는 대시보드나 데이터 소스에 이미 사용하고 있을 수 있는 방식입니다.
Grafana Alerting 리소스는 Grafana를 처음 설정할 때 한 번 프로비저닝됩니다.

Grafana Alerting의 프로비저닝은 현재 다음 리소스를 지원합니다.

- 경보 규칙
- 수신 지점(contact point)
- 알림 정책
- 음소거 시간
- 텍스트 템플릿

자세한 내용은
[프로비저닝 문서](../administration/provisioning/index.md)를 참고하세요.

## Grafana Enterprise

### 공유와 사용자 지정

#### 보고 기능 개선

Grafana 버전 9.1에서는 보고 기능이 다음과 같은 몇 가지 구체적인 면에서 개선되었습니다.

- 보고서를 게시하기 전에 대시보드를 빠르게 업데이트하거나 다른 변경을 해야 하는 경우에 대비해 보고서 초안을 저장할 수 있습니다.
- 보고서 PDF의 각 페이지에 대시보드 이름이 포함되며, 이는 여러 페이지로 된 보고서에 유용합니다.
- 같은 대시보드를 서로 다른 시간 범위로 한 보고서에 여러 번 넣어 보낼 수 있습니다.
    예를 들어 지난달의 수치를 이번 달의 수치와 비교하여 공유할 수 있습니다.
    대시보드를 보고서에 두 번 첨부하면 대시보드는 동일한 템플릿 변수를 사용합니다.

보고 기능에 대해 자세히 알아보려면 [문서](../visualizations/dashboards/create-reports/index.md)를 참고하세요.

[그림: 보고서를 초안으로 저장](https://grafana.com/static/img/docs/enterprise/reporting-draft-9-1.png)

#### (베타) Grafana UI에서 사용자 지정 브랜딩 설정

사용자 지정 브랜딩(이전 명칭은 화이트 라벨링)을 사용하면 Grafana UI의 일부를 사용자 지정할 수 있습니다.
바닥글에 내부 문서, 가이드, 지원으로 연결되는 링크를 추가할 수 있고, 팀이나 회사의 정체성을 반영하도록 Grafana의 로그인 페이지, 로고, 기타 그래픽 요소를 업데이트할 수 있습니다.

이전에는 Grafana의 설정 파일에서만 사용자 지정 브랜딩을 설정할 수 있었습니다.
이제 UI의 Grafana Admin 섹션에서 사용자 지정을 실험해 보거나 API를 사용하여 브랜딩과 링크를 사용자 지정할 수 있습니다.
이는 자체 관리형 고객만 사용할 수 있는 얼리 액세스 기능입니다.

[그림: 사용자 지정 브랜딩 설정](https://grafana.com/static/img/docs/enterprise/custom-branding-9-1.png)

### 인증과 보안

#### 앱 플러그인, 사용량 인사이트, 쿼리 캐싱을 위한 RBAC

역할 기반 접근 제어(RBAC)를 지속적으로 개선하는 과정의 일환으로, Grafana의 모든 기능에 RBAC를 순차적으로 적용하고 있습니다.
v9.1에서는 OnCall과 Synthetics 같은 앱 플러그인에 접근할 수 있는 사용자, 팀, 역할을 정할 수 있습니다.

> **참고:** 앱 플러그인에 대한 보기 역할이나 편집 역할은 아직 정의할 수 없습니다.
> 예를 들어 사용자에게 OnCall에 대한 보기 전용 접근 권한은 아직 부여할 수 없습니다.
> 이러한 정의 기능은 향후 릴리스에서 제공될 예정입니다.

대시보드 및 데이터 소스 사용량 인사이트와 데이터 소스 쿼리 캐싱 설정을 보고, 편집하고, 관리할 수 있는 사람도 제어할 수 있습니다.
자세한 내용은 [RBAC 문서](../administration/roles-and-permissions/access-control/index.md)를 참고하세요.

[그림: 앱 플러그인에 대한 역할 기반 접근 설정](https://grafana.com/static/img/docs/enterprise/rbac-app-plugins-9-1.png)

#### Grafana API를 사용한 데이터베이스 암호화 키 교체

Grafana 버전 9.0에서는 Grafana가 데이터 소스 자격 증명 같은 비밀을 암호화하는 방법을 [개편](whats-new-in-v9-0.md#envelope-encryption-is-generally-available-and-enabled-by-default)하여, 암호화 키를 교체하고 Hashicorp Vault, AWS Key Management Service, Azure Key Vault 같은 키 관리 시스템과 통합할 수 있게 했습니다.

이제 API를 통해 키를 교체하고 비밀을 다시 암호화할 수 있습니다.
이를 통해 Grafana를 배포하면서 더 쉽게 안전하게 설정할 수 있습니다.
자세히 알아보려면 [데이터베이스 암호화 설정](../setup-grafana/configure-security/configure-database-encryption/index.md#configure-database-encryption) 가이드를 참고하세요.

#### 상세 로깅을 사용한 Grafana의 모든 작업 감사

감사 로그는 활동을 관리하고 위험을 완화하며 규정 준수 요구 사항을 충족하는 데 도움이 됩니다.
기본적으로 Grafana는 무언가를 변경하는 모든 작업(사용자가 대시보드를 만들거나 업데이트하는 경우, 다른 사용자의 권한을 업데이트하는 경우 등)에 대해 감사 로그를 내보냅니다.
GET과 페이지 조회를 포함하여 Grafana 서버의 모든 작업을 기록하려면 이제 `verbose mode`를 켤 수 있습니다.
이렇게 하면 로그가 더 많아지지만, 특정 문제를 디버깅하거나 보안 또는 규정 준수를 위해 Grafana에서 일어나는 모든 일을 빠짐없이 포착하는 데 유용할 수 있습니다.
자세히 알아보려면 [설정 문서](../setup-grafana/configure-grafana/enterprise-configuration/index.md#verbose)를 참고하세요.

[그림: 상세 감사 로깅 출력](https://grafana.com/static/img/docs/enterprise/verbose-audit-logs-9-1.png)

#### SAML, LDAP, OAuth ID 공급자에서 동기화된 사용자 보기(편집 불가)

SAML, LDAP 또는 OAuth 공급자에서 사용자를 동기화하면 이름과 이메일 주소 같은 일부 사용자 설정이 ID 공급자에서 동기화됩니다.
이전에는 Grafana UI에서 이러한 설정을 편집할 수 있었지만 원래 값으로 되돌아갔습니다.
사용자 관리를 더 명확하게 하기 위해, 이제 어떤 설정이 ID 공급자에서 동기화되는지 볼 수 있지만 해당 설정을 편집할 수는 없습니다.
인증에 대해 자세히 알아보려면 [문서](../setup-grafana/configure-access/configure-authentication/index.md)를 참고하세요.

[그림: OAuth로 동기화된 사용자의 비대화형 뷰](https://grafana.com/static/img/docs/enterprise/oauth-synced-user-9-1.png)

#### 팀 동기화에서 LDAP 그룹의 와일드카드 지원

팀 동기화를 사용하면 인증 공급자의 팀과 Grafana 팀 간의 동기화를 설정할 수 있습니다.
여러 팀을 만들 필요 없이 기존 Active Directory를 효율적으로 활용할 수 있도록, 이제 LDAP 그룹을 설정할 때 와일드카드를 사용하여 여러 Active Directory 그룹을 하나의 팀에 한꺼번에 추가할 수 있습니다.

[그림: 팀 동기화에 와일드카드 매핑 사용](https://grafana.com/static/img/docs/enterprise/ldap-wildcard-teamsync-9-1.png)

#### AzureAD SAML Single Logout의 Redirect 바인딩 지원

SAML Single Logout을 사용하면 사용자가 SAML 싱글 사인온(SSO)을 통해 설정된 현재 IdP(ID 공급자) 세션과 연결된 모든 애플리케이션에서 로그아웃할 수 있습니다.
더 많은 사용 사례를 통합할 수 있도록 Single Logout에 HTTP-Redirect 바인딩 지원을 추가했습니다.
