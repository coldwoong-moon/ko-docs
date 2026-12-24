<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-scim-provisioning/troubleshooting/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# SCIM 프로비저닝 문제 해결하기

이 페이지에서는 Grafana에서 SCIM 프로비저닝을 설정하고 사용할 때 발생할 수 있는 일반적인 문제의 해결 방법을 제공합니다.

## 사용자 프로비저닝 문제

### 오류: "invalid namespace"

**원인:** SCIM 엔드포인트 URL의 형식이 잘못되었습니다.

**해결 방법:** URL이 올바른 형식을 따르는지 확인합니다.

```bash
https://{$GRAFANA_URL}/apis/scim.grafana.app/v0alpha1/namespaces/{$STACK_ID}/Users
```

각 항목의 의미는 다음과 같습니다.

- `{$GRAFANA_URL}`은 Grafana URL입니다(서브도메인 형식).
- `{$STACK_ID}`는 Grafana 스택 ID입니다.
    - **Grafana Cloud:** `stack-123` 같은 형식(Grafana Cloud 대시보드에서 확인할 수 있음)
    - **온프레미스:** `default` 또는 조직 이름을 사용

## 인증 문제

### 오류: "HTTP 403 Forbidden"

**원인:** 토큰이 잘못되었거나 권한이 부족합니다.

**해결 방법:**

1. **토큰 확인:** 서비스 계정 세부 정보 페이지에서 새 토큰을 생성합니다.
2. **권한 확인:** 서비스 계정이 Grafana 인스턴스에서 `Editor` 또는 `Admin` 역할을 가지고 있는지 확인합니다.

### 오류: "HTTP 401 Unauthorized"

**원인:** 인증 토큰이 유효하지 않거나 만료되었습니다.

**해결 방법:** Grafana의 서비스 계정 세부 정보 페이지에서 새 토큰을 생성합니다.

## 로그인 문제

### 오류: "User sync failed"

**원인:** 사용자의 고유 식별자 필드가 SAML 어설션에 올바르게 설정되어 있지 않습니다.

**해결 방법:** ID 공급자에 따라 필요한 SAML 어설션을 추가합니다.

| SAML 어설션 | ID 공급자 | 값 |
| -------------- | ----------------- | -------------------------------- |
| `userUID` | Entra ID | `objectId` |
| `userUID` | Okta | `user.getInternalProperty("id")` |

## 다음 단계

- [SCIM 프로비저닝으로 사용자와 팀 관리하기](../manage-users-teams/index.md)
- [Entra ID로 SCIM 설정하기](../configure-scim-with-entraid/index.md)
- [Okta로 SCIM 설정하기](../configure-scim-with-okta/index.md)
