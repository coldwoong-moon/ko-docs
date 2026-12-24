<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/google-cloud-monitoring/troubleshooting/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Google Cloud Monitoring 데이터 소스 문제 해결

이 문서에서는 Google Cloud Monitoring 데이터 소스를 설정하거나 사용할 때 발생할 수 있는 일반적인 문제의 해결 방법을 제공합니다. 설정 방법은 [Google Cloud Monitoring 설정하기](../configure/index.md)를 참고하세요.

## 인증 오류

이러한 오류는 GCP 자격 증명이 유효하지 않거나, 누락되었거나, 필요한 권한이 없을 때 발생합니다.

### "Permission denied" 또는 "Access denied"

**증상:**

- 권한 오류로 Save & test가 실패함
- 쿼리가 권한 부여 오류를 반환합니다
- 프로젝트, 메트릭, 레이블이 로드되지 않음

**가능한 원인과 해결 방법:**

| 원인 | 해결 방법 |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 서비스 계정에 필요한 권한이 없음 | GCP Console의 **IAM & Admin** > **IAM**에서 서비스 계정에 **Monitoring Viewer** 역할을 할당합니다. 자세한 내용은 [Google Cloud Monitoring 설정하기](../configure/index.md)를 참고하세요. |
| 잘못된 서비스 계정 키 파일 | JSON 키 파일이 올바르게 다운로드되었고 유효한 자격 증명을 포함하는지 확인합니다. 필요하면 새 키를 생성합니다. |
| 서비스 계정 키가 삭제됨 | GCP Console의 **IAM & Admin** > **Service Accounts**에서 서비스 계정을 확인합니다. 키가 삭제되었으면 새로 만듭니다. |
| 잘못된 프로젝트가 선택됨 | 데이터 소스 설정의 기본 프로젝트가 서비스 계정이 접근할 수 있는 프로젝트와 일치하는지 확인합니다. |
| API가 활성화되지 않음 | GCP Console에서 Monitoring API와 Cloud Resource Manager API를 활성화합니다. 링크는 [Google Cloud Monitoring 설정하기](../configure/index.md)를 참고하세요. |

### "Invalid JWT" 또는 "JWT token error"

**증상:**

- Google JWT File을 사용할 때 인증이 실패함
- 오류 메시지가 유효하지 않거나 형식이 잘못된 JWT를 언급함

**해결 방법:**

1. 비공개 키 부분만이 아니라 전체 JSON 키 파일을 업로드했는지 확인합니다.
1. JSON 파일의 형식이 올바르고 손상되지 않았는지 확인합니다.
1. 키 파일에 필수 필드 `type`, `project_id`, `private_key_id`, `private_key`, `client_email`, `client_id`, `auth_uri`, `token_uri`가 모두 포함되어 있는지 확인합니다.
1. 새 서비스 계정 키를 생성하여 다시 업로드합니다.

### GCE 기본 서비스 계정이 작동하지 않음

**증상:**

- GCE Default Service Account를 사용할 때 데이터 소스 테스트가 실패함
- JWT로는 작동하지만 GCE 인증으로는 실패함

**해결 방법:**

1. Grafana가 Google Compute Engine(GCE) 가상 머신에서 실행되고 있는지 확인합니다.
1. GCE 인스턴스에 **Cloud Monitoring API** 범위가 활성화되어 있는지 확인합니다.
1. GCE 기본 서비스 계정에 **Monitoring Viewer** 역할이 있는지 확인합니다.
1. VM이 필요한 범위 없이 만들어졌다면 인스턴스를 중지하고, 편집하여 범위를 추가한 다음, 재시작해야 할 수 있습니다.

### 서비스 계정 가장 오류

**증상:**

- 서비스 계정 가장이 활성화되어 있을 때 인증이 실패함
- 오류: "Unable to impersonate service account"

**해결 방법:**

1. 기본 서비스 계정에 대상 서비스 계정에 대한 `roles/iam.serviceAccountTokenCreator` 역할이 있는지 확인합니다.
1. 대상 서비스 계정 이메일이 올바르게 입력되었는지 확인합니다.
1. 대상 서비스 계정에 **Monitoring Viewer** 역할이 있는지 확인합니다.
1. 두 서비스 계정이 모두 필요한 API가 활성화된 프로젝트에 있는지 확인합니다.

