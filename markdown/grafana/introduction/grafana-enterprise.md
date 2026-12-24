<!-- 원문: https://grafana.com/docs/grafana/latest/introduction/grafana-enterprise/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana Enterprise

Grafana Enterprise는 오픈 소스 버전에 없는 추가 기능을 포함하는 Grafana의 상용 에디션입니다.

Grafana Enterprise는 이미 알고 있고 좋아하는 Grafana 오픈 소스의 모든 것을 기반으로 [전용 데이터 소스 플러그인](#enterprise-data-sources)과 [추가 기능](#enterprise-features)을 포함합니다. 또한 Grafana 핵심 팀의 24x7x365 지원과 교육도 받을 수 있습니다.

Grafana Enterprise에 대해 더 알아보려면 [제품 페이지](https://grafana.com/enterprise)를 참고하세요.

## Grafana Cloud의 Enterprise 기능

Grafana Enterprise의 많은 기능은 유료 [Grafana Cloud](https://grafana.com/docs/grafana-cloud) 계정에서도 사용할 수 있습니다. 자세한 내용은 [Grafana Cloud 기능](https://grafana.com/docs/grafana-cloud/introduction/understand-grafana-cloud-features/)을 참고하세요. 가격과 요금제는 [Grafana Cloud 가격](https://grafana.com/pricing/)을 참고하세요.

Grafana Cloud로 마이그레이션하려면 [Grafana Enterprise에서 Grafana Cloud로 마이그레이션하기](https://grafana.com/docs/grafana/latest/administration/migration-guide/)를 참고하세요.

## 인증

Grafana Enterprise는 사용자를 인증하는 더 많은 방법과의 통합 및 향상된 인증 기능을 포함합니다.

### 팀 동기화

[팀 동기화](https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-team-sync/)를 사용하면 Grafana의 팀과 인증 제공자의 팀 간 동기화를 설정하여 사용자가 자동으로 올바른 팀에 속하게 할 수 있습니다.

지원되는 인증 제공자는 다음과 같습니다.

- [Auth Proxy](https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-authentication/auth-proxy/#team-sync-enterprise-only)
- [Entra ID OAuth](https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-authentication/entraid/#team-sync-enterprise-only)
- [GitHub OAuth](https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-authentication/github/#configure-team-synchronization)
- [일반 OAuth 통합](https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-authentication/generic-oauth/#configure-team-synchronization)
- [GitLab OAuth](https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-authentication/gitlab/#configure-team-synchronization)
- [Google OAuth](https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-authentication/google/#configure-team-synchronization)
- [LDAP](https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-authentication/enhanced-ldap/#ldap-group-synchronization-for-teams)
- [Okta](https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-authentication/okta/#configure-team-synchronization-enterprise-only)
- [SAML](https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-authentication/saml/#configure-team-sync)

### 향상된 LDAP 통합

[향상된 LDAP 통합](https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-authentication/enhanced-ldap/)을 사용하면 능동적 LDAP 동기화를 설정할 수 있습니다.

### SAML 인증

[SAML 인증](https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-authentication/saml/)을 사용하면 사용자가 SAML(Security Assertion Markup Language)을 사용하는 싱글 사인온 서비스로 인증할 수 있습니다.

### 보호된 역할

[보호된 역할](https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-authentication/#protected-roles)을 사용하면 인증 제공자를 변경할 때 한 인증 유형에서 다른 인증 유형으로 변환되지 않도록 제외되는 사용자 역할을 정의할 수 있습니다.

## Enterprise 기능

Grafana Enterprise는 다음 기능을 추가합니다.

- [역할 기반 접근 제어](https://grafana.com/docs/grafana/latest/administration/roles-and-permissions/access-control/): 역할 기반 권한으로 접근을 제어합니다.
- [데이터 소스 권한](../administration/data-source-management/index.md#data-source-permissions): 쿼리 접근을 특정 팀과 사용자로 제한합니다.
- [데이터 소스 쿼리 및 리소스 캐싱](../administration/data-source-management/index.md#query-and-resource-caching): 쿼리 결과를 Grafana에 일시적으로 저장하여 데이터 소스 부하와 속도 제한을 줄입니다.
- [보고](https://grafana.com/docs/grafana/latest/visualizations/dashboards/create-reports/): 임의의 대시보드에서 PDF 보고서를 생성하고, 원하는 사람에게 이메일로 보내도록 일정을 설정합니다.
- [대시보드를 PDF로 내보내기](../visualizations/dashboards/share-dashboards-panels/index.md#export-a-dashboard-as-pdf)
- [사용자 지정 브랜딩](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/configure-custom-branding/): 브랜드와 로고부터 바닥글 링크까지 Grafana를 맞춤 설정합니다.
- [사용 현황 인사이트](https://grafana.com/docs/grafana/latest/visualizations/dashboards/assess-dashboard-usage/): Grafana 인스턴스가 어떻게 사용되는지 파악합니다.
- [기록된 쿼리](https://grafana.com/docs/grafana/latest/administration/recorded-queries/): 데이터 소스의 시간에 따른 추세를 확인합니다.
- [Vault 통합](https://grafana.com/docs/grafana/latest/setup-grafana/configure-security/configure-database-encryption/#encrypting-your-database-with-a-key-from-a-key-management-service-kms): Vault로 설정이나 프로비저닝 시크릿을 관리합니다.
- [감사](https://grafana.com/docs/grafana/latest/setup-grafana/configure-security/audit-grafana/): Grafana 인스턴스의 중요한 변경 사항을 추적하여 의심스러운 활동을 관리하고 완화하며 규정 준수 요구 사항을 충족하도록 돕습니다.
- [요청 보안](https://grafana.com/docs/grafana/latest/setup-grafana/configure-security/configure-request-security/): Grafana 서버에서 나가는 요청을 제한할 수 있게 합니다.
- [런타임 설정 업데이트](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/settings-updates-at-runtime/): 재시작하지 않고 런타임에 Grafana 설정을 업데이트할 수 있게 합니다.

## Enterprise 데이터 소스

Grafana Enterprise 라이선스가 있으면 다음을 비롯한 프리미엄 데이터 소스도 사용할 수 있습니다.

- [Adobe Analytics](https://grafana.com/grafana/plugins/grafana-adobeanalytics-datasource)
- [Amazon Aurora](https://grafana.com/grafana/plugins/grafana-aurora-datasource)
- [Amazon DynamoDB](https://grafana.com/grafana/plugins/grafana-dynamodb-datasource/)
- [AppDynamics](https://grafana.com/grafana/plugins/dlopes7-appdynamics-datasource)
- [Atlassian Statuspage](https://grafana.com/grafana/plugins/grafana-atlassianstatuspage-datasource)
- [Azure Cosmos DB](https://grafana.com/grafana/plugins/grafana-azurecosmosdb-datasource)
- [Azure DevOps](https://grafana.com/grafana/plugins/grafana-azuredevops-datasource)
- [Catchpoint](https://grafana.com/grafana/plugins/grafana-catchpoint-datasource)
- [Cloudflare](https://grafana.com/grafana/plugins/grafana-cloudflare-datasource)
- [CockroachDB](https://grafana.com/grafana/plugins/grafana-cockroachdb-datasource)
- [Databricks](https://grafana.com/grafana/plugins/grafana-databricks-datasource)
- [Datadog](https://grafana.com/grafana/plugins/grafana-datadog-datasource)
- [Drone CI](https://grafana.com/grafana/plugins/grafana-drone-datasource)
- [Dynatrace](https://grafana.com/grafana/plugins/grafana-dynatrace-datasource)
- [GitLab](https://grafana.com/grafana/plugins/grafana-gitlab-datasource)
- [Grafana Enterprise Logs](https://grafana.com/grafana/plugins/grafana-enterprise-logs-app/)
- [Grafana Enterprise Metrics](https://grafana.com/grafana/plugins/grafana-metrics-enterprise-app/)
- [Grafana Enterprise Traces](https://grafana.com/grafana/plugins/grafana-enterprise-traces-app/)
- [Honeycomb](https://grafana.com/grafana/plugins/grafana-honeycomb-datasource)
- [IBM Db2](https://grafana.com/grafana/plugins/grafana-ibmdb2-datasource)
- [Jenkins](https://grafana.com/grafana/plugins/grafana-jenkins-datasource)
- [Jira](https://grafana.com/grafana/plugins/grafana-jira-datasource)
- [LogicMonitor](https://grafana.com/grafana/plugins/grafana-logicmonitor-datasource/)
- [Looker](https://grafana.com/grafana/plugins/grafana-looker-datasource/)
- [MongoDB](https://grafana.com/grafana/plugins/grafana-mongodb-datasource)
- [Netlify](https://grafana.com/grafana/plugins/grafana-netlify-datasource)
- [New Relic](https://grafana.com/grafana/plugins/grafana-newrelic-datasource)
- [Oracle Database](https://grafana.com/grafana/plugins/grafana-oracle-datasource)
- [PagerDuty](https://grafana.com/grafana/plugins/grafana-pagerduty-datasource)
- [Salesforce](https://grafana.com/grafana/plugins/grafana-salesforce-datasource)
- [SAP HANA®](https://grafana.com/grafana/plugins/grafana-saphana-datasource)
- [ServiceNow](https://grafana.com/grafana/plugins/grafana-servicenow-datasource)
- [Snowflake](https://grafana.com/grafana/plugins/grafana-snowflake-datasource)
- [SolarWinds](https://grafana.com/grafana/plugins/grafana-solarwinds-datasource)
- [Splunk](https://grafana.com/grafana/plugins/grafana-splunk-datasource)
- [Splunk Infrastructure Monitoring](https://grafana.com/grafana/plugins/grafana-splunk-monitoring-datasource)

- [Sqlyze](https://grafana.com/grafana/plugins/grafana-odbc-datasource)

- [Sumo Logic](https://grafana.com/grafana/plugins/grafana-sumologic-datasource)
- [Vercel](https://grafana.com/grafana/plugins/grafana-vercel-datasource)
- [Wavefront](https://grafana.com/grafana/plugins/grafana-wavefront-datasource)
- [Zendesk](https://grafana.com/grafana/plugins/grafana-zendesk-datasource)

## Grafana Enterprise 사용해 보기

라이선스를 구매하거나 평가판 라이선스를 받으려면 Grafana Labs [영업팀](https://grafana.com/contact?about=grafana-enterprise-stack)에 문의하세요.
