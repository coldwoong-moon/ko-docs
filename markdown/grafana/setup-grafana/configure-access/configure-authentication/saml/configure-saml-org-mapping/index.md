<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-authentication/saml/configure-saml-org-mapping/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# SAML의 조직 매핑 설정하기

조직 매핑을 사용하면 ID 공급자에서 얻은 어트리뷰트 값에 따라 사용자를 Grafana의 특정 조직에 할당할 수 있습니다.

1. 설정 파일에서 [`assertion_attribute_org`](../../../../configure-grafana/enterprise-configuration/index.md#assertion_attribute_org)를 조직 정보를 저장하는 어트리뷰트 이름으로 설정합니다. 사용자가 여러 조직에 속하게 하려면 이 어트리뷰트는 배열일 수 있습니다.
1. [`org_mapping`](../../../../configure-grafana/enterprise-configuration/index.md#org_mapping) 옵션을 쉼표로 구분된 `Organization:OrgId` 쌍의 목록으로 설정하여 IdP의 조직을 ID로 지정한 Grafana 조직에 매핑합니다. 사용자가 여러 조직에서 서로 다른 역할을 갖게 하려면 이 옵션을 쉼표로 구분된 `Organization:OrgId:Role` 매핑 목록으로 설정할 수 있습니다.

예를 들어 `Org` 어설션 어트리뷰트 값을 기준으로 `Engineering` 조직의 사용자를 ID가 `2`인 Grafana 조직에 Editor로 할당하고 `Sales`의 사용자를 ID가 `3`인 조직에 Admin으로 할당하려면 다음 설정을 사용합니다.

```ini
[auth.saml]
assertion_attribute_org = Org
org_mapping = Engineering:2:Editor, Sales:3:Admin
```

!!! warning

    `org_mapping` 옵션은 매핑을 데이터베이스에 JSON으로 저장합니다. 크기 제한은 데이터베이스에 따라 다릅니다. Grafana 12.3 이전에는 MySQL에서 제한이 65,535바이트입니다. Grafana 12.3부터는 열이 `MEDIUMTEXT`를 사용하여 MySQL의 제한이 16,777,215바이트(약 16 MB)로 늘어납니다. 사용자를 더 세밀하게 나누어 제어해야 하는 경우에는 대신 [역할 및 팀 동기화](../configure-saml-team-role-mapping/index.md)를 사용하는 것이 좋습니다.

Grafana 11.5 버전부터 `org_mapping` 옵션에서 조직 ID 대신 조직 이름을 사용할 수 있습니다. 조직 이름은 대소문자를 구분하므로 설정하는 조직 이름이 Grafana의 조직 이름과 정확히 일치하는지 확인하세요. Grafana에서 조직 이름을 찾을 수 없으면 매핑은 무시됩니다. 외부 조직이나 조직 이름에 공백이 포함되어 있으면 `org_mapping` 옵션에 JSON 구문을 사용합니다.

```ini
org_mapping = ["Org 1:2:Editor", "ExternalOrg:ACME Corp.:Admin"]
```

매핑 중 하나에 `:`이 포함되어 있으면 JSON 구문을 사용하고 `:`을 백슬래시로 이스케이프합니다.

```ini
# Assign users from "External:Admin" to the organization with name "ACME Corp" as Admin
org_mapping = ["External\:Admin:ACME Corp:Admin"]
```

예를 들어 `Org` 어설션 어트리뷰트 값을 기준으로 `Engineering` 조직의 사용자를 이름이 `ACME Corp`인 Grafana 조직에 Editor로 할당하고 `Sales`의 사용자를 ID가 `3`인 조직에 Admin으로 할당하려면 다음과 같이 합니다.

```ini
[auth.saml]
assertion_attribute_org = Org
org_mapping = ["Engineering:ACME Corp:Editor", "Sales:3:Admin"]
```

IdP와 Grafana 모두에 여러 조직을 지정할 수 있습니다.

- `org_mapping = Engineering:2, Sales:2`는 `Engineering`과 `Sales`의 사용자를 Grafana의 `2`에 매핑합니다.
- `org_mapping = Engineering:2, Engineering:3`은 `Engineering`을 Grafana의 `2`와 `3` 모두에 할당합니다.

모든 사용자가 기본 역할로 일부 Grafana 조직에 속하게 하려면 SAML 조직으로 `*`를 사용할 수 있습니다.

- `org_mapping = *:2:Editor`는 모든 사용자를 Grafana에서 ID가 `2`인 조직에 Editor로 매핑합니다.

특정 SAML 조직의 모든 사용자를 기존의 모든 Grafana 조직에 추가하려면 매핑에서 Grafana 조직으로 `*`를 사용할 수 있습니다.

- `org_mapping = Engineering:*`는 `Engineering`의 사용자를 기존의 모든 Grafana 조직에 매핑합니다.
- `org_mapping = Administration:*:Admin`은 `Administration`의 사용자를 기존의 모든 Grafana 조직에 Admin으로 매핑합니다.
