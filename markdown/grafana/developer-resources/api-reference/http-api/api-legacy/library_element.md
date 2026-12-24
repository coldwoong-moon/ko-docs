<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/api-legacy/library_element/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 라이브러리 요소 API

!!! note

    Grafana 13부터 `/api` 엔드포인트는 `/apis` 라우트로 대체되면서 사용 중단됩니다. Grafana가 기존 API를 마이그레이션하는 중이므로, 현재 사용 중인 레거시 API와 정확히 일치하는 API가 아직 없을 수 있습니다.

    **이 변경은 현재 설정을 방해하거나 망가뜨리지 않습니다**. 레거시 API는 비활성화되지 않으며 계속 완전히 접근하고 사용할 수 있지만, `/api` 라우트는 더 이상 업데이트되지 않습니다.

    더 알아보려면 [Grafana의 새 API 구조](../apis.md)를 참고하세요.

## 식별자(id)와 고유 식별자(uid)

라이브러리 요소의 식별자(ID)는 자동으로 증가하는 숫자 값이며 Grafana 설치마다 고유합니다.

라이브러리 요소의 고유 식별자(UID)는 여러 Grafana 설치 사이에서 라이브러리 요소를 고유하게 식별합니다. 라이브러리 요소를 생성할 때 지정하지 않으면 자동으로 생성됩니다. UID는 라이브러리 요소에 접근하거나 여러 Grafana 설치 사이에서 라이브러리 요소를 동기화할 때 일관된 URL을 제공합니다.

UID의 최대 길이는 40자입니다.

## 모든 라이브러리 요소 조회하기

`GET /api/library-elements`

인증된 사용자가 볼 권한이 있는 모든 라이브러리 요소의 목록을 반환합니다. 반환되는 최대 라이브러리 요소 수를 제어하려면 `perPage` 쿼리 매개변수를 사용하세요. 기본 제한은 100입니다. `page` 쿼리 매개변수를 사용하여 첫 페이지가 아닌 다른 페이지의 라이브러리 요소를 가져올 수도 있습니다.

쿼리 매개변수는 다음과 같습니다.

- `searchString`: 검색할 이름 또는 설명의 일부입니다.
- `kind`: 검색할 요소의 종류입니다. 라이브러리 패널에는 `1`을 사용합니다.
- `sortDirection`: 요소의 정렬 순서입니다. 오름차순에는 `alpha-asc`, 내림차순에는 `alpha-desc`를 사용합니다.
- `typeFilter`: 요소를 필터링할 유형의 쉼표로 구분된 목록입니다.
- `excludeUid`: 검색 결과에서 제외할 요소 UID입니다.
- `folderFilter`: **사용 중단됨.** 요소를 필터링할 폴더 ID의 쉼표로 구분된 목록입니다. 대신 `folderFilterUIDs`를 사용하세요.
- `folderFilterUIDs`: 요소를 필터링할 폴더 UID의 쉼표로 구분된 목록입니다.
- `perPage`: 페이지당 결과 수입니다. 기본값은 100입니다.
- `page`: 한 번에 `perPage`개의 레코드만 반환될 때 레코드 집합의 페이지입니다. 번호는 `1`부터 시작합니다.

**요청 예제**:

```http
GET /api/library-elements?perPage=10 HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

{
  "result": {
     "totalCount": 15,
     "page": 1,
     "perPage": 10
     "elements": [
        {
            "id": 25,
            "orgId": 1,
            "folderId": 0,
            "uid": "V--OrYHnz",
            "name": "API docs Example",
            "kind": 1,
            "type": "text",
            "description": "",
            "model": {...},
            "version": 1,
            "meta": {
                "folderName": "General",
                "folderUid": "",
                "connectedDashboards": 1,
                "created": "2021-09-27T09:56:17+02:00",
                "updated": "2021-09-27T09:56:17+02:00",
                "createdBy": {
                    "id": 1,
                    "name": "admin",
                    "avatarUrl": "/avatar/46d229b033af06a191ff2267bca9ae56"
                },
                "updatedBy": {
                    "id": 1,
                    "name": "admin",
                    "avatarUrl": "/avatar/46d229b033af06a191ff2267bca9ae56"
                }
            }
        },
        {...}
        {...}
     ],
  }
}
```

상태 코드는 다음과 같습니다.

- `200`: 찾음
- `401`: 인증되지 않음

## uid로 라이브러리 요소 조회하기

