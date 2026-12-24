<!-- 원문: https://docs.docker.com/security/provisioning/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 사용자 프로비저닝 개요

**구독:** Business<br>
**대상:** 관리자

싱글 사인온(SSO)을 구성한 뒤 계정을 만들고 조직에 사용자를 추가하는 방법을 선택하세요. 프로비저닝은 조직 소유자가 구성합니다. 회사의 경우 회사 소유자가 구성합니다. SSO에는 Docker Business 구독이 필요합니다.

## 프로비저닝 방법 선택하기

프로비저닝은 ID 공급자(IdP)를 바탕으로 계정을 만들고 업데이트합니다. Docker는 다음 방법을 지원합니다.

| 프로비저닝 방법 | 실행 시점 | 수명 주기 관리 | 기본 설정 |
| :--- | :--- | :--- | :--- |
| [System for Cross-domain Identity Management(SCIM)](scim/index.md) | IdP의 동기화 일정에 따라 또는 Provision on Demand를 통해 | 사용자를 생성 및 업데이트하고, 구성된 그룹을 동기화하며, 사용자를 프로비저닝 해제함 | 비활성화 |
| [Just-in-Time(JIT)](just-in-time.md) | 사용자가 SSO로 로그인할 때 | 사용자를 생성하고 SSO 어설션의 속성을 적용함. 사용자를 프로비저닝 해제하지 않음 | SSO를 구성하면 활성화 |
| [자동 프로비저닝](auto-provisioning.md) | 기존 Docker 사용자가 로그인하거나 이메일을 확인하고 그 주소가 확인된 도메인을 사용할 때 | 사용자를 조직에 추가함. 계정을 생성하거나 프로비저닝 해제하지 않음 | 비활성화 |

프로비저닝 방법을 선택한 뒤에는 [그룹 매핑](scim/group-mapping.md)을 활성화해 사용자를 하나 이상의 Docker 조직과 팀에 할당할 수 있습니다. 그룹 매핑은 SAML SSO 또는 SCIM에서만 동작합니다.

!!! important "Important"

    같은 도메인에서 JIT와 자동 프로비저닝을 함께 사용하면 예기치 않은 결과가 발생할 수 있습니다. SSO 연결에 속한 도메인에는 둘 다 활성화하지 마세요.

## JIT와 SCIM 함께 관리하기

SSO 연결을 구성할 때는 프로비저닝 방법이 하나 이상 활성화되어 있어야 합니다. JIT 프로비저닝은 기본적으로 켜져 있습니다. JIT를 끄려면 SCIM이 활성화되어 있어야 하고, 반대로 SCIM을 끄려면 JIT를 다시 활성화해야 합니다. SCIM과 JIT를 함께 활성화하는 경우 어느 쪽이 사용자와 속성을 관리할지 선택하세요. 선택하기 전에 [SCIM이 JIT와 함께 동작하는 방식](scim/index.md#choose-how-scim-works-with-jit)을 검토하세요.

## ID 공급자에서 속성 이름 설정하기

사용자가 SSO로 로그인하면 로그인 흐름이 계정을 식별하고, IdP가 보내는 내용을 바탕으로 이메일 주소와 전체 이름을 최신 상태로 유지합니다. IdP마다 이 두 속성에 사용하는 클레임 이름이 다릅니다. ID 공급자에서 전체 이름과 이메일 주소를 각각 SSO가 이미 허용하는 클레임 이름으로 설정하세요. SSO는 설정한 이름을 사용해 로그인한 사용자의 계정에 값을 저장합니다. 허용되는 클레임 이름은 [SSO 및 SAML 속성](../authentication/single-sign-on/connect.md#sso-and-saml-attributes)을 참고하세요.

조직, 팀, 역할은 SSO 로그인을 위해 설정하는 속성이 아니며, ID 공급자에도 포함되어 있지 않습니다. SCIM의 경우 ID 공급자에서 사용자 지정 속성을 만들고 외부 이름을 `dockerOrg`, `dockerTeam`, `dockerRole`로 설정합니다. IdP는 이 이름을 Docker로 보냅니다. SCIM은 각 이름을 인식해 사용자를 해당 조직과 팀에 배치하고 역할을 할당합니다. 속성을 만드는 방법은 [역할 매핑 설정하기](scim/provision-scim.md#set-up-role-mapping)를 참고하세요.

## 다음 단계

조직에 맞는 프로비저닝 방법을 선택하세요.

- 자동 프로비저닝에 사용할 도메인을 추가, 확인, 관리하려면 [도메인 추가 및 관리](domain-management.md)를 참고하세요.
- IdP와 Docker 간에 사용자 데이터를 동기화하려면 [SCIM 프로비저닝](scim/index.md)을 참고하세요.
- 첫 SSO 로그인 시 사용자 계정을 만들려면 [Just-in-Time(JIT) 프로비저닝](just-in-time.md)을 참고하세요.
- 이메일 주소가 확인된 도메인과 일치하는 사용자를 추가하려면 [자동 프로비저닝](auto-provisioning.md)을 참고하세요.
- 방법을 변경한 뒤 사용자에게 잘못된 역할이나 팀이 지정되면 [프로비저닝 문제 해결](troubleshoot-provisioning.md)을 참고하세요.
