<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/advisor/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Advisor HTTP API

!!! note

    Grafana 12.0 이상에서 사용할 수 있습니다.

    이 API는 새 Grafana API 구조를 따릅니다. 더 알아보려면 [Grafana의 API 구조](apis.md) 문서를 참고하세요.

    **이 문서에는 API의 최신 버전이 포함되어 있지 않을 수 있습니다. 사용 가능한 엔드포인트의 최신 목록은 Swagger의 [advisor.grafana.app/v0alpha1](https://play.grafana.org/swagger?api=advisor.grafana.app-v0alpha1)을 참고하세요.**

    이 API는 `alpha` 단계이므로 향후 릴리스에서 변경될 수 있습니다.

`/apis/advisor.grafana.app/*` API는 데이터 소스, 플러그인, Grafana 인스턴스의 상태를 정기적으로 확인하는 앱인 [Grafana Advisor](https://grafana.com/grafana/plugins/grafana-advisor-app/docs/)의 결과를 노출합니다.

Advisor는 각 실행을 `Check` 리소스로 저장합니다. 검사의 `status.report` 필드에는 분석한 항목 수와 실패 목록이 들어 있습니다. [이 검사를 읽어](#list-checks) [Grafana Advisor 결과를 기반으로 경보를 생성](https://grafana.com/grafana/plugins/grafana-advisor-app/docs/advisor-create-alert/)할 수 있습니다. 나머지 엔드포인트는 내부용입니다.

## 요구 사항

이 API를 사용하려면 요청을 인증할 **서비스 계정 토큰**이 필요합니다. [HTTP API 인증](authentication.md)을 참고하세요.

기본적으로 Admin 역할을 가진 사용자만 Advisor API를 사용할 수 있습니다. 자세한 내용은 [조직 역할](../../../administration/roles-and-permissions/index.md#organization-roles)을 참고하세요.

## 엔드포인트

!!! note

    경보를 만들기 위해 검사를 읽는 것이 지원되는 유일한 공개 사용 사례입니다. 다른 엔드포인트는 Grafana Advisor가 내부적으로 사용합니다.

Advisor API가 제공하는 리소스에 대한 설명을 보려면 `/apis/advisor.grafana.app/v0alpha1/`에 `GET` 요청을 보냅니다.

사용 가능한 엔드포인트는 다음과 같습니다.

**기본 경로:** `/apis/advisor.grafana.app/v0alpha1/namespaces/{namespace}/`

`{namespace}`를 자신의 네임스페이스로 바꿉니다. 어떤 네임스페이스를 사용할지 알아보려면 [API 개요](apis.md)를 참고하세요.

| 메서드 | 요약 | 경로 |
| ------ | ---------------------------------- | -------------------------- |
| GET | [검사 목록 조회하기](#list-checks) | `checks` |
| POST | 검사 생성하기 | `checks` |
| DELETE | 검사 컬렉션 삭제하기 | `checks` |
| GET | 검사 조회하기 | `checks/{name}` |
| PUT | 검사 교체하기 | `checks/{name}` |
| PATCH | 검사 업데이트하기 | `checks/{name}` |
| DELETE | 검사 삭제하기 | `checks/{name}` |
| GET | 검사의 상태 조회하기 | `checks/{name}/status` |
| PUT | 검사의 상태 교체하기 | `checks/{name}/status` |
| PATCH | 검사의 상태 업데이트하기 | `checks/{name}/status` |
| GET | 검사 유형 목록 조회하기 | `checktypes` |
| POST | 검사 유형 생성하기 | `checktypes` |
| DELETE | 검사 유형 컬렉션 삭제하기 | `checktypes` |
| GET | 검사 유형 조회하기 | `checktypes/{name}` |
| PUT | 검사 유형 교체하기 | `checktypes/{name}` |
| PATCH | 검사 유형 업데이트하기 | `checktypes/{name}` |
| DELETE | 검사 유형 삭제하기 | `checktypes/{name}` |
| GET | 검사 유형의 상태 조회하기 | `checktypes/{name}/status` |
| PUT | 검사 유형의 상태 교체하기 | `checktypes/{name}/status` |
| PATCH | 검사 유형의 상태 업데이트하기 | `checktypes/{name}/status` |
| POST | 검사 유형 등록하기 | `register` |
| GET | 번역 조회하기 | `translations` |

## 검사 목록 조회하기

`GET /apis/advisor.grafana.app/v0alpha1/namespaces/{namespace}/checks`

지정한 네임스페이스에서 Advisor가 실행한 검사를 결과와 함께 나열합니다. Advisor는 실행될 때마다 새 검사를 생성하므로 응답에는 검사 유형마다 여러 검사가 포함됩니다. 현재 상태를 확인하려면 각 유형의 가장 최근 검사를 사용하세요.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용할지 더 알아보려면 [API 개요](apis.md)를 참고하세요.

**쿼리 매개변수**:

- **`labelSelector`**(선택): 레이블로 검사를 필터링합니다. 예를 들어 `advisor.grafana.app/type=datasource`는 데이터 소스 검사만 반환합니다.
- **`limit`**(선택): 페이지당 반환할 최대 검사 수를 설정합니다.
- **`continue`**(선택): 다음 페이지를 가져오기 위해 이전 응답의 `metadata.continue` 필드에 있는 토큰을 설정합니다.

### 요청 예제

다음 예제는 검사 목록을 조회하는 요청을 보여 줍니다.

```http
GET /apis/advisor.grafana.app/v0alpha1/namespaces/default/checks HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

*`<SERVICE_ACCOUNT_TOKEN>`* 을 자신의 서비스 계정 토큰으로 바꿉니다.

### 응답 예제

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "kind": "CheckList",
  "apiVersion": "advisor.grafana.app/v0alpha1",
  "metadata": {
    "resourceVersion": "1762675200000000"
  },
  "items": [
    {
      "kind": "Check",
      "apiVersion": "advisor.grafana.app/v0alpha1",
      "metadata": {
        "name": "check-7xk2p",
        "namespace": "default",
        "creationTimestamp": "2026-11-09T06:00:00Z",
        "labels": {
          "advisor.grafana.app/type": "datasource"
        },
        "annotations": {
          "advisor.grafana.app/status": "processed"
        }
      },
      "spec": {},
      "status": {
        "report": {
          "count": 4,
          "failures": [
            {
              "severity": "high",
              "stepID": "health-check",
              "item": "Production Prometheus",
              "itemID": "prometheus-prod",
              "links": [
                {
                  "url": "/connections/datasources/edit/prometheus-prod",
                  "message": "Fix me",
                  "messageKey": "advisor.link.fix-me"
                }
              ]
            }
          ]
        }
      }
    },
    {
      "kind": "Check",
      "apiVersion": "advisor.grafana.app/v0alpha1",
      "metadata": {
        "name": "check-m4q9z",
        "namespace": "default",
        "creationTimestamp": "2026-11-09T06:00:05Z",
        "labels": {
          "advisor.grafana.app/type": "plugin"
        },
        "annotations": {
          "advisor.grafana.app/status": "processed"
        }
      },
      "spec": {},
      "status": {
        "report": {
          "count": 12,
          "failures": []
        }
      }
    }
  ]
}
```

`items` 배열의 각 항목은 하나의 검사입니다. 검사 결과를 평가하는 데 가장 관련이 깊은 필드는 다음과 같습니다.

- **`metadata.labels["advisor.grafana.app/type"]`:** 검사 유형입니다. 예를 들면 `datasource`, `plugin`, `config`, `instance`, `ssosetting`입니다.
- **`metadata.annotations["advisor.grafana.app/status"]`:** 검사의 처리 상태입니다. 검사가 성공적으로 끝나면 값이 `processed`이고, 검사 실행에 실패하면 `error`입니다. 검사가 아직 실행 중이면 이 어노테이션이 없습니다.
- **`metadata.creationTimestamp`:** 검사가 실행된 시점입니다. 각 유형의 가장 최근 검사를 찾는 데 사용합니다.
- **`status.report.count`:** 검사가 분석한 항목 수입니다.
- **`status.report.failures`:** 검사가 발견한 문제 목록입니다. 빈 목록은 검사에서 문제가 발견되지 않았다는 뜻입니다.

`status.report.failures`의 각 항목에는 다음 필드가 있습니다.

- **`severity`:** 문제의 심각도입니다. 조치가 필요한 문제는 `high`, 조사가 필요한 문제는 `low`입니다.
- **`stepID`:** 문제를 발견한 검사 단계의 ID입니다. 예를 들면 `health-check`입니다.
- **`item`:** 영향을 받은 항목의 사람이 읽을 수 있는 이름입니다. 예를 들면 데이터 소스 이름입니다.
- **`itemID`:** 영향을 받은 항목의 ID입니다. 예를 들면 데이터 소스 UID입니다.
- **`links`:** 문제를 해결할 수 있는 페이지의 링크입니다. 각 링크에는 `url`, `message`, 그리고 메시지의 번역 키를 담은 선택적 `messageKey`가 있습니다.

## 상태 코드

이 페이지의 엔드포인트는 다음 상태 코드를 반환합니다.

| 코드 | 의미 | 반환하는 엔드포인트 |
| ----- | ----------------------------------------------------------------------------------------------------------------- | -------------------- |
| `200` | 성공. | [목록 조회](#list-checks) |
| `400` | 잘못된 요청(유효하지 않은 `labelSelector`). | [목록 조회](#list-checks) |
| `401` | 인증되지 않음. | [목록 조회](#list-checks) |
| `403` | 접근 거부됨. 예를 들어 Admin 역할이 없거나 네임스페이스가 자신의 조직에 속하지 않는 경우입니다. | [목록 조회](#list-checks) |

## 관련 자료

Grafana Advisor와 Grafana API로 계속 작업하려면 다음 자료를 활용하세요.

- **Advisor 결과에 대한 경보:** [Grafana Advisor 결과를 기반으로 경보 생성하기](https://grafana.com/grafana/plugins/grafana-advisor-app/docs/advisor-create-alert/)를 참고하세요.
- **Grafana Advisor:** [Grafana Advisor](https://grafana.com/grafana/plugins/grafana-advisor-app/docs/)를 참고하세요.
- **API 구조:** [Grafana의 API 구조](apis.md)를 참고하세요.