`GET /api/library-elements/:uid`

주어진 UID를 가진 라이브러리 요소를 반환합니다.

**요청 예제**:

```http
GET /api/library-elements/V--OrYHnz HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

{
    "result": {
      "id": 25,
      "orgId": 1,
      "folderId": 0,
      "uid": "V--OrYHnz",
      "name": "API docs Example",
      "kind": 1,
      "type": "text",
      "description": "",
      "model": {...},
      "version": 1,
      "meta": {
          "folderName": "General",
          "folderUid": "",
          "connectedDashboards": 1,
          "created": "2021-09-27T09:56:17+02:00",
          "updated": "2021-09-27T09:56:17+02:00",
          "createdBy": {
              "id": 1,
              "name": "admin",
              "avatarUrl": "/avatar/46d229b033af06a191ff2267bca9ae56"
          },
          "updatedBy": {
              "id": 1,
              "name": "admin",
              "avatarUrl": "/avatar/46d229b033af06a191ff2267bca9ae56"
          }
      }
   }
}
```

상태 코드는 다음과 같습니다.

- `200`: 찾음
- `401`: 인증되지 않음
- `404`: 라이브러리 요소를 찾을 수 없음

## 이름으로 라이브러리 요소 조회하기

`GET /api/library-elements/name/:name`

주어진 이름을 가진 라이브러리 요소를 반환합니다.

**요청 예제**:

```http
GET /api/library-elements/name/API docs Example HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

{
    "result": [
        {
            "id": 25,
            "orgId": 1,
            "folderId": 0,
            "uid": "V--OrYHnz",
            "name": "API docs Example",
            "kind": 1,
            "type": "text",
            "description": "",
            "model": {...},
            "version": 1,
            "meta": {
                "folderName": "General",
                "folderUid": "",
                "connectedDashboards": 1,
                "created": "2021-09-27T09:56:17+02:00",
                "updated": "2021-09-27T09:56:17+02:00",
                "createdBy": {
                    "id": 1,
                    "name": "admin",
                    "avatarUrl": "/avatar/46d229b033af06a191ff2267bca9ae56"
                },
                "updatedBy": {
                    "id": 1,
                    "name": "admin",
                    "avatarUrl": "/avatar/46d229b033af06a191ff2267bca9ae56"
                }
            }
        }
    ]
}
```

상태 코드는 다음과 같습니다.

- `200`: 찾음
- `401`: 인증되지 않음
- `404`: 라이브러리 요소를 찾을 수 없음

## 라이브러리 요소 연결 조회하기

`GET /api/library-elements/:uid/connections`

지정한 UID를 기준으로 라이브러리 요소의 연결 목록을 반환합니다.

**요청 예제**:

```http
GET /api/library-elements/V--OrYHnz/connections HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

{
    "result": [
        {
            "id": 148, // Deprecated: will be removed in the future.
            "kind": 1,
            "elementId": 25,
            "connectionId": 527,
            "connectionUid": "dHEquNzGz",
            "created": "2021-09-27T10:00:07+02:00",
            "createdBy": {
                "id": 1,
                "name": "admin",
                "avatarUrl": "/avatar/46d229b033af06a191ff2267bca9ae56"
            }
        }
    ]
}
```

상태 코드는 다음과 같습니다.

- `200`: 찾음
- `401`: 인증되지 않음
- `404`: 라이브러리 요소를 찾을 수 없음

## 라이브러리 요소 생성하기

`POST /api/library-elements`

새 라이브러리 요소를 생성합니다.

JSON 본문 스키마는 다음과 같습니다.

