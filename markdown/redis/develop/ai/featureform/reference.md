<!-- 원문: https://redis.io/docs/latest/develop/ai/featureform/reference/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis Feature Form 레퍼런스

ff CLI, Python 클라이언트, gRPC API, RBAC 권한에 대한 레퍼런스 자료입니다.

이 페이지에는 Redis Feature Form의 레퍼런스 자료가 모여 있습니다. Redis Feature Form의 바탕이 되는 개념을 이해하려면 [개념](concepts.md)을 참고하세요.

## 권한

[인증과 RBAC 구성하기](https://redis.io/docs/latest/operate/featureform/configure-auth/#built-in-roles)의 역할 테이블은 각 역할이 부여하는 권한을 요약합니다. 아래 테이블은 인가 서비스가 확인하는 모든 권한을 나열합니다. 워크스페이스에 대한 역할을 부여하려면 [워크스페이스 관리하기](manage-workspace.md)를 참고하세요.

| 권한 ID | 범주 | 리소스 범위 | 부여하는 권한 |
| --- | --- | --- | --- |
| `workspace.create` | 워크스페이스 | 배포 | 새 워크스페이스를 만듭니다. |
| `workspace.read` | 워크스페이스 | 워크스페이스 | 워크스페이스 메타데이터를 읽습니다. |
| `workspace.list` | 워크스페이스 | 배포 | 볼 수 있는 워크스페이스를 나열합니다. |
| `workspace.update` | 워크스페이스 | 워크스페이스 | 워크스페이스 메타데이터를 업데이트합니다. |
| `workspace.delete` | 워크스페이스 | 워크스페이스 | 워크스페이스를 삭제합니다. |
| `workspace.membership.manage` | 워크스페이스 | 워크스페이스 | 워크스페이스 RBAC 바인딩을 관리합니다. |
| `graph.read` | 그래프 | 워크스페이스 | 그래프와 리소스 메타데이터를 읽습니다. |
| `catalog.read` | 카탈로그 | 워크스페이스 | 카탈로그 메타데이터를 읽습니다. |
| `provider.read` | 인프라 | 워크스페이스 | 공급자 정의를 읽습니다. |
| `provider.write` | 인프라 | 워크스페이스 | 공급자 정의를 변경합니다. |
| `secret_provider.read` | 인프라 | 워크스페이스 | 비밀 공급자 정의를 읽습니다. |
| `secret_provider.write` | 인프라 | 워크스페이스 | 비밀 공급자 정의를 변경합니다. |
| `apply.plan` | 변경 | 워크스페이스 | 적용 계획을 실행합니다. |
| `apply.write` | 변경 | 워크스페이스 | 워크스페이스 변경 사항을 적용합니다. |
| `serving.metadata.read` | 데이터 | 워크스페이스 또는 리소스 | 제공 메타데이터를 읽습니다. |
| `serving.read` | 데이터 | 워크스페이스 또는 리소스 | 제공되는 피처 값을 읽습니다. |
| `dataframe.read` | 데이터 | 워크스페이스 | 데이터프레임 데이터를 읽습니다. |
| `training_set.read` | 데이터 | 워크스페이스 또는 리소스 | 학습 세트 데이터를 읽습니다. |
| `scheduler.read` | 운영 | 워크스페이스 | 스케줄러 상태를 읽습니다. |
| `scheduler.control` | 운영 | 워크스페이스 | 스케줄러 상태를 제어합니다. |
| `audit.read` | 감사 | 워크스페이스 또는 배포 | 감사 로그를 읽습니다. |
| `machine_credential.read` | 머신 자격 증명 | 워크스페이스 | 머신 자격 증명을 읽습니다. |
| `machine_credential.write` | 머신 자격 증명 | 워크스페이스 | 머신 자격 증명을 만들고, 교체하고, 폐기합니다. |

## gRPC 서비스

이 절에는 Feature Form이 노출하는 공개 gRPC 서비스가 나열되어 있습니다. 대부분의 사용자는 아래에 설명된 `ff` CLI 또는 `featureform` Python 클라이언트를 통해 간접적으로 이러한 서비스와 상호 작용합니다.

### 서비스 목록

| 서비스 | 목적 |
| --- | --- |
| `WorkspaceService` | 워크스페이스 CRUD와 조회 |
| `ProviderService` | 워크스페이스 범위의 공급자 CRUD |
| `SecretProviderService` | 워크스페이스 범위의 비밀 공급자 CRUD |
| `ApplyService` | 선언적 그래프 적용과 모의 실행 계획 |
| `ResourceService` | 그래프 탐색, 계보, 검색, 버전, 워크스페이스 통계 |
| `CatalogService` | 물리적 카탈로그 검사 |
| `ServingService` | 온라인 제공과 제공 메타데이터 |
| `DataframeService` | 데이터프레임 계획 해석 |
| `RbacService` | 역할, 권한, 접근, 바인딩 |
| `MachineCredentialService` | 머신 자격 증명 수명 주기 |
| `AuditService` | 감사 로그 나열 |
| `VersionService` | 버전 호환성과 인증 발견 메타데이터 |

### 서비스 작업

- `WorkspaceService`: 만들기, 가져오기, 나열, 업데이트, 삭제
- `ProviderService`: 등록, 가져오기, 나열, 업데이트, 삭제
- `SecretProviderService`: 등록, 가져오기, 나열, 업데이트, 삭제
- `ApplyService`: 적용과 계획
- `ResourceService`: 리소스별 가져오기와 나열, 그리고 계보, 영향, 버전, 워크스페이스 통계

### 적용 요청 필드

- `workspace_id`
- `resources`
- `dry_run`
- `apply_strategy`
- `execution_mode`

### 공급자 구성 모델

- `PostgresConfig`
- `SnowflakeConfig`
- `S3Config`
- `SparkProviderConfig`
- `ProviderHealth`
- `SecretRef`

## CLI

이 절에는 `ff` CLI 명령과 전역 플래그가 나열되어 있습니다. 맥락에 따른 사용법은 [피처 정의하고 배포하기](define-and-deploy-features.md), [워크스페이스 관리하기](manage-workspace.md), [공급자 등록하기](https://redis.io/docs/latest/develop/ai/featureform/register-providers/)를 참고하세요.

### 전역 플래그

연결과 전송:

- `--server`, `-s`
- `--grpc-server`
- `--transport rest|grpc`
- `--timeout`, `-t`
- `--no-tls`

인증:

- `--token`
- `--client-id`
- `--client-secret`
- `--issuer-url`

CLI 동작:

- `--output`, `-o`
- `--config`
- `--no-color`
- `--verbose`, `-v`
- `--skip-version-check`

### 최상위 명령

- `ff version`
- `ff ping`
- `ff workspace`
- `ff provider`
- `ff secret-provider`
- `ff apply`
- `ff auth`
- `ff rbac`
- `ff machine-credential`
- `ff audit`
- `ff catalog`
- `ff graph`
- `ff scheduler`
- `ff dataframe`
- `ff config`

## Python 클라이언트

이 절에는 `featureform` Python 패키지가 내보내는 공개 심볼이 나열되어 있습니다. 사용법은 정의 파일을 작성하는 [피처 정의하고 배포하기](define-and-deploy-features.md)와 추론 시점에 피처를 읽는 [피처 제공하기](serve-features.md)를 참고하세요.

### 클라이언트 API

- `ff.Client`
- `ff.WorkspaceClient`
- `ff.ProviderClient`
- `ff.SecretProviderClient`
- `ff.ApplyResult`
- `ff.ApplyWaitResult`

### 일반적인 오류 유형

- `ff.FeatureformError`
- `ff.ConnectionError`
- `ff.InvalidArgumentError`
- `ff.NotFoundError`
- `ff.TimeoutError`
- `ff.ValidationError`

### 비밀 공급자와 공급자 헬퍼

- `ff.EnvSecretProvider`
- `ff.VaultSecretProvider`
- `ff.K8sSecretProvider`
- `ff.PostgresProvider`
- `ff.RedisProvider`
- `ff.S3Provider`
- `ff.SparkProvider`
- `ff.get_postgres(name)`
- `ff.get_provider(name)`

### 핵심 리소스 유형

- `ff.Entity`
- `ff.Dataset`
- `ff.Feature`
- `ff.Label`
- `ff.TrainingSet`
- `ff.FeatureView`
