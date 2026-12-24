<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-scim-provisioning/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# SCIM 프로비저닝 설정하기

SCIM(System for Cross-domain Identity Management)은 사용자 프로비저닝과 관리를 자동화할 수 있게 해 주는 개방형 표준입니다. SCIM을 사용하면 ID 공급자에서 Grafana로 사용자와 그룹을 프로비저닝하는 작업을 자동화할 수 있습니다.

!!! note

    [Grafana Enterprise](../../../introduction/grafana-enterprise.md)와 [Grafana Cloud](https://grafana.com/docs/grafana-cloud/)에서 사용할 수 있습니다.

## 장점

!!! note

    SCIM 프로비저닝은 SAML 인증에서만 작동합니다.
    다른 인증 방법은 지원되지 않습니다.

SCIM은 Grafana에서 사용자와 팀을 관리하는 데 여러 가지 장점을 제공합니다.

- **자동화된 사용자 프로비저닝**: ID 공급자에서 변경이 발생하면 Grafana에서 사용자를 자동으로 생성, 업데이트, 비활성화합니다.
- **자동화된 팀 수명 주기 관리**: 새 그룹이 추가되면 팀을 자동으로 만들고, 팀 멤버십을 업데이트하며, ID 공급자에서 그룹이 제거되면 팀을 삭제합니다.
- **관리 부담 감소**: 수동 사용자 관리 작업을 없애고 사람의 실수 위험을 줄입니다.
- **보안 강화**: 사용자가 조직을 떠나면 자동으로 접근을 비활성화합니다.

## 인증 및 접근 요구 사항

Grafana에서 SCIM을 활성화하면 다음 요구 사항과 제한이 적용됩니다.

1. **사용자 프로비저닝과 인증 흐름에 같은 ID 공급자 사용**: 인증과 사용자 프로비저닝 모두에 같은 ID 공급자를 사용해야 합니다.

2. **보안 제한**: SAML을 사용할 때 로그인 인증 흐름에서는 ID 공급자와 Grafana 사이의 SAML 어설션 교환에 ID 공급자에서의 사용자 고유 식별자가 담긴 `userUID` SAML 어설션이 포함되어야 합니다.
    - [Entra ID](../configure-authentication/saml/configure-saml-with-entraid/index.md#configure-saml-assertions-when-using-scim-provisioning)에서 `userUID` SAML 어설션 설정하기
    - [Okta](../configure-authentication/saml/configure-saml-with-okta/index.md#configure-saml-assertions-when-using-scim-provisioning)에서 `userUID` SAML 어설션 설정하기

### SAML 식별자를 SCIM `externalId`에 맞추기

SCIM 프로비저닝과 함께 SAML을 사용할 때는 SCIM `externalId`를 SAML 사용자 식별자에 맞추세요. 안정적인 IdP 어트리뷰트(예: Entra ID `user.objectid`)를 SCIM `externalId`로 사용하고 같은 값을 SAML 클레임으로 보냅니다. SAML 인증이 SCIM으로 프로비저닝된 사용자 및 그 권한에 연결되도록 `assertion_attribute_external_uid` 설정으로 Grafana가 이 클레임을 읽게 설정합니다.

SAML 식별자와 SCIM `externalId`가 다르면 Grafana가 인증된 사용자를 의도한 SCIM 프로필에 연결하지 못할 수 있으며, 이로 인해 잘못된 접근이 발생할 수 있습니다. IdP가 안정적이고 고유한 식별자를 보내는지, 그리고 그 식별자가 SCIM `externalId`와 일치하는지 확인하세요. 어트리뷰트 설정에 대한 자세한 내용은 IdP 문서와 [Entra ID](configure-scim-with-entraid/index.md) 및 [Okta](configure-scim-with-okta/index.md)용 Grafana SCIM 통합 가이드를 참고하세요.

## Grafana 사용자 인터페이스로 SCIM 설정하기

Grafana 사용자 인터페이스를 사용하여 Grafana에서 SCIM을 설정할 수 있습니다. 이렇게 하려면 **Administration > Authentication > SCIM**으로 이동합니다.

Grafana SCIM UI는 Grafana 설정 파일에서 SCIM을 설정하는 것에 비해 다음과 같은 장점이 있습니다.

- Grafana Cloud 사용자가 접근할 수 있습니다.
- 설정을 업데이트한 후 Grafana를 다시 시작할 필요가 없습니다.
- 인증 설정 권한을 사용하면 Admin처럼 지나치게 허용적인 역할에 의존하지 않고 Grafana의 접근 범위를 제한할 수 있습니다.

!!! note

    Grafana 사용자 인터페이스(UI)를 통해 변경한 설정은 Grafana 설정 파일이나 환경 변수로 지정한 설정보다 우선합니다. 즉, UI에서 설정을 수정하면 환경 변수로 지정하거나 설정 파일에 정의한 해당 설정을 재정의합니다.

### SCIM 설정 구성하기

Grafana에 로그인하고 **Administration > Authentication > SCIM**으로 이동합니다. 여기에서 다음 설정을 구성할 수 있습니다.

| 설정 | 필수 | 설명 | 기본값 |
| ------------------------------ | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------- |
| `Enable Group Sync` | 아니요 | SCIM 그룹 프로비저닝을 활성화합니다. 활성화하면 Grafana는 ID 공급자의 SCIM 요청에 따라 팀을 생성, 업데이트, 삭제합니다. 팀 동기화가 활성화되어 있으면 활성화할 수 없습니다. | `false` |
| `Reject Non-Provisioned Users` | 아니요 | 활성화하면 SCIM으로 프로비저닝되지 않은 사용자의 로그인을 막습니다. Cloud Portal 사용자는 이 설정과 관계없이 항상 로그인할 수 있습니다. | `false` |
| `Enable User Sync` | 예 | SCIM 사용자 프로비저닝을 활성화합니다. 활성화하면 Grafana는 ID 공급자의 SCIM 요청에 따라 사용자를 생성, 업데이트, 비활성화합니다. | `false` |

SCIM UI에는 스택 도메인, 스택 ID, 테넌트 URL을 포함하여 ID 공급자에서 SCIM을 설정하는 데 도움이 될 수 있는 정보도 표시됩니다.

### 다음 단계

Grafana에서 SCIM을 설정한 후 ID 공급자를 설정합니다.

- [Okta로 SCIM 설정하기](configure-scim-with-okta/index.md)
- [Entra ID로 SCIM 설정하기](configure-scim-with-entraid/index.md)

## 설정 파일로 SCIM 설정하기

아래 표는 모든 SCIM 설정 옵션을 설명합니다. 다른 Grafana 설정과 마찬가지로 이러한 옵션을 [환경 변수](../../configure-grafana/index.md#override-configuration-with-environment-variables)로 적용할 수 있습니다.

| 설정 | 필수 | 설명 | 기본값 |
| ------------------------------ | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------- |
| `user_sync_enabled` | 예 | SCIM 사용자 프로비저닝을 활성화합니다. 활성화하면 Grafana는 ID 공급자의 SCIM 요청에 따라 사용자를 생성, 업데이트, 비활성화합니다. | `false` |
| `group_sync_enabled` | 아니요 | SCIM 그룹 프로비저닝을 활성화합니다. 활성화하면 Grafana는 ID 공급자의 SCIM 요청에 따라 팀을 생성, 업데이트, 삭제합니다. 팀 동기화가 활성화되어 있으면 활성화할 수 없습니다. | `false` |
| `reject_non_provisioned_users` | 아니요 | 활성화하면 SCIM으로 프로비저닝되지 않은 사용자의 로그인을 막습니다. Cloud Portal 사용자는 이 설정과 관계없이 항상 로그인할 수 있습니다. | `false` |

!!! warning

    **팀 동기화 호환성**:

    - SCIM 그룹 동기화(`group_sync_enabled = true`)와 팀 동기화는 동시에 활성화할 수 없습니다.
    - SCIM 사용자 동기화(`user_sync_enabled = true`)는 팀 동기화와 함께 사용할 수 있습니다.
    - 마이그레이션과 호환성에 대한 자세한 내용은 [SCIM과 팀 동기화 비교](manage-users-teams/index.md#scim-vs-team-sync)를 참고하세요.

### SCIM 설정 예제

```ini
[auth.scim]
user_sync_enabled = true
group_sync_enabled = false
reject_non_provisioned_users = false
```

## Terraform으로 SCIM 설정하기

[Grafana Terraform 공급자](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/scim_config)를 사용하여 Grafana에서 SCIM 프로비저닝을 설정할 수도 있습니다. 이 접근 방식은 코드형 인프라 배포와 자동화된 프로비저닝에 특히 유용합니다.

### Terraform SCIM 설정 예제

```hcl
resource "grafana_scim_config" "scim_config" {
  user_sync_enabled            = true
  group_sync_enabled           = false
  reject_non_provisioned_users = false
}
```

### Terraform SCIM 설정 옵션

Terraform `grafana_scim_config` 리소스는 수동 설정과 같은 설정 옵션을 지원합니다.

| 설정 | 필수 | 설명 | 기본값 |
| ------------------------------ | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------- |
| `user_sync_enabled` | 예 | SCIM 사용자 프로비저닝을 활성화합니다. 활성화하면 Grafana는 ID 공급자의 SCIM 요청에 따라 사용자를 생성, 업데이트, 비활성화합니다. | `false` |
| `group_sync_enabled` | 아니요 | SCIM 그룹 프로비저닝을 활성화합니다. 활성화하면 Grafana는 ID 공급자의 SCIM 요청에 따라 팀을 생성, 업데이트, 삭제합니다. 팀 동기화가 활성화되어 있으면 활성화할 수 없습니다. | `false` |
| `reject_non_provisioned_users` | 아니요 | 활성화하면 SCIM으로 프로비저닝되지 않은 사용자의 로그인을 막습니다. Cloud Portal 사용자는 이 설정과 관계없이 항상 로그인할 수 있습니다. | `false` |

## 지원되는 ID 공급자

다음 ID 공급자가 지원됩니다.

- [Entra ID](../configure-authentication/entraid/index.md)
- [Okta](../configure-authentication/saml/index.md)

## 작동 방식

동기화 과정은 다음과 같이 작동합니다.

1. ID 공급자와 Grafana 모두에서 SCIM을 설정합니다.
2. ID 공급자가 Grafana SCIM API 엔드포인트로 SCIM 요청을 보냅니다.
3. Grafana가 이러한 요청을 처리하여 사용자와 팀을 생성, 업데이트 또는 비활성화하고 팀 멤버십을 동기화합니다.

## 다른 동기화 방법과의 비교

Grafana는 사용자, 팀, 역할을 동기화하는 여러 가지 방법을 제공합니다.
다음 표에서는 장점을 이해하는 데 도움이 되도록 SCIM을 다른 동기화 방법과 비교합니다.

| 동기화 방법 | 사용자 | 팀 | 역할 | 자동화 | 주요 이점 | 제한 사항 | 온프레미스 | 클라우드 |
| ------------------------------------------------------------------------------ | ----- | ----- | ----- | ---------- | ------------------------------------------------------------------------ | ------------------------------------------------------------ | ------- | ----- |
| SCIM | ✅ | ✅ | ⚠️ | 전체 | 자동 팀 생성을 포함한 완전한 사용자 및 팀 수명 주기 관리 | SAML 인증이 필요하며 기본 역할에는 역할 동기화를 사용 | ✅ | ✅ |
| [팀 동기화](../configure-team-sync.md) | ❌ | ⚠️ | ❌ | 부분 | 기존 팀에 팀 멤버십을 동기화 | 팀을 직접 만들어야 하며 팀 수명 주기 관리가 없음 | ✅ | ✅ |
| [활성 LDAP 동기화](../configure-authentication/enhanced-ldap/index.md) | ✅ | ❌ | ❌ | 전체 | LDAP 사용자의 백그라운드 동기화 | LDAP 환경으로 제한됨 | ✅ | ❌ |
| [역할 동기화](../configure-authentication/saml/index.md#configure-role-sync) | ❌ | ❌ | ✅ | 전체 | 기본 역할 할당의 완전한 자동화 | 기본 역할로만 제한됨 | ✅ | ✅ |
| [조직 매핑](../configure-authentication/saml/index.md#configure-organization-mapping) | ❌ | ❌ | ⚠️ | 전체 | 조직별 기본 역할 할당의 완전한 자동화 | 기본 역할로만 제한되며 온프레미스에서만 사용 가능 | ⚠️ | ❌ |

### 주요 장점

- **포괄적인 사용자 및 팀 자동화**: SCIM은 사용자와 팀 프로비저닝을 완전히 자동화하며, 역할 관리는 역할 동기화를 통해 별도로 처리됩니다.
- **동적 팀 생성**: ID 공급자 그룹에 따라 팀이 자동으로 만들어집니다.
- **거의 실시간 동기화**: ID 공급자의 변경 사항은 공급자의 동기화 일정에 따라 반영됩니다.
- **엔터프라이즈 지원**: 복잡한 사용자 관리가 필요한 대규모 조직을 위해 설계되었습니다.

## 다음 단계

- [SCIM 프로비저닝으로 사용자와 팀 관리하기](manage-users-teams/index.md)
- [SCIM 프로비저닝 문제 해결하기](troubleshooting/index.md)
- [Entra ID로 SCIM 설정하기](https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-authentication/configure-scim-with-entraid/)
- [Okta로 SCIM 설정하기](configure-scim-with-okta/index.md)
