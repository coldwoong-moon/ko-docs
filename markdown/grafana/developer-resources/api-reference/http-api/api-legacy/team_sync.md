<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/api-legacy/team_sync/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 팀 동기화 API

!!! note

    Grafana 13부터 `/api` 엔드포인트는 `/apis` 라우트로 대체되면서 사용 중단됩니다. Grafana가 기존 API를 마이그레이션하는 중이므로, 현재 사용 중인 레거시 API와 정확히 일치하는 API가 아직 없을 수 있습니다.

    **이 변경은 현재 설정을 방해하거나 망가뜨리지 않습니다**. 레거시 API는 비활성화되지 않으며 계속 완전히 접근하고 사용할 수 있지만, `/api` 라우트는 더 이상 업데이트되지 않습니다.

    더 알아보려면 [Grafana의 새 API 구조](../apis.md)를 참고하세요.

> 팀 동기화는 Grafana Enterprise에서만 사용할 수 있습니다. [Grafana Enterprise](../../../../introduction/grafana-enterprise.md)에 대해 더 읽어 보세요.

> Grafana Enterprise를 실행하는 경우 일부 엔드포인트에는 특정 권한이 필요합니다. 자세한 내용은 [역할 기반 접근 제어 권한](../../../../administration/roles-and-permissions/access-control/custom-role-actions-scopes/index.md)을 참고하세요.

## 외부 그룹 조회하기

`GET /api/teams/:teamId/groups`

**필요한 권한**

설명은 [소개](#external-group-synchronization-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ---------------------- | -------- |
| teams.permissions:read | teams:\* |

**요청 예제**:

```http
GET /api/teams/1/groups HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

[
  {
    "orgId": 1,
    "teamId": 1,
    "groupId": "cn=editors,ou=groups,dc=grafana,dc=org"
  }
]
```

상태 코드는 다음과 같습니다.

- **200** - 성공
- **401** - 인증되지 않음
- **403** - 권한 거부됨

## 외부 그룹 추가하기

`POST /api/teams/:teamId/groups`

**필요한 권한**

설명은 [소개](#external-group-synchronization-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ----------------------- | -------- |
| teams.permissions:write | teams:\* |

**요청 예제**:

```http
POST /api/teams/1/groups HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer YWRtaW46YWRtaW4=

{
  "groupId": "cn=editors,ou=groups,dc=grafana,dc=org"
}
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

{"message":"Group added to Team"}
```

상태 코드는 다음과 같습니다.

- **200** - 성공
- **400** - 그룹이 이미 이 팀에 추가되어 있음
- **401** - 인증되지 않음
- **403** - 권한 거부됨
- **404** - 팀을 찾을 수 없음

## 외부 그룹 제거하기

`DELETE /api/teams/:teamId/groups?groupId=external-group-id`

**필요한 권한**

설명은 [소개](#external-group-synchronization-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ----------------------- | -------- |
| teams.permissions:write | teams:\* |

**요청 예제**:

```http
DELETE /api/teams/1/groups?groupId=cn%3Deditors%2Cou%3Dgroups%2Cdc%3Dgrafana%2Cdc%3Dorg HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

{"message":"Team Group removed"}
```

상태 코드는 다음과 같습니다.

- **200** - 성공
- **401** - 인증되지 않음
- **403** - 권한 거부됨
- **404** - 팀을 찾을 수 없음/그룹을 찾을 수 없음

## 팀 그룹 검색하기

`GET /api/teams/:teamId/groups/search`

페이지 매김을 지원하는 팀 그룹 검색입니다.

**필요한 권한**

| 액션 | 범위 |
| ---------------------- | -------- |
| teams.permissions:read | teams:\* |

**요청 예제**:

```http
GET /api/teams/1/groups/search?name=editors&query=group&page=1&perpage=10 HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

[
  {
    "totalCount": 1,
    "teamGroups": [
      {
        "orgId": 1,
        "teamId": 1,
        "groupId": "cn=editors,ou=groups,dc=grafana,dc=org"
      }
    ],
    "page": 1,
    "perPage": 10
  }
]
```

상태 코드는 다음과 같습니다.

- **200** - 성공
- **400** - 잘못된 요청(유효하지 않은 팀 ID 형식 또는 누락된 쿼리 매개변수)
- **401** - 인증되지 않음
- **403** - 권한 거부됨
- **500** - 내부 서버 오류
