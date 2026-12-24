<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-security/audit-grafana/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana 인스턴스 감사하기

감사를 사용하면 Grafana 인스턴스의 중요한 변경 사항을 추적할 수 있습니다. 배포에 따라 감사 로그를 파일, Loki 호환 엔드포인트 또는 Grafana 기본 로거로 보낼 수 있습니다.

!!! note

    [Grafana Enterprise](../../introduction/grafana-enterprise.md)와 [Grafana Cloud](https://grafana.com/docs/grafana-cloud/)에서 사용할 수 있습니다.

API 요청이나 API 요청을 트리거하는 UI 동작만 감사 로그를 생성합니다.

- **Grafana Enterprise**는 파일, Loki, 콘솔의 세 가지 내보내기 도구를 모두 지원합니다.
- **Grafana Cloud**는 Loki 내보내기 도구를 사용합니다. Grafana Cloud 인스턴스의 감사 로그를 활성화하려면 [지원 티켓을 제출하세요](https://grafana.com/profile/org/tickets/new). 표준 수집 및 보존 요금이 적용됩니다.

## 감사 로그 이해하기

감사 로그는 다음과 같은 사용자 동작을 나타내는 JSON 객체입니다.

- 대시보드와 데이터 소스 같은 리소스의 수정.
- 사용자의 로그인 실패.

### 감사 로그 형식 살펴보기

감사 로그에는 다음 필드가 포함됩니다. **\*** 표시가 붙은 필드는 항상 사용할 수 있고, 나머지는 로깅된 동작의 유형에 따라 다릅니다.

| 필드 이름 | 유형 | 설명 |
| ------------------------------ | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `timestamp`\* | string | 요청이 이루어진 날짜와 시간으로, [RFC3339](https://tools.ietf.org/html/rfc3339#section-5.6) 형식을 사용하는 협정 세계시(UTC)입니다. |
| `user`\* | object | 요청을 보낸 사용자에 대한 정보입니다. `isAnonymous=false`이면 `UserID` 또는 `ApiKeyID` 필드 중 하나에 내용이 들어 있습니다. |
| `user.userId` | number | 요청을 보낸 Grafana 사용자의 ID입니다. |
| `user.orgId`\* | number | 요청을 보낸 사용자의 현재 조직입니다. |
| `user.orgRole` | string | 요청을 보낸 사용자의 현재 역할입니다. |
| `user.name` | string | 요청을 보낸 Grafana 사용자의 이름입니다. |
| `user.authTokenId` | number | 사용자 인증 토큰의 ID입니다. |
| `user.apiKeyId` | number | 요청에 사용된 Grafana API 키의 ID입니다. |
| `user.serviceAccountTokenId` | number | 요청에 사용된 서비스 계정 토큰의 ID입니다. |
| `user.serviceAccountTokenName` | string | 요청에 사용된 서비스 계정 토큰의 이름입니다. |
| `user.isAnonymous`\* | boolean | 익명 사용자가 요청을 보냈으면 `true`입니다. 그렇지 않으면 `false`입니다. |
| `action`\* | string | 요청 동작입니다. 예를 들어 `create`, `update`, `manage-permissions`입니다. |
| `request`\* | object | HTTP 요청에 대한 정보입니다. |
| `request.params` | object | 요청의 경로 매개변수입니다. |
| `request.query` | object | 요청의 쿼리 매개변수입니다. |
| `request.body` | string | 요청의 본문입니다. 유효한 JSON이 아니면 `<non-marshalable format>`으로 채워집니다. |
| `result`\* | object | HTTP 응답에 대한 정보입니다. |
| `result.statusType` | string | 요청 동작이 성공했으면 `success`입니다. 그렇지 않으면 `failure`입니다. |
| `result.statusCode` | number | 요청의 HTTP 상태입니다. |
| `result.failureMessage` | string | HTTP 오류 메시지입니다. |
| `result.body` | string | 응답 본문입니다. 유효한 JSON이 아니면 `<non-marshalable format>`으로 채워집니다. |
| `resources` | array | 요청 동작이 영향을 준 리소스에 대한 정보입니다. `login`이나 `logout` 같은 리소스가 아닌 동작의 경우 이 필드는 null일 수 있습니다. |
| `resources[x].id` | number | 사용할 수 있는 경우 리소스의 ID입니다. |
| `resources[x].type`\* | string | 로깅된 리소스의 유형입니다: `alert`, `alert-notification`, `annotation`, `api-key`, `auth-token`, `dashboard`, `datasource`, `folder`, `org`, `panel`, `playlist`, `report`, `team`, `user` 또는 `version`. |
| `resources[x].uid` | string | 사용할 수 있는 경우 리소스의 UID입니다. |
| `resources[x].name` | string | 사용할 수 있는 경우 리소스의 이름입니다. Grafana는 현재 `user` 리소스에 대해 이 필드를 채웁니다. |
| `requestUri`\* | string | 요청 URI입니다. |
| `ipAddress`\* | string | 요청이 이루어진 IP 주소입니다. |
| `userAgent`\* | string | 요청을 보낸 에이전트입니다. |
| `grafanaVersion`\* | string | 이 로그가 만들어질 때의 Grafana 현재 버전입니다. |
| `additionalData` | object | 요청에 대해 제공될 수 있는 추가 정보입니다. |

`additionalData` 필드에는 다음 정보가 포함될 수 있습니다.

| 필드 이름 | 동작 | 설명 |
| ------------------- | --------------------- | -------------------------------------------------------------------------------- |
| `loginUsername` | `login` | Grafana 인증 양식에 사용된 로그인입니다. |
| `extUserInfo` | `login` | 로그인에 사용된 외부 시스템이 제공한 사용자 정보입니다. |
| `authTokenCount` | `login` | 로그인한 사용자의 활성 인증 토큰 수입니다. |
| `terminationReason` | `logout` | 수동 로그아웃이나 토큰 만료처럼 사용자가 로그아웃한 이유입니다. |
| `billing_role` | `billing-information` | 전송되는 청구 정보와 연결된 청구 역할입니다. |

### 기록된 동작 식별하기

감사 로그에는 다음 범주의 동작에 대한 기록이 포함됩니다. 각 동작은 JSON 레코드의
`action` 필드와 `resources[...].type` 필드로 구분됩니다.

예를 들어 API 키를 만들면 다음과 같은 감사 로그가 생성됩니다.

```json {hl_lines=4}
{
  "action": "create",
  "resources": [
    {
      "id": 1,
      "type": "api-key"
    }
  ],
  "timestamp": "2021-11-12T22:12:36.144795692Z",
  "user": {
    "userId": 1,
    "orgId": 1,
    "orgRole": "Admin",
    "username": "admin",
    "isAnonymous": false,
    "authTokenId": 1
  },
  "request": {
    "body": "{\"name\":\"example\",\"role\":\"Viewer\",\"secondsToLive\":null}"
  },
  "result": {
    "statusType": "success",
    "statusCode": 200,
    "responseBody": "{\"id\":1,\"name\":\"example\"}"
  },
  "resources": [
    {
      "id": 1,
      "type": "api-key"
    }
  ],
  "requestUri": "/api/auth/keys",
  "ipAddress": "127.0.0.1:54652",
  "userAgent": "Mozilla/5.0 (X11; Linux x86_64; rv:94.0) Gecko/20100101 Firefox/94.0",
  "grafanaVersion": "8.3.0-pre"
}
```

일부 동작은 `requestUri` 필드로만 구분할 수 있습니다. 이러한 동작에 대해서는
`requestUri` 필드의 관련 패턴이 제시됩니다.

기록된 거의 모든 동작은 API 요청이나 API 요청을 트리거하는 UI 동작에 해당합니다. 예를 들어 동작 `{"action": "email", "resources": [{"type": "report"}]}`는 예약된 전송이 아니라 사용자가 시작한 보고서 이메일 미리 보기에 해당합니다.

#### 세션

| 동작 | 구분 필드 |
| -------------------------------- | ------------------------------------------------------------------------------------------ |
| 로그인 | `{"action": "login-AUTH-MODULE"}` \* |
| 로그아웃 \*\* | `{"action": "logout"}` |
| 사용자 강제 로그아웃 | `{"action": "logout-user"}` |
| 사용자 인증 토큰 제거 | `{"action": "revoke-auth-token", "resources": [{"type": "auth-token"}, {"type": "user"}]}` |
| API 키 생성 | `{"action": "create", "resources": [{"type": "api-key"}]}` |
| API 키 삭제 | `{"action": "delete", "resources": [{"type": "api-key"}]}` |

\* 여기서 `AUTH-MODULE`은 인증 모듈의 이름입니다: `grafana`, `saml`,
`ldap` 등. \
\*\* 수동 로그아웃, 토큰 만료/해지, [SAML 단일 로그아웃](../configure-access/configure-authentication/saml/index.md#single-logout)이 포함됩니다.

#### 서비스 계정

| 동작 | 구분 필드 |
| ---------------------------- | ----------------------------------------------------------------------------------------------------- |
| 서비스 계정 생성 | `{"action": "create", "resources": [{"type": "service-account"}]}` |
| 서비스 계정 업데이트 | `{"action": "update", "resources": [{"type": "service-account"}]}` |
| 서비스 계정 삭제 | `{"action": "delete", "resources": [{"type": "service-account"}]}` |
| 서비스 계정 토큰 생성 | `{"action": "create", "resources": [{"type": "service-account"}, {"type": "service-account-token"}]}` |
| 서비스 계정 토큰 삭제 | `{"action": "delete", "resources": [{"type": "service-account"}, {"type": "service-account-token"}]}` |
| API 키 숨기기 | `{"action": "hide-api-keys"}` |
| 여러 API 키 마이그레이션 | `{"action": "migrate-api-keys"}` |
| API 키 마이그레이션 | `{"action": "migrate-api-keys"}, "resources": [{"type": "api-key"}]}` |

#### 접근 제어

| 동작 | 구분 필드 |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| 역할 생성 | `{"action": "create", "resources": [{"type": "role"}]}` |
| 역할 업데이트 | `{"action": "update", "resources": [{"type": "role"}]}` |
| 역할 삭제 | `{"action": "delete", "resources": [{"type": "role"}]}` |
| 내장 역할 할당 | `{"action": "assign-builtin-role", "resources": [{"type": "role"}, {"type": "builtin-role"}]}` |
| 내장 역할 제거 | `{"action": "remove-builtin-role", "resources": [{"type": "role"}, {"type": "builtin-role"}]}` |
| 팀 역할 부여 | `{"action": "grant-team-role", "resources": [{"type": "team"}]}` |
| 팀 역할 설정 | `{"action": "set-team-roles", "resources": [{"type": "team"}]}` |
| 팀 역할 취소 | `{"action": "revoke-team-role", "resources": [{"type": "role"}, {"type": "team"}]}` |
| 사용자 역할 부여 | `{"action": "grant-user-role", "resources": [{"type": "role"}, {"type": "user"}]}` |
| 사용자 역할 설정 | `{"action": "set-user-roles", "resources": [{"type": "user"}]}` |
| 사용자 역할 취소 | `{"action": "revoke-user-role", "resources": [{"type": "role"}, {"type": "user"}]}` |
| 폴더에 대한 사용자 권한 설정 | `{"action": "set-user-permissions-on-folder", "resources": [{"type": "folder"}, {"type": "user"}]}` |
| 폴더에 대한 팀 권한 설정 | `{"action": "set-team-permissions-on-folder", "resources": [{"type": "folder"}, {"type": "team"}]}` |
| 폴더에 대한 기본 역할 권한 설정 | `{"action": "set-basic-role-permissions-on-folder", "resources": [{"type": "folder"}, {"type": "builtin-role"}]}` |
| 대시보드에 대한 사용자 권한 설정 | `{"action": "set-user-permissions-on-dashboards", "resources": [{"type": "dashboard"}, {"type": "user"}]}` |
| 대시보드에 대한 팀 권한 설정 | `{"action": "set-team-permissions-on-dashboards", "resources": [{"type": "dashboard"}, {"type": "team"}]}` |
| 대시보드에 대한 기본 역할 권한 설정 | `{"action": "set-basic-role-permissions-on-dashboards", "resources": [{"type": "dashboard"}, {"type": "builtin-role"}]}` |
| 팀에 대한 사용자 권한 설정 | `{"action": "set-user-permissions-on-teams", "resources": [{"type": "teams"}, {"type": "user"}]}` |
| 서비스 계정에 대한 사용자 권한 설정 | `{"action": "set-user-permissions-on-service-accounts", "resources": [{"type": "service-account"}, {"type": "user"}]}` |
| 데이터 소스에 대한 사용자 권한 설정 | `{"action": "set-user-permissions-on-data-sources", "resources": [{"type": "datasource"}, {"type": "user"}]}` |
| 데이터 소스에 대한 팀 권한 설정 | `{"action": "set-team-permissions-on-data-sources", "resources": [{"type": "datasource"}, {"type": "team"}]}` |
| 데이터 소스에 대한 기본 역할 권한 설정 | `{"action": "set-basic-role-permissions-on-data-sources", "resources": [{"type": "datasource"}, {"type": "builtin-role"}]}` |

#### 사용자 관리

| 동작 | 구분 필드 |
| ------------------------- | ------------------------------------------------------------------- |
| 사용자 생성 | `{"action": "create", "resources": [{"type": "user"}]}` |
| 사용자 업데이트 | `{"action": "update", "resources": [{"type": "user"}]}` |
| 사용자 삭제 | `{"action": "delete", "resources": [{"type": "user"}]}` |
| 사용자 비활성화 | `{"action": "disable", "resources": [{"type": "user"}]}` |
| 사용자 활성화 | `{"action": "enable", "resources": [{"type": "user"}]}` |
| 비밀번호 업데이트 | `{"action": "update-password", "resources": [{"type": "user"}]}` |
| 비밀번호 재설정 이메일 전송 | `{"action": "send-reset-email"}` |
| 비밀번호 재설정 | `{"action": "reset-password"}` |
| 권한 업데이트 | `{"action": "update-permissions", "resources": [{"type": "user"}]}` |
| 가입 이메일 전송 | `{"action": "signup-email"}` |
| 가입 링크 클릭 | `{"action": "signup"}` |
| LDAP 설정 다시 로드 | `{"action": "ldap-reload"}` |
| LDAP에서 사용자 가져오기 | `{"action": "ldap-search"}` |
| LDAP와 사용자 동기화 | `{"action": "ldap-sync", "resources": [{"type": "user"}]` |

#### 팀 및 조직 관리

| 동작 | 구분 필드 |
| ------------------------------------ | ---------------------------------------------------------------------------- |
| 팀 추가 | `{"action": "create", "requestUri": "/api/teams"}` |
| 팀 업데이트 | `{"action": "update", "requestUri": "/api/teams/TEAM-ID"}`\* |
| 팀 삭제 | `{"action": "delete", "requestUri": "/api/teams/TEAM-ID"}`\* |
| 팀에 외부 그룹 추가 | `{"action": "create", "requestUri": "/api/teams/TEAM-ID/groups"}`\* |
| 팀에서 외부 그룹 제거 | `{"action": "delete", "requestUri": "/api/teams/TEAM-ID/groups/GROUP-ID"}`\* |
| 팀에 사용자 추가 | `{"action": "create", "resources": [{"type": "user"}, {"type": "team"}]}` |
| 팀 구성원 권한 업데이트 | `{"action": "update", "resources": [{"type": "user"}, {"type": "team"}]}` |
| 팀에서 사용자 제거 | `{"action": "delete", "resources": [{"type": "user"}, {"type": "team"}]}` |
| 조직 생성 | `{"action": "create", "resources": [{"type": "org"}]}` |
| 조직 업데이트 | `{"action": "update", "resources": [{"type": "org"}]}` |
| 조직 삭제 | `{"action": "delete", "resources": [{"type": "org"}]}` |
| 조직에 사용자 추가 | `{"action": "create", "resources": [{"type": "org"}, {"type": "user"}]}` |
| 조직의 사용자 역할 변경 | `{"action": "update", "resources": [{"type": "user"}, {"type": "org"}]}` |
| 조직에서 사용자 제거 | `{"action": "delete", "resources": [{"type": "user"}, {"type": "org"}]}` |
| 조직에 외부 사용자 초대 | `{"action": "org-invite", "resources": [{"type": "org"}, {"type": "user"}]}` |
| 초대 취소 | `{"action": "revoke-org-invite", "resources": [{"type": "org"}]}` |

\* 여기서 `TEAM-ID`는 영향을 받는 팀의 ID이고, `GROUP-ID`(있는 경우)는 외부 그룹의
ID입니다.

#### 폴더 및 대시보드 관리

| 동작 | 구분 필드 |
| ----------------------------- | ------------------------------------------------------------------------ |
| 폴더 생성 | `{"action": "create", "resources": [{"type": "folder"}]}` |
| 폴더 업데이트 | `{"action": "update", "resources": [{"type": "folder"}]}` |
| 폴더 권한 업데이트 | `{"action": "manage-permissions", "resources": [{"type": "folder"}]}` |
| 폴더 삭제 | `{"action": "delete", "resources": [{"type": "folder"}]}` |
| 대시보드 생성/업데이트 | `{"action": "create-update", "resources": [{"type": "dashboard"}]}` |
| 대시보드 가져오기 | `{"action": "create", "resources": [{"type": "dashboard"}]}` |
| 대시보드 권한 업데이트 | `{"action": "manage-permissions", "resources": [{"type": "dashboard"}]}` |
| 이전 대시보드 버전 복원 | `{"action": "restore", "resources": [{"type": "dashboard"}]}` |
| 대시보드 삭제 | `{"action": "delete", "resources": [{"type": "dashboard"}]}` |

#### 라이브러리 요소 관리

| 동작 | 구분 필드 |
| ---------------------- | ------------------------------------------------------------------ |
| 라이브러리 요소 생성 | `{"action": "create", "resources": [{"type": "library-element"}]}` |
| 라이브러리 요소 업데이트 | `{"action": "update", "resources": [{"type": "library-element"}]}` |
| 라이브러리 요소 삭제 | `{"action": "delete", "resources": [{"type": "library-element"}]}` |

#### 데이터 소스 관리

| 동작 | 구분 필드 |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| 데이터 소스 생성 | `{"action": "create", "resources": [{"type": "datasource"}]}` |
| 데이터 소스 업데이트 | `{"action": "update", "resources": [{"type": "datasource"}]}` |
| 데이터 소스 삭제 | `{"action": "delete", "resources": [{"type": "datasource"}]}` |
| 데이터 소스 권한 활성화 | `{"action": "enable-permissions", "resources": [{"type": "datasource"}]}` |
| 데이터 소스 권한 비활성화 | `{"action": "disable-permissions", "resources": [{"type": "datasource"}]}` |
| 역할, 팀 또는 사용자에게 데이터 소스 권한 부여 | `{"action": "create", "resources": [{"type": "datasource"}, {"type": "dspermission"}]}`\* |
| 데이터 소스 권한 제거 | `{"action": "delete", "resources": [{"type": "datasource"}, {"type": "dspermission"}]}` |
| 데이터 소스 캐싱 활성화 | `{"action": "enable-cache", "resources": [{"type": "datasource"}]}` |
| 데이터 소스 캐싱 비활성화 | `{"action": "disable-cache", "resources": [{"type": "datasource"}]}` |
| 데이터 소스 캐싱 설정 업데이트 | `{"action": "update", "resources": [{"type": "datasource"}]}` |

\* `resources`에는 `"type":`이 `"user"` 또는 `"team"`으로 설정된 세 번째 항목이 포함될 수도 있습니다.

#### 데이터 소스 쿼리

| 동작 | 구분 필드 |
| ---------------- | ------------------------------------------------------------ |
| 데이터 소스 쿼리 | `{"action": "query", "resources": [{"type": "datasource"}]}` |

#### 보고

| 동작 | 구분 필드 |
| ------------------------- | -------------------------------------------------------------------------------- |
| 보고서 생성 | `{"action": "create", "resources": [{"type": "report"}, {"type": "dashboard"}]}` |
| 보고서 업데이트 | `{"action": "update", "resources": [{"type": "report"}, {"type": "dashboard"}]}` |
| 보고서 삭제 | `{"action": "delete", "resources": [{"type": "report"}]}` |
| 이메일로 보고서 전송 | `{"action": "email", "resources": [{"type": "report"}]}` |
| 보고 설정 업데이트 | `{"action": "change-settings"}` |

#### 주석, 재생 목록, 스냅샷 관리

| 동작 | 구분 필드 |
| --------------------------------- | ------------------------------------------------------------------------------------ |
| 주석 생성 | `{"action": "create", "resources": [{"type": "annotation"}]}` |
| Graphite 주석 생성 | `{"action": "create-graphite", "resources": [{"type": "annotation"}]}` |
| 주석 업데이트 | `{"action": "update", "resources": [{"type": "annotation"}]}` |
| 주석 부분 수정 | `{"action": "patch", "resources": [{"type": "annotation"}]}` |
| 주석 삭제 | `{"action": "delete", "resources": [{"type": "annotation"}]}` |
| 패널의 모든 주석 삭제 | `{"action": "mass-delete", "resources": [{"type": "dashboard"}, {"type": "panel"}]}` |
| 재생 목록 생성 | `{"action": "create", "resources": [{"type": "playlist"}]}` |
| 재생 목록 업데이트 | `{"action": "update", "resources": [{"type": "playlist"}]}` |
| 재생 목록 삭제 | `{"action": "delete", "resources": [{"type": "playlist"}]}` |
| 스냅샷 생성 | `{"action": "create", "resources": [{"type": "dashboard"}, {"type": "snapshot"}]}` |
| 스냅샷 삭제 | `{"action": "delete", "resources": [{"type": "snapshot"}]}` |
| 삭제 키로 스냅샷 삭제 | `{"action": "delete", "resources": [{"type": "snapshot"}]}` |

#### 프로비저닝

| 동작 | 구분 필드 |
| --------------------------------- | ------------------------------------------ |
| 프로비저닝된 대시보드 다시 로드 | `{"action": "provisioning-dashboards"}` |
| 프로비저닝된 데이터 소스 다시 로드 | `{"action": "provisioning-datasources"}` |
| 프로비저닝된 플러그인 다시 로드 | `{"action": "provisioning-plugins"}` |
| 프로비저닝된 알림 다시 로드 | `{"action": "provisioning-alerts"}` |
| 프로비저닝된 접근 제어 다시 로드 | `{"action": "provisioning-accesscontrol"}` |

#### 플러그인 관리

| 동작 | 구분 필드 |
| ---------------- | ------------------------- |
| 플러그인 설치 | `{"action": "install"}` |
| 플러그인 제거 | `{"action": "uninstall"}` |

#### 기타

| 동작 | 구분 필드 |
| ------------------------ | ------------------------------------------------------------ |
| 라이선스 토큰 설정 | `{"action": "create", "requestUri": "/api/licensing/token"}` |
| 청구 정보 저장 | `{"action": "billing-information"}` |

#### 클라우드 마이그레이션 관리

| 동작 | 구분 필드 |
| -------------------------------- | ----------------------------------------------------------- |
| 클라우드 인스턴스에 연결 | `{"action": "connect-instance"}` |
| 클라우드 인스턴스에서 연결 해제 | `{"action": "disconnect-instance"}` |
| 스냅샷 빌드 | `{"action": "build", "resources": [{"type": "snapshot"}]}` |
| 스냅샷 업로드 | `{"action": "upload", "resources": [{"type": "snapshot"}]}` |

#### 일반 동작

위에 나열된 동작 외에도 API에 대한 모든 HTTP 요청(`POST`, `PATCH`, `PUT`, `DELETE`)은
다음 일반 동작 중 하나로 기록됩니다.

`GET` 요청도 기록할 수 있습니다. 활성화하려면 [감사 로깅 설정하기](#configure-audit-logging)를 참고하세요.

| 동작 | 구분 필드 |
| -------------- | ------------------------------ |
| POST 요청 | `{"action": "post-action"}` |
| PATCH 요청 | `{"action": "partial-update"}` |
| PUT 요청 | `{"action": "update"}` |
| DELETE 요청 | `{"action": "delete"}` |
| GET 요청 | `{"action": "retrieve"}` |

## 감사 로깅 설정하기

!!! note

    감사 기능은 기본적으로 비활성화되어 있습니다.

감사 로그는 파일에 저장하거나, Loki 호환 엔드포인트로 보내거나, Grafana 기본 로거로 보낼 수 있습니다. [설정 파일](../configure-grafana/index.md)에서 사용할 내보내기 도구를 선택할 수 있습니다.

옵션은 `file`, `loki`, `logger`입니다. `file loki`처럼 공백을 사용하여 여러 모드를 구분합니다.

모든 내보내기 도구를 모든 배포에서 사용할 수 있는 것은 아닙니다.

| 내보내기 도구 | Grafana Enterprise | Grafana Cloud |
| -------- | ------------------ | ------------- |
| 파일 | 예(기본값) | 아니요 |
| Loki | 예 | 예(기본값) |
| 콘솔 | 예 | 아니요 |

대시보드 콘텐츠는 로그 크기를 크게 늘릴 수 있으므로 기본적으로 감사 로그에 나타나지 않습니다. 대시보드 콘텐츠를 포함하려면 `log_dashboard_content` 옵션을 활성화합니다.

데이터 소스 쿼리 요청 본문과 응답 본문도 기본적으로 제외됩니다. `log_datasource_query_request_body` 또는 `log_datasource_query_response_body`를 활성화하면 로그 양이 크게 늘어나고 쿼리 매개변수, 자격 증명, 개인 식별 정보 같은 민감한 데이터가 노출될 수 있습니다.

Grafana는 `DELETE /api/admin/users/{id}`를 처리하기 전에 삭제에 성공한 후에도 감사 로그가 이를 유지할 수 있도록 사용자의 표시 이름(표시 이름이 비어 있으면 로그인)을 캡처하려고 시도합니다. `snapshot_timeout` 옵션은 이 조회에 대한 협력적 컨텍스트 마감 시간을 설정합니다. 사용자 저장소가 컨텍스트 취소를 준수해야 하므로 이 설정은 요청 지연 시간의 엄격한 상한이 아닙니다. 조회가 실패하거나 마감 시간이 만료된 것을 확인하면 Grafana는 계속해서 요청을 처리합니다. 삭제가 성공하면 감사 로그에서 `resources[x].name`이 생략됩니다.

```ini
[auditing]
# Enable the auditing feature
enabled = false
# List of enabled loggers
loggers = file
# Keep dashboard content in the logs (request or response fields); this can significantly increase the size of your logs.
log_dashboard_content = false
# Whether to record data source queries' request body. This can significantly increase the size of your logs. Disabled by default.
log_datasource_query_request_body = false
# Whether to record data source queries' response body. This can significantly increase the size of your logs. Disabled by default.
log_datasource_query_response_body = false
# Keep requests and responses body; this can significantly increase the size of your logs.
verbose = false
# Write an audit log for every status code.
# By default it only logs the following ones: 2XX, 3XX, 401, 403 and 500.
log_all_status_codes = false
# Maximum response body (in bytes) to be audited; 500KiB by default.
# May help reducing the memory footprint caused by auditing.
max_response_size_bytes = 512000
# Timeout for resolving resource names before Grafana serves a request that
# may delete resources. Uses duration format, for example, 500ms or 2s.
# The default is 500ms.
snapshot_timeout = 500ms
```

각 내보내기 도구에는 고유한 설정 필드가 있습니다.

### 파일 내보내기 도구

!!! note

    파일 내보내기 도구는 Grafana Enterprise에서만 사용할 수 있습니다.

감사 로그는 파일에 저장됩니다. 이러한 파일을 저장하는 데 사용할 폴더를 설정할 수 있습니다. 로그는 파일 크기를 초과할 때와 새로운 날이 시작될 때 순환됩니다.

```ini
[auditing.logs.file]
# Path to logs folder
path = data/log
# Maximum log files to keep
max_files = 5
# Max size in megabytes per log file
max_file_size_mb = 256
```

### Loki 내보내기 도구

감사 로그는 HTTP 또는 gRPC를 통해 [Loki](https://grafana.com/oss/loki/) 호환 엔드포인트로 전송됩니다. 이 내보내기 도구를 사용하여 Grafana Cloud Logs, 자체 호스팅 Loki 인스턴스 또는 Loki 푸시 API를 받아들이는 다른 서비스로 로그를 보낼 수 있습니다.

!!! note

    Loki 내보내기 도구의 HTTP 옵션은 Grafana Enterprise 7.4 이상 버전에서만 사용할 수 있습니다.

```ini
[auditing.logs.loki]
# Set the communication protocol to use with Loki (can be grpc or http)
type = grpc
# Set the address for writing logs to Loki
url = localhost:9095
# Defaults to true. If true, it establishes a secure connection to Loki
tls = true
# Set the tenant ID for Loki communication, which is disabled by default.
# The tenant ID is required to interact with Loki running in multi-tenant mode.
tenant_id =
# Only available for the HTTP client. Disabled by default.
# How long to wait before sending a request to Loki with the batch of events. Uses duration format, for example, 5s, 1m
# Whichever threshold is hit first between `batch_wait_duration` and `batch_size_bytes` triggers the batch to be sent to Loki.
# If the wait duration is very long and the `batch_size_bytes` is very high, events might take a long time to be sent.
# To enable batching, you must also set the `batch_size_bytes` configuration option.
batch_wait_duration =
# Only available for the HTTP client. Disabled by default.
# How many events, in bytes, to accumulate in a single batch before sending it to Loki.
# Whichever threshold is hit first between `batch_wait_duration` and `batch_size_bytes` triggers the batch to be sent to Loki.
# If you want to always wait for the `batch_wait_duration`, set `batch_size_bytes` to a very high number.
# To enable batching, you must also set the `batch_wait_duration` configuration option.
batch_size_bytes =
```

여러 Grafana 인스턴스가 같은 Loki 서비스로 로그를 보내거나 감사 로그가 아닌 로그에도 Loki를 사용하는 경우, 감사 로그에는 식별에 도움이 되는 추가 레이블이 함께 제공됩니다.

| 레이블 | 값 |
| ---------------- | ---------------------------------------------------- |
| host | Grafana 인스턴스가 실행 중인 OS 호스트 이름 |
| grafana_instance | 애플리케이션 URL |
| kind | `auditing` |

Loki 인스턴스에 기본 인증이 필요하면 URL 필드에 자격 증명을 지정합니다. 예를 들면 다음과 같습니다.

```ini
# Set the communication protocol to use with Loki (can be grpc or http)
type = http
# Set the address for writing logs to Loki
url = user:password@localhost:3000
```

### 콘솔 내보내기 도구

!!! note

    콘솔 내보내기 도구는 Grafana Enterprise에서만 사용할 수 있습니다.

감사 로그는 Grafana 기본 로거로 전송됩니다. 감사 로그는 `auditing.console` 로거를 사용하며 `debug` 수준으로 로깅됩니다. 디버그 로깅을 활성화하는 방법을 알아보려면 [로그 설정](../configure-grafana/index.md#log) 섹션을 참고하세요. 이 방법으로 감사 로그에 접근하는 것은 프로덕션 용도로 권장하지 않습니다.