- `folderId`: 라이브러리 요소가 저장되는 폴더의 ID입니다. Grafana v9부터 사용 중단되었습니다.
- `folderUid`: 선택. 라이브러리 요소가 저장되는 폴더의 UID이며, 루트 수준에 있으면 빈 문자열입니다.
- `name`: 선택. 라이브러리 요소의 이름입니다.
- `model`: 라이브러리 요소의 JSON 모델입니다.
- `kind`: 생성할 요소의 종류입니다. 라이브러리 패널에는 `1`을 사용합니다.
- `uid`: 선택. [고유 식별자](#identifier-id-vs-unique-identifier-uid)입니다.

**요청 예제**:

```http
POST /api/library-elements HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "uid": "nErXDvCkzz",
  "folderUid": "",
  "name": "Example library panel",
  "model": {...},
  "kind": 1
}
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

{
    "result": {
        "id": 28,
        "orgId": 1,
        "folderId": 0,
        "folderUid": "",
        "uid": "nErXDvCkzz",
        "name": "Example library panel",
        "kind": 1,
        "type": "",
        "description": "",
        "model": {...},
        "version": 1,
        "meta": {
            "folderName": "General",
            "folderUid": "",
            "connectedDashboards": 0,
            "created": "2021-09-30T09:14:22.378307+02:00",
            "updated": "2021-09-30T09:14:22.378307+02:00",
            "createdBy": {
                "id": 1,
                "name": "admin",
                "avatarUrl": "/avatar/46d229b033af06a191ff2267bca9ae56"
            },
            "updatedBy": {
                "id": 1,
                "name": "admin",
                "avatarUrl": "/avatar/46d229b033af06a191ff2267bca9ae56"
            }
        }
    }
}
```

상태 코드는 다음과 같습니다.

- `200`: 생성됨
- `400`: 오류(예: 이름 또는 UID가 이미 존재함, 유효하지 않은 JSON, 누락되었거나 유효하지 않은 필드 등).
- `401`: 인증되지 않음
- `403`: 접근 거부됨

## 라이브러리 요소 업데이트하기

`PATCH /api/library-elements/:uid`

uid로 식별되는 기존 라이브러리 요소를 업데이트합니다.

JSON 본문 스키마는 다음과 같습니다.

- `folderId`: 라이브러리 요소가 저장되는 폴더의 ID입니다. Grafana v9부터 사용 중단되었습니다.
- `folderUid`: 라이브러리 요소가 저장되는 폴더의 UID이며, 루트 수준에 있으면 빈 문자열입니다.
- `name`: 라이브러리 요소의 이름입니다.
- `model`: 라이브러리 요소의 JSON 모델입니다.
- `kind`: 생성할 요소의 종류입니다. 라이브러리 패널에는 `1`을 사용합니다.
- `version`: 업데이트하려는 라이브러리 요소의 버전입니다.
- `uid`: 선택. [고유 식별자](#identifier-id-vs-unique-identifier-uid)입니다.

**요청 예제**:

```http
PATCH /api/library-elements/nErXDvCkzz HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "name": "Renamed library panel",
  "kind": 1,
  "version": 1
}
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

{
    "result": {
        "id": 28,
        "orgId": 1,
        "folderId": 0,
        "folderUid": "",
        "uid": "nErXDvCkzz",
        "name": "Renamed library panel",
        "kind": 1,
        "type": "",
        "description": "",
        "model": {
            "description": "",
            "type": ""
        },
        "version": 2,
        "meta": {
            "folderName": "General",
            "folderUid": "",
            "connectedDashboards": 0,
            "created": "2021-09-30T09:14:22+02:00",
            "updated": "2021-09-30T09:25:57.697214+02:00",
            "createdBy": {
                "id": 1,
                "name": "admin",
                "avatarUrl": "/avatar/46d229b033af06a191ff2267bca9ae56"
            },
            "updatedBy": {
                "id": 1,
                "name": "admin",
                "avatarUrl": "/avatar/46d229b033af06a191ff2267bca9ae56"
            }
        }
    }
}
```

상태 코드는 다음과 같습니다.

- `200`: 업데이트됨
- `400`: 오류(예: 이름 또는 UID가 이미 존재함, 유효하지 않은 JSON, 누락되었거나 유효하지 않은 필드 등).
- `401`: 인증되지 않음
- `403`: 접근 거부됨
- `404`: 라이브러리 요소를 찾을 수 없음
- `412`: 버전 불일치

## 라이브러리 요소 삭제하기

`DELETE /api/library-elements/:uid`

UID로 지정한 기존 라이브러리 요소를 삭제합니다. 이 작업은 되돌릴 수 없습니다.

!!! note

    연결된 라이브러리 요소는 삭제할 수 없습니다. 이 작업은 되돌릴 수 없습니다.

**요청 예제**:

```http
DELETE /api/library-elements/nErXDvCkzz HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

{
    "message": "Library element deleted",
    "id": 28
}
```

상태 코드는 다음과 같습니다.

- `200`: 삭제됨
- `401`: 인증되지 않음
- `400`: 잘못된 요청
- `403`: 접근 거부됨
- `404`: 라이브러리 요소를 찾을 수 없음
