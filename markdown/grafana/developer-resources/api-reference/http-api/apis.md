<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/apis/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana의 새 HTTP API 구조

!!! note

    Grafana 12 이상에서 사용할 수 있습니다.

이 문서에서는 Grafana가 `/apis` HTTP API를 어떻게 구성하는지 설명합니다. 이 API는 표준화된 구조와 일관된 버전 관리를 갖춘 Kubernetes 방식의 API 계층을 사용합니다. 레거시 `/api` 엔드포인트에서 마이그레이션하거나 새 API로 작업할 때 필요한 요청 경로, 버전, 네임스페이스, 공통 응답 필드를 이해하려면 계속 읽어 보세요.

특정 API에 대한 정보는 해당 문서를 참고하세요. 문서는 [사용 가능한 HTTP API 목록](index.md#list-of-available-http-apis)에서 찾을 수 있습니다.

## 시작하기 전에

시작하기 전에 다음을 갖추었는지 확인하세요.

- **Grafana 버전:** Grafana 12 이상을 사용합니다.
- **API 접근:** Grafana 인스턴스에 HTTP 요청을 보낼 수 있는지 확인합니다.
- **레거시 API 맥락:** 마이그레이션을 계획하고 있다면 어떤 레거시 `/api` 엔드포인트를 대체하려는지 파악합니다.

## 레거시 `api` 엔드포인트에서 마이그레이션하기

Grafana 13은 레거시 API 엔드포인트(`/api`)를 사용 중단하고 개선된 새 세대의 API(`/apis`)로 대체합니다. **레거시 API는 당분간 비활성화되지 않습니다**. 레거시 API 제거는 향후 주 릴리스에서 계획되어 있으며, 중단을 피할 수 있도록 호환성을 깨는 모든 변경은 충분히 앞서 공지됩니다.

자세한 내용은 [새 API로 마이그레이션하기](apis-migration.md)를 참고하세요.

## API 구조

Grafana API는 공통된 경로 형식과 공통된 응답 형태를 사용합니다.

### API 경로

모든 Grafana API는 다음과 같은 표준화된 형식을 따릅니다.

```text
/apis/<GROUP>/<VERSION>/namespaces/<NAMESPACE>/<RESOURCE>[/<NAME>]
```

자리표시자를 API 그룹, 버전, 네임스페이스, 리소스, 선택적 리소스 이름의 값으로 바꿉니다. 마지막 `/<NAME>` 세그먼트는 가져오기, 업데이트, 삭제처럼 개별 리소스에 대한 작업에 사용합니다. 나열이나 만들기 같은 컬렉션 작업에서는 생략합니다.

### API 응답 형식

모든 Grafana API 응답은 다음 구조를 따릅니다.

```json
{
  "kind": "<KIND>",
  "apiVersion": "<GROUP>/<VERSION>",
  "metadata": {
    "name": "<NAME>",
    "namespace": "<NAMESPACE>",
    "uid": "db323171-c78a-42fa-be98-16a3d799a779",
    "resourceVersion": "1758777451428472",
    "generation": 10,
    "creationTimestamp": "2026-01-23T22:06:40Z",
    "annotations": {}
  },
  "spec": {
    // resource-specific fields
  }
}
```

자리표시자를 요청한 리소스가 반환하는 값으로 바꿉니다.

## 구성 요소 이해하기

경로와 응답의 각 부분에는 고유한 목적이 있습니다.

### 그룹(`<group>`)

그룹은 관련 기능을 논리적인 모음으로 구성합니다. 예를 들어 `dashboard.grafana.app`은 대시보드 관련 작업에 사용됩니다.

### 버전(`<version>`)

Grafana API는 세 가지 안정성 수준의 유의적 버전 관리를 사용합니다.

| 수준 | 형식 | 설명 | 사용 사례 | 기본적으로 활성화됨? |
| ----- | ---------- | --------------------------------------------------------------------------- | ------------------------ | ------------------- |
| Alpha | `v1alpha1` | 개발 초기 단계. 불안정하고 버그가 있을 수 있으며 제거될 수 있음 | 새 기능 테스트용 | 아니요 |
| Beta | `v1beta1` | 알파보다 안정적이지만 여전히 일부 변경이 있을 수 있음 | 중요하지 않은 용도 | 아니요 |
| GA | `v1` | 정식 출시(Generally Available). 하위 호환성을 보장하는 안정 버전 | 프로덕션용 | 예 |

#### 알파

알파 버전은 기능 플래그로 명시적으로 활성화하지 않는 한 제공되지 않아야 하며, 완전히 실험적이고 크게 변경될 수 있는 것으로 간주해야 합니다.
알파 버전은 버전을 추가하지 않고도 호환성을 깨는 변경이 이루어질 수 있으므로 프로덕션 워크플로에서 의존해서는 안 됩니다. 알파 버전은 더 안정적인 수준으로 승격되지 않은 채 완전히 제거될 수도 있습니다(예: 새 기능을 위해 실험적 API가 알파로 도입되었다가 그 기능이 취소되면 완전히 제거될 수 있습니다).

#### 베타

베타 버전에는 스키마의 호환성을 깨는 변경이 없어야 하지만, 처리 로직이나 의미는 변경될 수 있습니다.
스키마의 호환성을 깨는 변경에는 새 베타 버전 게시가 필요합니다(예: `v1beta1` 스키마의 호환성을 깨는 변경을 위해 `v1beta2`를 게시).
베타 버전은 알파 버전처럼 실험적인 것으로 간주되지는 않지만 여전히 기본적으로 비활성화되어야 합니다.

#### GA

GA 버전은 기본적으로 활성화되며 완전히 안정적인 것으로 취급할 수 있습니다. 이 API에 가할 수 있는 변경은 버그 수정뿐이며, 그 밖의 변경은 API의 새 버전을 게시하는 방식으로 이루어져야 합니다.

### 네임스페이스(`<namespace>`)

네임스페이스는 Grafana 인스턴스 안에서 리소스를 격리합니다. 형식은 배포 유형에 따라 다릅니다.

#### OSS 및 온프레미스 Grafana

- **기본 조직:** 조직 1에는 `default`를 사용합니다.
- **추가 조직:** `org-<ORG_ID>`를 사용합니다.

#### Grafana Cloud

- **형식:** `stacks-<STACK_ID>`를 사용합니다.
- **인스턴스 ID:** 인스턴스 ID가 `STACK_ID`입니다.

인스턴스 ID는 다음 위치에서 찾을 수 있습니다.

- **Grafana Cloud 포털:** `grafana.com`으로 이동하여 스택을 열고 Grafana 인스턴스의 **Details**를 선택합니다.
- **Swagger UI:** Grafana Cloud 인스턴스에서 `/swagger` 페이지를 엽니다. 관련 엔드포인트에 네임스페이스가 자동으로 채워져 있습니다.

### 리소스(`<resource>`)

리소스는 상호 작용하려는 객체의 유형입니다. 일반적인 예는 다음과 같습니다.

- **대시보드:** `dashboards`를 사용합니다.
- **재생 목록:** `playlists`를 사용합니다.
- **폴더:** `folders`를 사용합니다.

자세한 내용은 [Grafana의 리소스](../../../as-code/resources/index.md)를 참고하세요.

### 종류(`<kind>`)

종류(kind)는 API 응답에서 리소스 유형을 식별하며 리소스의 단수형에 해당합니다.
예를 들어 `dashboards` 리소스의 종류는 `Dashboard`입니다.

### 이름(`<name>`)

`<name>`은 네임스페이스와 리소스 유형 안에서 리소스의 특정 인스턴스를 가리키는 고유 식별자입니다. `<name>`은 `metadata.uid` 필드와 다릅니다. URL 경로는 항상 `metadata.name`을 사용합니다.

예를 들어 다음과 같이 정의된 대시보드를 가져온다고 합시다.

```json
{
  "kind": "Dashboard",
  "apiVersion": "dashboard.grafana.app/v1",
  "metadata": {
    "name": "production-overview", // This value IS used in the URL path
    "namespace": "default",
    "uid": "a1b2c3d4-e5f6-7890-g1h2-i3j4k5l6m7n8" // This value is NOT used in the URL path
    // ... other metadata
  },
  "spec": {
    // ... dashboard spec
  }
}
```

그러면 다음 API 호출을 사용합니다.

`GET /apis/dashboard.grafana.app/v1/namespaces/default/dashboards/production-overview`

### 스펙

spec 필드는 리소스의 원하는 상태를 설명합니다. 구조는 리소스 유형과 API 버전에 따라 다릅니다. 리소스 spec의 정확한 스키마는 Swagger 또는 OpenAPI 문서를 참고하세요.

### 메타데이터

metadata 절에는 리소스 인스턴스에 대한 정보가 있습니다.
이 절에는 이 문서의 앞부분에서 설명한 [name](#name-name)과 [namespace](#namespace-namespace)가 다음 필드와 함께 포함됩니다.

#### UID

대부분의 사용 사례에서 무시해도 되는 내부 식별자입니다. 대신 `name` 필드를 고유 식별자로 사용하세요. 이 값은 Grafana UID와 *같지 않습니다*.

#### ResourceVersion

메타데이터나 상태를 포함하여 리소스의 어느 부분이든 변경될 때마다 바뀌는 값입니다.

이 필드는 다음 용도로 사용합니다.

- **변경 감지:** 리소스가 변경되었는지 추적합니다.
- **낙관적 동시성 제어:** 리소스의 더 새로운 버전을 덮어쓰지 않도록 합니다.

#### Generation

spec이 변경될 때만 증가하는 단조 증가 숫자입니다.
메타데이터나 상태의 업데이트는 이 값에 영향을 주지 않습니다.

#### CreationTimestamp

객체가 생성된 시각이며 RFC 3339 UTC 타임스탬프 형식입니다(예: `2026-01-23T22:06:40Z`).

#### Labels

리소스를 구성하고 선택하기 위한 선택적 키-값 쌍 맵입니다.

#### 어노테이션

추가 정보를 담은 키-값 쌍 맵입니다.

일반적인 어노테이션은 다음과 같습니다.

- **`grafana.app/createdBy` 및 `grafana.app/updatedBy`:** 리소스를 만들었거나 마지막으로 업데이트한 주체를 식별합니다. `<USER_TYPE>:<UID>` 형식을 사용합니다. 예: `user:u000000839`.
- **`grafana.app/folder`:** 리소스가 폴더를 지원하는 경우 객체가 속한 폴더의 UID가 들어 있습니다.
- **`grafana.app/updatedTimestamp`:** 마지막 업데이트 시각을 RFC 3339 UTC 타임스탬프로 저장합니다. 예: `2026-01-23T05:17:31Z`.
- **`grafana.app/managedBy` 및 `grafana.app/managerId`:** Git Sync나 Terraform처럼 리소스를 관리하는 도구를 식별합니다. [관리형 리소스의 어노테이션](#annotations-for-managed-resources)을 참고하세요.

#### 관리형 리소스의 어노테이션

*관리형 리소스*는 Git Sync, Terraform, `kubectl` 같은 코드형(as code) 도구로 만든 리소스입니다. Grafana는 이를 관리하는 도구와 정의의 출처를 다음 어노테이션으로 기록합니다.

- **`grafana.app/managedBy` 및 `grafana.app/managerId`:** 리소스를 관리하는 도구의 종류와 그 도구의 인스턴스를 식별합니다.
- **`grafana.app/managerAllowsEdits`:** 관리자 도구가 아닌 요청자도 리소스를 편집할 수 있게 합니다.
- **`grafana.app/managerSuspended`:** 관리자 도구를 제거하지 않고 관리자 도구의 조정(reconciliation)을 일시 중지합니다.
- **`grafana.app/sourcePath`, `grafana.app/sourceChecksum`, `grafana.app/sourceTimestamp`:** 리소스 정의가 유래한 파일과 그 파일이 마지막으로 변경된 시각을 기록합니다.

이 어노테이션의 대부분은 Grafana가 도출합니다. 허용되는 값, 설정 및 변경 규칙, 사용 중단된 `grafana.app/repo*` 어노테이션은 [관리형 리소스로 작업하기](../../../as-code/resources/manage-resources.md#annotations-reference)를 참고하세요.

## 관련 자료

다음 리소스를 활용하여 Grafana API 작업을 이어 가세요.

- **마이그레이션 안내서:** [새 API로 마이그레이션하기](apis-migration.md)를 참고하세요.
- **HTTP API 참조:** [HTTP API 참조](../index.md)를 참고하세요.
- **Swagger UI:** Grafana 인스턴스에서 `/swagger` 페이지를 열어 엔드포인트 스키마를 살펴보고 요청을 시험해 봅니다.