### Forward OAuth Identity가 403을 반환함

**증상:**

- Forward OAuth Identity를 사용할 때 `403 Forbidden`으로 Save & Test가 실패합니다.
- 일부 사용자의 쿼리는 성공하지만 다른 사용자의 쿼리는 실패합니다.

**해결 방법:**

1. 로컬 `admin` 사용자가 아니라 Google로 Grafana에 로그인했는지 확인합니다. Forward OAuth Identity 방법은 현재 세션에 토큰이 있는 경우에만 토큰을 전달합니다.
1. Grafana Google 인증에 `https://www.googleapis.com/auth/monitoring.read` 범위가 포함되어 있는지 확인합니다. [Google OAuth 범위 설정하기](../google-authentication/index.md#configure-the-google-oauth-scope)를 참고하세요.
1. 범위를 추가한 후 Grafana에서 로그아웃하고, [https://myaccount.google.com/permissions](https://myaccount.google.com/permissions)에서 기존 권한 부여를 취소한 다음, 다시 로그인합니다. Google은 이전 동의를 재사용하며 권한 부여가 취소될 때까지 새 범위로 토큰을 다시 발급하지 않습니다.
1. 로그인한 사용자에게 **Default project**에 설정된 프로젝트에 대한 **Monitoring Viewer** 역할(`roles/monitoring.viewer`)이 있는지 확인합니다.
1. **Default project** 필드가 채워져 있는지 확인합니다. 사용자의 OAuth 토큰에는 프로젝트 컨텍스트가 없으므로 데이터 소스가 자격 증명의 프로젝트로 대체할 수 없습니다.

## 연결 오류

이러한 오류는 Grafana가 Google Cloud Monitoring 엔드포인트에 연결할 수 없을 때 발생합니다.

### "Request timed out" 또는 연결 실패

**증상:**

- 데이터 소스 테스트가 타임아웃됨
- 타임아웃 오류로 쿼리가 실패함
- 간헐적인 연결 문제

**해결 방법:**

1. Grafana 서버에서 Google Cloud 엔드포인트(`monitoring.googleapis.com`)로의 네트워크 연결을 확인합니다.
1. 방화벽 규칙이 Google Cloud 서비스로의 아웃바운드 HTTPS(포트 443)를 허용하는지 확인합니다.
1. Grafana Cloud에서 비공개 리소스에 연결하는 경우 [Private data source connect](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/)를 설정합니다.
1. 회사 프록시가 Google Cloud 연결을 차단하고 있는지 확인합니다.

### "SSL certificate problem"

**증상:**

- SSL/TLS 핸드셰이크 오류
- 인증서 확인 실패

**해결 방법:**

1. Grafana 서버의 시스템 시간이 정확한지 확인합니다.
1. Grafana 서버에 최신 CA 인증서가 설치되어 있는지 확인합니다.
1. 회사 프록시가 HTTPS 트래픽을 가로채고 있는지 확인합니다.

## 메트릭 쿼리 오류

이러한 오류는 Google Cloud Monitoring 메트릭을 쿼리할 때 발생합니다.

### "No data" 또는 빈 결과

**증상:**

- 쿼리가 오류 없이 실행되지만 데이터를 반환하지 않습니다
- 차트에 "No data" 메시지가 표시됨

**가능한 원인과 해결 방법:**

| 원인 | 해결 방법 |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| 시간 범위에 데이터가 없음 | 대시보드 시간 범위를 넓힙니다. GCP 메트릭은 메트릭 유형에 따라 보존 기간이 다릅니다. |
| 잘못된 프로젝트가 선택됨 | 쿼리 편집기에서 올바른 프로젝트를 선택했는지 확인합니다. |
| 잘못된 메트릭 유형 | 서비스, 메트릭 유형, 메트릭이 올바른지 확인합니다. GCP Console Metrics Explorer에서 사용 가능한 메트릭을 확인합니다. |
| 레이블/필터 누락 | 일부 메트릭은 데이터를 반환하려면 특정 레이블 필터가 필요합니다. 필터를 제거하여 데이터가 나타나는지 확인해 보세요. |
| 리소스가 메트릭을 내보내지 않음 | 리소스가 존재하고 메트릭을 활발히 내보내고 있는지 확인합니다. 일부 메트릭은 특정 조건에서만 채워집니다. |

### 드롭다운에 메트릭이 나타나지 않음

**증상:**

- 예상한 메트릭이 쿼리 편집기에 나타나지 않음
- 서비스의 메트릭 드롭다운이 비어 있음

**해결 방법:**

1. 선택한 프로젝트와 리전에 메트릭이 존재하는지 확인합니다.
1. 서비스 계정에 **Monitoring Viewer** 역할이 있는지 확인합니다.
1. 일부 메트릭은 특정 리소스 유형에서만 사용할 수 있습니다. [Google Cloud 메트릭 목록](https://cloud.google.com/monitoring/api/metrics_gcp)을 확인합니다.
1. Query Inspector를 사용하여 API 요청과 응답을 확인합니다.

### 레이블 값이 로드되지 않음

**증상:**

- 레이블 값 드롭다운이 채워지지 않음
- 필터를 적용할 수 없음

**해결 방법:**

1. 서비스 계정에 **Monitoring Viewer** 역할이 있는지 확인합니다.
1. 레이블 값을 로드하려면 먼저 프로젝트, 서비스, 메트릭이 선택되어 있는지 확인합니다.
1. 레이블 값은 기존 메트릭 데이터에서 채워집니다. 현재 선택과 일치하는 메트릭이 없으면 값이 나타나지 않습니다.

### MQL 쿼리 오류

**증상:**

- 구문 오류로 Monitoring Query Language(MQL) 쿼리가 실패함
- MQL 쿼리가 예상치 못한 결과를 반환함

**해결 방법:**

1. [MQL 레퍼런스 문서](https://cloud.google.com/monitoring/mql/reference)를 사용하여 MQL 구문의 유효성을 검사합니다.
1. 메트릭 유형, 레이블 이름, 함수 이름에 오타가 있는지 확인합니다.
1. 쿼리의 시간 범위 구문이 유효한지 확인합니다.
1. Grafana에서 사용하기 전에 GCP Console Metrics Explorer에서 쿼리를 테스트합니다.

### "Too many data points" 또는 API 스로틀링

**증상:**

- 할당량 오류로 쿼리가 실패함
- 패널이 여러 개이면 성능이 저하됨

**해결 방법:**

1. 데이터 포인트 수를 줄이도록 정렬 기간을 늘립니다.
1. 쿼리의 시간 범위를 줄입니다.
1. 패널당 메트릭 쿼리 수를 줄입니다.
1. GCP Console의 **APIs & Services** > **Quotas**에서 할당량 증가를 요청합니다.
1. API 호출을 줄이도록 Grafana에서 쿼리 캐싱을 활성화합니다.

## SLO 쿼리 오류

이러한 오류는 서비스 수준 목표(SLO) 쿼리에만 해당합니다.

### SLO 서비스가 나타나지 않음

**증상:**

- SLO 서비스 선택기가 비어 있음
- 예상한 SLO 서비스를 찾을 수 없음

**해결 방법:**

1. 선택한 프로젝트에 대해 Google Cloud Monitoring에 SLO가 정의되어 있는지 확인합니다.
1. 서비스 계정에 SLO를 볼 수 있는 접근 권한이 있는지 확인합니다.
1. GCP Console의 Service Monitoring 섹션에서 프로젝트에 서비스가 설정되어 있는지 확인합니다.

### SLO 쿼리가 데이터를 반환하지 않음

**증상:**

- SLO 쿼리가 실행되지만 데이터를 반환하지 않음
- SLO 값이 비어 있는 것으로 표시됨

**해결 방법:**

1. GCP Console에서 SLO가 존재하고 활성 상태인지 확인합니다.
1. SLO에 데이터가 있던 기간이 시간 범위에 포함되는지 확인합니다.
1. 선택한 SLO 선택기(SLI 값, 준수, 오류 예산 등)가 SLO 유형에 적합한지 확인합니다.
1. 기반 서비스가 트래픽을 받지 않았다면 일부 SLO에는 데이터가 없을 수 있습니다.

## 템플릿 변수 오류

이러한 오류는 Google Cloud Monitoring 데이터 소스에서 템플릿 변수를 사용할 때 발생합니다.

### 변수가 값을 반환하지 않음

**증상:**

- 변수 드롭다운이 비어 있음
- 변수 오류로 대시보드 로드가 실패함

**해결 방법:**

1. 데이터 소스 연결이 작동하는지 확인합니다.
1. 서비스 계정에 요청한 리소스를 나열할 수 있는 권한이 있는지 확인합니다.
1. 종속 변수의 경우 상위 변수에 유효한 선택이 있는지 확인합니다.
1. 변수 쿼리에서 프로젝트가 올바르게 선택되어 있는지 확인합니다.

### 변수 로드가 느림

**증상:**

- 대시보드를 로드하는 데 오래 걸림
- 변수 선택기가 느리게 채워짐

**해결 방법:**

1. 변수 새로 고침을 **On time range change** 대신 **On dashboard load**로 설정합니다.
1. 변수 쿼리의 범위를 줄입니다(특정 프로젝트나 서비스로 필터링).
1. 연쇄된 종속 변수의 수를 제한합니다.

템플릿 변수에 대한 자세한 내용은 [템플릿 변수 문서](../template-variables/index.md)를 참고하세요.

## 대시보드 문제

이러한 문제는 Google Cloud Monitoring 데이터 소스를 사용하는 대시보드에서 발생합니다. 플러그인 버전 12.6.1부터는 선별된 대시보드가 플러그인에 번들로 포함되지 않으므로 데이터 소스의 **Dashboards** 탭에 표시되지 않습니다. 대시보드를 만들려면 [Grafana 대시보드 카탈로그](https://grafana.com/grafana/dashboards/?dataSource=stackdriver)의 커뮤니티 및 Grafana 제작 대시보드를 사용하거나 [쿼리 편집기](../query-editor/index.md)로 패널을 다시 만듭니다.

### 가져온 대시보드에 데이터가 표시되지 않음

**증상:**

- 가져온 대시보드에 빈 패널이 표시됨
- 템플릿 변수가 로드되지 않음

**해결 방법:**

1. 대시보드의 데이터 소스 이름이 Google Cloud Monitoring 데이터 소스와 일치하는지 확인합니다.
1. 서비스 계정이 프로젝트 변수에 표시된 프로젝트에 접근할 수 있는지 확인합니다.
1. 리소스(Compute Engine 인스턴스, Cloud SQL 등)가 존재하고 메트릭을 내보내고 있는지 확인합니다.
1. 프로젝트에서 필요한 GCP 서비스가 활성화되어 있는지 확인합니다.

## 디버그 로깅 활성화하기

문제 해결을 위한 자세한 오류 정보를 캡처하려면 다음과 같이 합니다.

1. 설정 파일에서 Grafana 로그 수준을 `debug`로 설정합니다.

    ```ini
    [log]
    level = debug
    ```

1. `/var/log/grafana/grafana.log`(또는 설정된 로그 위치)에서 로그를 검토하세요.
1. 요청과 응답 세부 정보가 포함된 Google Cloud Monitoring 관련 항목을 찾습니다.
1. 문제를 해결한 후 과도한 로그양을 피하도록 로그 수준을 `info`로 되돌립니다.

## 추가 도움 받기

위의 해결 방법을 시도했는데도 여전히 문제가 발생하면 다음을 수행합니다.

1. [Grafana 커뮤니티 포럼](https://community.grafana.com/)에서 비슷한 문제를 확인합니다.
1. [GitHub의 Google Cloud Monitoring 이슈](https://github.com/grafana/grafana/issues)에서 알려진 버그를 검토합니다.
1. 서비스별 안내는 [Google Cloud Monitoring 문서](https://cloud.google.com/monitoring/docs)를 참고합니다.
1. Enterprise, Cloud Pro, Cloud Contracted 사용자이면 Grafana 지원팀에 문의합니다.
1. 문제를 보고할 때는 다음을 포함합니다.
    - Grafana 버전
    - GCP 프로젝트(민감한 정보이면 가림)
    - 오류 메시지(민감한 정보는 가리기)
    - 재현 단계
    - 쿼리 설정(자격 증명은 가림)
